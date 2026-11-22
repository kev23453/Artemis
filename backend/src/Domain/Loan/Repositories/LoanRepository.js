class LoanRepository {
    async save(loan) {
        throw new Error("Method save not implemented");
    }

    async search(filters) {
        throw new Error("Method search not implemented");
    }

    async findByIdentifierNumber(identifierNumber) {
        throw new Error("Method findByIdentifierNumber not implemented");
    }

    async findByUserId(id, userId) {
        throw new Error("Method findByUserId not implemented");
    }

    async findByUserIdentifierNumber(identifierNumber) {
        throw new Error("Method findByUserIdentifierNumber not implemented");
    }

    async findAllByUserId(userId) {
        throw new Error("Method findAllByUserId not implemented");
    }

    async findByStatus(status) {
        throw new Error("Method findByStatus not implemented");
    }

    async update(loan) {
        throw new Error("Method update not implemented");
    }

    async delete(id) {
        throw new Error("Method delete not implemented");
    }
}

module.exports = LoanRepository;