class EmailOutboxRepository {
    async enqueue(outboxEntry, options = {}) {
        throw new Error("Method enqueue(outboxEntry) must be implemented");
    }

    async claimPending(limit = 10, options = {}) {
        throw new Error("Method claimPending(limit) must be implemented");
    }

    async markSent(id, options = {}) {
        throw new Error("Method markSent(id) must be implemented");
    }

    async markFailed(id, error, nextAttemptAt, options = {}) {
        throw new Error("Method markFailed(...) must be implemented");
    }
}

module.exports = EmailOutboxRepository;
