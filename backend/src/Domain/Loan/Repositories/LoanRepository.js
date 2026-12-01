class LoanRepository {
    async save(loan, options = {}) {
        throw new Error("Method save not implemented");
    }

    async search(filters = {}, options = {}) {
        throw new Error("Method search not implemented");
    }

    async findByIdentifierNumber(identifierNumber, options = {}) {
        throw new Error("Method findByIdentifierNumber not implemented");
    }

    async findActiveByUserId(userId, options = {}) {
        throw new Error("Method findActiveByUserId not implemented");
    }

    async getOutstandingDebtByUserId(userId, options = {}) {
        throw new Error("Method getOutstandingDebtByUserId not implemented");
    }

    // { totalDebtCents, activeClients } - clientes activos: rol CLIENT + emailConfirmed=true
    async getDebtStats(options = {}) {
        throw new Error("Method getDebtStats not implemented");
    }

    async findByUserId(id, userId, options = {}) {
        throw new Error("Method findByUserId not implemented");
    }

    async findByUserIdentifierNumber(identifierNumber, options = {}) {
        throw new Error("Method findByUserIdentifierNumber not implemented");
    }

    async findAllByUserId(userId, options = {}) {
        throw new Error("Method findAllByUserId not implemented");
    }

    async findByStatus(status, options = {}) {
        throw new Error("Method findByStatus not implemented");
    }

    async update(loan, options = {}) {
        throw new Error("Method update not implemented");
    }

    async delete(id, options = {}) {
        throw new Error("Method delete not implemented");
    }
}

module.exports = LoanRepository;