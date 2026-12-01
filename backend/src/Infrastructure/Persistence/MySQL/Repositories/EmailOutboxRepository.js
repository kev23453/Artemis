const { Op } = require("sequelize");
const IEmailOutboxRepository = require("../../../../Domain/Email/Repositories/EmailOutboxRepository");

class EmailOutboxRepository extends IEmailOutboxRepository {
    constructor(dbClient, outboxModel) {
        super();
        this.dbClient = dbClient;
        this.outboxModel = outboxModel;
    }

    async enqueue(outboxEntry, { sequelizeTransaction } = {}) {
        const [row, created] = await this.outboxModel.findOrCreate({
            where: { eventKey: outboxEntry.eventKey },
            defaults: {
                id: outboxEntry.id,
                eventKey: outboxEntry.eventKey,
                to: outboxEntry.to,
                subject: outboxEntry.subject,
                html: outboxEntry.html,
                status: outboxEntry.status || "pending",
                attempts: outboxEntry.attempts || 0,
                maxAttempts: outboxEntry.maxAttempts || 5,
                nextAttemptAt: outboxEntry.nextAttemptAt || new Date(),
                lastError: outboxEntry.lastError || null,
            },
            ...(sequelizeTransaction ? { transaction: sequelizeTransaction } : {})
        });
        return { row, created };
    }

    async claimPending(limit = 10, { sequelizeTransaction } = {}) {
        const options = {
            where: {
                status: { [Op.in]: ["pending", "failed"] },
                nextAttemptAt: { [Op.lte]: new Date() },
            },
            order: [["nextAttemptAt", "ASC"]],
            limit,
        };

        if (sequelizeTransaction) {
            options.transaction = sequelizeTransaction;
            options.lock = sequelizeTransaction.LOCK.UPDATE;
            // MySQL 8 soporta SKIP LOCKED; Sequelize lo expone como skipLocked en versiones recientes.
            options.skipLocked = true;
        }

        const rows = await this.outboxModel.findAll(options);

        for (const row of rows) {
            row.status = "processing";
            await row.save(sequelizeTransaction ? { transaction: sequelizeTransaction } : undefined);
        }
        return rows;
    }

    async markSent(id, { sequelizeTransaction } = {}) {
        await this.outboxModel.update(
            { status: "sent", sentAt: new Date(), lastError: null },
            { where: { id }, ...(sequelizeTransaction ? { transaction: sequelizeTransaction } : {}) }
        );
    }

    async markFailed(id, error, nextAttemptAt, { sequelizeTransaction, dead = false } = {}) {
        const row = await this.outboxModel.findByPk(id, sequelizeTransaction ? { transaction: sequelizeTransaction } : undefined);
        if (!row) return;
        row.status = dead ? "dead" : "failed";
        row.attempts = (row.attempts || 0) + 1;
        row.lastError = String(error?.message || error).slice(0, 4000);
        row.nextAttemptAt = nextAttemptAt || new Date(Date.now() + 60000);
        await row.save(sequelizeTransaction ? { transaction: sequelizeTransaction } : undefined);
    }
}

module.exports = EmailOutboxRepository;
