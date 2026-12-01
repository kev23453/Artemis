const ITransactionRepository = require("../../../../Domain/Transactions/Repositories/TransactionRepository");

class TransactionLedgerRepository extends ITransactionRepository {
    constructor(dbClient, transactionModel) {
        super();
        this.dbClient = dbClient;
        this.transactionModel = transactionModel;
    }

    async create(transaction, { sequelizeTransaction } = {}) {
        await this.transactionModel.create({
            id: transaction.id,
            type: transaction.type,
            operationType: transaction.operationType,
            amount: transaction.amount,
            origin: transaction.origin,
            beneficiary: transaction.beneficiary,
            status: transaction.status,
            accountId: transaction.accountId,
            userId: transaction.userId,
            executedBy: transaction.executedBy,
            referenceId: transaction.referenceId,
            createdAt: transaction.createdAt || new Date(),
        }, {
            ...(sequelizeTransaction ? { transaction: sequelizeTransaction } : {})
        });
    }
}

module.exports = TransactionLedgerRepository;
