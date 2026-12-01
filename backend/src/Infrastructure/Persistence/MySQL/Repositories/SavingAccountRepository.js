const ISavingAccountRepository = require("../../../../Domain/Savings_account/Repositories/SavingsAccountRepository");

class SavingAccountRepository extends ISavingAccountRepository {
    constructor(mysqlClient, savingAccountModel) {
        super();
        this.savingAccountModel = savingAccountModel;
        this.mysqlClient = mysqlClient;
    }

    async save(SavingsAccount, { sequelizeTransaction } = {}) {
        const data = {
            id: SavingsAccount.id,
            accountNumber: SavingsAccount.accountNumber.value,
            balance: SavingsAccount.balance,
            userId: SavingsAccount.userId,
            isPrincipal: SavingsAccount.isPrincipal,
            isActive: SavingsAccount.isActive,
            createdAt: SavingsAccount.createdAt,
            adminId: SavingsAccount.adminId
        };

        return this.savingAccountModel.create(data, {
            ...(sequelizeTransaction ? { transaction: sequelizeTransaction } : {})
        });
    }

    async findById(id, { sequelizeTransaction, lock } = {}) {
        return this.savingAccountModel.findByPk(id, {
            ...(sequelizeTransaction ? { transaction: sequelizeTransaction } : {}),
            ...(lock ? { lock } : {}),
        });
    }

    async findByUserId(userId, { sequelizeTransaction, lock } = {}) {
        return this.savingAccountModel.findAll({
            where: { userId },
            ...(sequelizeTransaction ? { transaction: sequelizeTransaction } : {}),
            ...(lock ? { lock } : {}),
        });
    }

    async findByAccountNumber(accountNumber, { sequelizeTransaction, lock } = {}) {
        return this.savingAccountModel.findOne({
            where: { accountNumber },
            ...(sequelizeTransaction ? { transaction: sequelizeTransaction } : {}),
            ...(lock ? { lock } : {}),
        });
    }

    async findPrincipalByUserId(userId, { sequelizeTransaction, lock } = {}) {
        return this.savingAccountModel.findOne({
            where: { userId, isPrincipal: true, isActive: true },
            ...(sequelizeTransaction ? { transaction: sequelizeTransaction } : {}),
            ...(lock ? { lock } : {}),
        });
    }

    async incrementBalance(accountId, amountCents, { sequelizeTransaction } = {}) {
        const amount = Number(amountCents) / 100;
        const [affected] = await this.savingAccountModel.increment(
            { balance: amount },
            {
                where: { id: accountId },
                ...(sequelizeTransaction ? { transaction: sequelizeTransaction } : {})
            }
        );
        if (affected === 0 || (Array.isArray(affected) && affected[0] === 0)) {
            throw new Error(`Savings account ${accountId} not found for balance increment`);
        }
        return this.findById(accountId, { sequelizeTransaction });
    }
}

module.exports = SavingAccountRepository;
