const { Transaction } = require("sequelize");
const ITransactionManager = require("../../../../Application/Shared/Interfaces/ITransactionManager");

class SequelizeTransactionManager extends ITransactionManager {
    constructor(dbClient) {
        super();
        this.dbClient = dbClient;
    }

    async run(callback, options = {}) {
        return this.dbClient.transaction(
            { isolationLevel: options.isolationLevel ?? Transaction.ISOLATION_LEVELS.READ_COMMITTED },
            async (transaction) => callback(transaction)
        );
    }
}

module.exports = SequelizeTransactionManager;