class SavingsAccountRepository {
    async save(SavingsAccount, options = {}) {
        throw new Error("Method save() must be implemented");
    }

    async findById(id, options = {}) {
        throw new Error("Method findById(id) must be implemented");
    }

    async findByUserId(userId, options = {}) {
         throw new Error("Method findByUserId(userId) must be implemented");
    }

    async findByAccountNumber(accountNumber, options = {}) {
        throw new Error("Method findByAccountNumber(accountNumber) must be implemented");
    }

    async findPrincipalByUserId(userId, options = {}) {
        throw new Error("Method findPrincipalByUserId(userId) must be implemented");
    }

    async incrementBalance(accountId, amountCents, options = {}) {
        throw new Error("Method incrementBalance(accountId, amountCents) must be implemented");
    }
}

module.exports = SavingsAccountRepository;