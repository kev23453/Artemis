class EmailOutboxWorker {
    constructor({ emailOutboxRepository, emailService, transactionManager, logger, intervalMs = 15000, batchSize = 10 }) {
        this.emailOutboxRepository = emailOutboxRepository;
        this.emailService = emailService;
        this.transactionManager = transactionManager;
        this.logger = logger;
        this.intervalMs = intervalMs;
        this.batchSize = batchSize;
        this.timer = null;
        this.running = false;
    }

    start() {
        if (this.timer) return;
        this.timer = setInterval(() => {
            this.processBatch().catch((err) => this.logger?.error?.("EmailOutboxWorker batch error", { error: err.message }));
        }, this.intervalMs);
        this.timer.unref?.();
        this.processBatch().catch((err) => this.logger?.error?.("EmailOutboxWorker initial batch error", { error: err.message }));
    }

    stop() {
        if (this.timer) clearInterval(this.timer);
        this.timer = null;
    }

    async processBatch() {
        if (this.running) return;
        this.running = true;
        try {
            const rows = await this.transactionManager.run(async (sequelizeTransaction) => {
                return this.emailOutboxRepository.claimPending(this.batchSize, { sequelizeTransaction });
            });

            for (const row of rows) {
                await this.#processRow(row);
            }
        } finally {
            this.running = false;
        }
    }

    async #processRow(row) {
        try {
            await this.emailService.sendMail(row.to, row.subject, row.html);
            await this.emailOutboxRepository.markSent(row.id, {});
        } catch (err) {
            const attempts = (row.attempts || 0) + 1;
            const dead = attempts >= (row.maxAttempts || 5);
            const backoffMs = Math.min(5 * 60 * 1000, 1000 * Math.pow(2, attempts));
            const nextAttemptAt = new Date(Date.now() + backoffMs);
            await this.emailOutboxRepository.markFailed(row.id, err, nextAttemptAt, { dead });
            this.logger?.error?.("EmailOutboxWorker send failed", { id: row.id, attempts, dead, error: err.message });
        }
    }
}

module.exports = EmailOutboxWorker;
