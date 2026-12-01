const { fn, col } = require("sequelize");
const ILoanRepository = require("../../../../Domain/Loan/Repositories/LoanRepository");
const Loan = require("../../../../Domain/Loan/Entities/Loan");
const Money = require("../../../../Domain/Shared/Money");
const LoanNumber = require("../../../../Domain/Loan/Value-objects/LoanNumber");
const TermMonths = require("../../../../Domain/Loan/Value-objects/TermMonths");
const InterestRate = require("../../../../Domain/Loan/Value-objects/InterestRate");
const PaymentStatus = require("../../../../Domain/Loan/Value-objects/PaymentStatus");

class LoanRepository extends ILoanRepository{
    constructor(dbClient, loanModel, userModel, roleModel = null) {
        super();
        this.loanModel = loanModel;
        this.userModel = userModel;
        this.roleModel = roleModel;
        this.dbClient = dbClient;
    }

    async save(loan, { sequelizeTransaction } = {}) {
        const data = {
            id: loan.id,
            identifierNumber: loan.identifierNumber.value,
            loanAmount: loan.loanAmount.toString(),
            termMonths: loan.termMonths.value,
            interestRate: loan.interestRate.toString(),
            outstandingAmount: loan.outstandingAmount.toString(),
            isActive: loan.isActive,
            paymentStatus: loan.paymentStatus.value,
            userId: loan.userId,
            adminId: loan.adminId,
            monthlyPayment: loan.monthlyPayment.toString()
        };

        await this.loanModel.create(data, {
            ...(sequelizeTransaction ? { transaction: sequelizeTransaction } : {})
        });
    }

    async search({ identityNumber, isActive } = {}, { sequelizeTransaction, lock } = {}) {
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

        const rows = await this.loanModel.findAll({
            where,
            include,
            ...(sequelizeTransaction ? { transaction: sequelizeTransaction } : {}),
            ...(lock ? { lock } : {}),
        });
        return rows.map((row) => this.#toEntity(row));
    }

    async findByIdentifierNumber(identifierNumber, { sequelizeTransaction, lock } = {}) {
        const row = await this.loanModel.findOne({
            where: { identifierNumber },
            ...(sequelizeTransaction ? { transaction: sequelizeTransaction } : {}),
            ...(lock ? { lock } : {}),
        });
        return row ? this.#toEntity(row) : null;
    }

    async findActiveByUserId(userId, { sequelizeTransaction, lock } = {}) {
        const row = await this.loanModel.findOne({
            where: { userId, isActive: true },
            ...(sequelizeTransaction ? { transaction: sequelizeTransaction } : {}),
            ...(lock ? { lock } : {}),
        });
        return row ? this.#toEntity(row) : null;
    }

    async getOutstandingDebtByUserId(userId, { sequelizeTransaction } = {}) {
        const [row] = await this.loanModel.findAll({
            attributes: [[fn("COALESCE", fn("SUM", col("outstandingAmount")), 0), "totalDebt"]],
            where: { userId },
            raw: true,
            ...(sequelizeTransaction ? { transaction: sequelizeTransaction } : {}),
        });
        return Math.round(Number(row?.totalDebt ?? 0) * 100);
    }

    async getDebtStats({ sequelizeTransaction } = {}) {
        const activeClientInclude = {
            model: this.userModel,
            as: "user",
            attributes: [],
            required: true,
            where: { emailConfirmed: true },
            ...(this.roleModel ? {
                include: [{ model: this.roleModel, as: "role", attributes: [], required: true, where: { name: "client" } }]
            } : {}),
        };

        const [debtRow] = await this.loanModel.findAll({
            attributes: [[fn("COALESCE", fn("SUM", col("loan.outstandingAmount")), 0), "totalDebt"]],
            include: [activeClientInclude],
            raw: true,
            ...(sequelizeTransaction ? { transaction: sequelizeTransaction } : {}),
        });

        const [countRow] = await this.userModel.findAll({
            attributes: [[fn("COUNT", fn("DISTINCT", col("User.id"))), "activeClients"]],
            where: { emailConfirmed: true },
            include: this.roleModel ? [{ model: this.roleModel, as: "role", attributes: [], required: true, where: { name: "client" } }] : [],
            raw: true,
            ...(sequelizeTransaction ? { transaction: sequelizeTransaction } : {}),
        });

        return {
            totalDebtCents: Math.round(Number(debtRow?.totalDebt ?? 0) * 100),
            activeClients: Number(countRow?.activeClients ?? 0),
        };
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
