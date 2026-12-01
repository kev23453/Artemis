class TransactionRepository {
    async create(transaction, options = {}) {
        throw new Error("Method create(transaction) must be implemented");
    }
}

module.exports = TransactionRepository;
