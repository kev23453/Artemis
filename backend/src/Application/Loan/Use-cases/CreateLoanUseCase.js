const { randomUUID } = require("crypto");
const { Transaction } = require("sequelize");
const CreateLoanRequestDto = require("../Dtos/CreateLoanRequestDto");
const CreateLoanMapper = require("../Mappers/CreateLoanMapper");
const ValidationError = require("../../../Shared/Errors/ValidationError");
const ConflictError = require("../../../Shared/Errors/ConflictError");
const NotFoundError = require("../../../Shared/Errors/NotFoundError");
const errorCodes = require("../../../Shared/Errors/ErrorCodes");
const Installments = require("../../../Domain/Installments/Entities/Installments");
const Money = require("../../../Domain/Shared/Money");
const { buildLoanApprovedEmail } = require("../../../Infrastructure/Email/Templates/LoanApprovedTemplate");

const toInstallmentId = (loanId, quotaNumber) => `installment:${loanId}:${quotaNumber}`;
const toLedgerId = (loanId) => `ledger:loan-disbursement:${loanId}`;
const toOutboxEventKey = (identifierNumber) => `loan-approved:${identifierNumber}`;

class CreateLoanUseCase {
    constructor(deps) {
        if (deps && typeof deps.save === "function") {
            this.loanRepository = deps;
            return;
        }

        this.loanRepository = deps.loanRepository;
        this.installmentRepository = deps.installmentRepository;
        this.savingAccountRepository = deps.savingAccountRepository;
        this.transactionRepository = deps.transactionRepository;
        this.emailOutboxRepository = deps.emailOutboxRepository;
        this.userRepository = deps.userRepository;
        this.transactionManager = deps.transactionManager;
        this.amortizationService = deps.amortizationService;
        this.riskEvaluationService = deps.riskEvaluationService;
    }

    async execute(dto) {
        if (!(dto instanceof CreateLoanRequestDto)) {
            throw new ValidationError("dto must be a instance of CreateLoanRequestDto");
        }

        if (!this.transactionManager) {
            const loan = CreateLoanMapper.toEntity(dto);
            await this.loanRepository.save(loan);
            return loan;
        }

        const loan = CreateLoanMapper.toEntity(dto);

        const result = await this.transactionManager.run(async (sequelizeTransaction) => {
            const tx = { sequelizeTransaction, lock: Transaction.LOCK.UPDATE };

            const userRow = await this.#findUserForUpdate(dto.userId, tx);
            if (!userRow) throw new NotFoundError(`User ${dto.userId} not found`);

            const adminRow = await this.userRepository.findById(dto.adminId);
            if (!adminRow) throw new NotFoundError(`Admin ${dto.adminId} not found`);

            const existingLoan = await this.loanRepository.findActiveByUserId(dto.userId, tx);
            if (existingLoan) {
                throw new ValidationError("Client already has an active loan");
            }

            const existingByNumber = await this.loanRepository.findByIdentifierNumber(dto.identifierNumber, { sequelizeTransaction });
            if (existingByNumber) {
                throw new ConflictError(`Loan identifier ${dto.identifierNumber} already exists`);
            }

            const principalAccount = await this.savingAccountRepository.findPrincipalByUserId(dto.userId, tx);
            if (!principalAccount) {
                throw new NotFoundError("Client principal savings account not found");
            }

            const schedule = this.amortizationService.generate({
                loanAmount: loan.loanAmount,
                termMonths: loan.termMonths,
                interestRate: loan.interestRate,
                startDate: new Date(),
            });
            const newLoanTotalInterestCents = schedule.reduce((acc, row) => acc + row.interestCents, 0);

            const clientCurrentDebtCents = await this.loanRepository.getOutstandingDebtByUserId(dto.userId, { sequelizeTransaction });
            const debtStats = await this.loanRepository.getDebtStats({ sequelizeTransaction });
            const risk = this.riskEvaluationService.evaluate({
                totalSystemDebtCents: debtStats.totalDebtCents,
                activeClientsCount: debtStats.activeClients,
                clientCurrentDebtCents,
                newLoanPrincipalCents: loan.loanAmount.toCents(),
                newLoanTotalInterestCents,
            });

            if (risk.requiresConfirmation && dto.confirmHighRisk !== true) {
                throw new ConflictError(risk.message, { ...risk, code: errorCodes.HIGH_RISK }, errorCodes.HIGH_RISK);
            }

            await this.loanRepository.save(loan, { sequelizeTransaction });

            const installments = schedule.map((row) => new Installments({
                id: toInstallmentId(loan.id, row.quotaNumber),
                quotaNumber: row.quotaNumber,
                installmentAmount: Money.fromCents(row.installmentAmountCents),
                isPaid: false,
                isDelayed: false,
                expireDate: row.expireDate,
                loanId: loan.id,
            }));

            await this.installmentRepository.saveMany(installments.map((i) => ({
                id: i.id,
                quotaNumber: i.quotaNumber,
                installmentAmount: i.installmentAmount.toString(),
                isPaid: i.isPaid,
                isDelayed: i.isDelayed,
                expireDate: i.expireDate,
                loanId: i.loanId,
            })), { sequelizeTransaction });

            await this.savingAccountRepository.incrementBalance(principalAccount.id, loan.loanAmount.toCents(), { sequelizeTransaction });

            const principalAccountNumber = principalAccount.accountNumber?.value || principalAccount.accountNumber;
            await this.transactionRepository.create({
                id: toLedgerId(loan.id),
                type: "CREDIT",
                operationType: "LOAN_DISBURSEMENT",
                amount: loan.loanAmount.toString(),
                origin: loan.identifierNumber.value,
                beneficiary: String(principalAccountNumber),
                status: "APPROVED",
                accountId: principalAccount.id,
                userId: dto.userId,
                executedBy: dto.adminId,
                referenceId: `loan:${loan.id}`,
                createdAt: new Date(),
            }, { sequelizeTransaction });

            const email = userRow.email?.getValue ? userRow.email.getValue() : (userRow.email || userRow.dataValues?.email);
            const firstName = userRow.firstName || userRow.dataValues?.firstName;
            if (email) {
                const template = buildLoanApprovedEmail({
                    firstName,
                    loanIdentifier: loan.identifierNumber.value,
                    loanAmountCents: loan.loanAmount.toCents(),
                    termMonths: loan.termMonths.value,
                    interestRate: loan.interestRate.toString(),
                    monthlyPaymentCents: loan.monthlyPayment.toCents(),
                    createdAt: loan.createdAt,
                });
                await this.emailOutboxRepository.enqueue({
                    id: randomUUID(),
                    eventKey: toOutboxEventKey(loan.identifierNumber.value),
                    to: email,
                    subject: template.subject,
                    html: template.html,
                    status: "pending",
                    attempts: 0,
                    maxAttempts: 5,
                    nextAttemptAt: new Date(),
                }, { sequelizeTransaction });
            }

            return {
                loan,
                schedule,
                installmentsCount: installments.length,
            };
        });

        return result.loan;
    }

    async #findUserForUpdate(userId, { sequelizeTransaction, lock }) {
        if (this.userRepository.findByIdForUpdate) {
            return this.userRepository.findByIdForUpdate(userId, { sequelizeTransaction, lock });
        }
        return this.userRepository.findById(userId);
    }
}

module.exports = CreateLoanUseCase;
