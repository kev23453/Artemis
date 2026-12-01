const Money = require("../../Shared/Money");

class LedgerTransaction {
    constructor({ id, type, operationType, amount, origin, beneficiary, status, accountId, userId, executedBy, referenceId, createdAt = new Date() }) {
        if (typeof id !== "string" || !id.trim()) throw new Error("LedgerTransaction id is required");
        if (!["CREDIT", "DEBIT"].includes(type)) throw new Error("LedgerTransaction type invalid");
        if (typeof operationType !== "string" || !operationType.trim()) throw new Error("LedgerTransaction operationType is required");
        const money = amount instanceof Money ? amount : new Money(amount);
        if (!money.isGreaterThan(Money.zero())) throw new Error("LedgerTransaction amount must be > 0");
        if (typeof origin !== "string" || !origin.trim()) throw new Error("LedgerTransaction origin is required");
        if (typeof beneficiary !== "string" || !beneficiary.trim()) throw new Error("LedgerTransaction beneficiary is required");
        if (!["APPROVED", "REJECTED"].includes(status)) throw new Error("LedgerTransaction status invalid");
        if (typeof accountId !== "string" || !accountId.trim()) throw new Error("LedgerTransaction accountId is required");
        if (typeof userId !== "string" || !userId.trim()) throw new Error("LedgerTransaction userId is required");
        if (typeof executedBy !== "string" || !executedBy.trim()) throw new Error("LedgerTransaction executedBy is required");

        this.id = id;
        this.type = type;
        this.operationType = operationType;
        this.amount = money;
        this.origin = origin;
        this.beneficiary = beneficiary;
        this.status = status;
        this.accountId = accountId;
        this.userId = userId;
        this.executedBy = executedBy;
        this.referenceId = referenceId || null;
        this.createdAt = createdAt instanceof Date ? createdAt : new Date(createdAt);
        Object.freeze(this);
    }
}

module.exports = LedgerTransaction;
