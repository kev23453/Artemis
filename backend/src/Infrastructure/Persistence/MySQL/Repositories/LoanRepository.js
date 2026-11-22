const ILoanRepository = require("../../../../Domain/Loan/Repositories/LoanRepository");
const Loan = require("../../../../Domain/Loan/Entities/Loan");
const Money = require("../../../../Domain/Shared/Money");
const LoanNumber = require("../../../../Domain/Loan/Value-objects/LoanNumber");
const TermMonths = require("../../../../Domain/Loan/Value-objects/TermMonths");
const InterestRate = require("../../../../Domain/Loan/Value-objects/InterestRate");
const PaymentStatus = require("../../../../Domain/Loan/Value-objects/PaymentStatus");

class LoanRepository extends ILoanRepository{
    constructor(dbClient, loanModel, userModel) {
        super();
        this.loanModel = loanModel;
        this.userModel = userModel;
        this.dbClient = dbClient;
    }

    async save(loan) {
            const data = {
                id: loan.id,
                identifierNumber: loan.identifierNumber.value,
                loanAmount: loan.loanAmount.toString(),
                termMonths: loan.termMonths.value,
                interestRate: loan.interestRate.toString(),
                outstandingAmount: loan.loanAmount.toString(),
                isActive: loan.isActive,
                paymentStatus: loan.paymentStatus.value,
                userId: loan.userId,
                adminId: loan.adminId,
                monthlyPayment: loan.monthlyPayment.toString()
            }

            await this.loanModel.create(data);

    }

    async search({ identityNumber, isActive } = {}) {
        const where = {};
        if (isActive !== undefined) {
            where.isActive = isActive;
        }

        const include = [];
        if (identityNumber !== undefined) {
            include.push({
                model: this.userModel,
                as: "user",
                attributes: [],
                where: { identityNumber },
                required: true
            });
        }

        const rows = await this.loanModel.findAll({ where, include });
        return rows.map((row) => this.#toEntity(row));
    }

    async findByIdentifierNumber(identifierNumber) {
        const row = await this.loanModel.findOne({ where: { identifierNumber } });
        return row ? this.#toEntity(row) : null;
    }

    #toEntity(row) {
        return new Loan({
            id: row.id,
            identifierNumber: new LoanNumber(row.identifierNumber),
            loanAmount: new Money(row.loanAmount),
            termMonths: new TermMonths(row.termMonths),
            interestRate: new InterestRate(Number(row.interestRate)),
            outstandingAmount: new Money(row.outstandingAmount),
            isActive: row.isActive,
            paymentStatus: row.paymentStatus ? PaymentStatus.from(row.paymentStatus) : PaymentStatus.alDia(),
            userId: row.userId,
            adminId: row.adminId,
            monthlyPayment: new Money(row.monthlyPayment),
            createdAt: row.createdAt,
            updatedAt: row.updatedAt
        });
    }

    async findByUserId(id, userId) {
        throw new Error("Method findByUserId not implemented");
    }

    async findAllByUserId(userId) {
        throw new Error("Method findAllByUserId not implemented");
    }

    async update(loan) {
        throw new Error("Method update not implemented");
    }

    async delete(id) {
        throw new Error("Method delete not implemented");
    }
}

module.exports = LoanRepository;