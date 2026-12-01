const CardNumberVO = require("../Value-objects/CardNumber");
const CvcVO = require("../Value-objects/Cvc");
const ExpirationDateVO = require("../Value-objects/ExpirationDate");

class Card {
    #id;
    #identifierNumber;
    #creditLimit;
    #expireDate;
    #cvcCode;
    #amountDebt
    #isActive;
    #userId;
    #adminId;
    #createdAt;
    #updatedAt;

    constructor({
        id,
        identifierNumber,
        creditLimit,
        expireDate,
        cvcCode,
        amountDebt,
        isActive = true,
        userId,
        adminId,
        createdAt,
        updatedAt
    })
    {
        if(typeof id !== "string" || id.trim() === "") {
            throw new Error("Id must be a non empty string");
        }

        const normalizedIdentifier = identifierNumber instanceof CardNumberVO
            ? identifierNumber
            : new CardNumberVO(String(identifierNumber));

        if(typeof creditLimit !== "number" || !Number.isFinite(creditLimit) || creditLimit < 0) {
            throw new Error("Credit limit must be a positive number");
        }

        let normalizedExpireDate;
        if (expireDate instanceof ExpirationDateVO) {
            normalizedExpireDate = expireDate;
        } else if (expireDate instanceof Date || typeof expireDate === "string" || typeof expireDate === "number") {
            const parsed = new Date(expireDate);
            if (Number.isNaN(parsed.getTime())) {
                throw new Error("Expire date must be an instance of ExpirationDateVO");
            }
            normalizedExpireDate = parsed;
        } else {
            throw new Error("Expire date must be an instance of ExpirationDateVO");
        }

        const normalizedCvc = cvcCode instanceof CvcVO ? cvcCode : new CvcVO(String(cvcCode));

        if(typeof(amountDebt) !== "number" || !Number.isFinite(amountDebt) || amountDebt < 0) {
            throw new Error("amountDebt must be a positive number");
        }

        if(typeof isActive !== "boolean") {
            throw new Error("Is active must be a boolean");
        }

        if(typeof userId !== "string" || userId.trim() === "") {
            throw new Error("User id must be a non empty string");
        }

        if(typeof adminId !== "string" || adminId.trim() === "") {
            throw new Error("Admin id must be a non empty string");
        }

        this.#id = id;
        this.#identifierNumber = normalizedIdentifier;
        this.#creditLimit = creditLimit;
        this.#expireDate = normalizedExpireDate;
        this.#cvcCode = normalizedCvc;
        this.#amountDebt = amountDebt;
        this.#isActive = isActive;
        this.#userId = userId;
        this.#adminId = adminId;
        this.#createdAt = createdAt ? new Date(createdAt) : new Date();
        this.#updatedAt = updatedAt ? new Date(updatedAt) : new Date();
    }

    get id() { return this.#id }
    get identifierNumber() { return this.#identifierNumber }
    get creditLimit() { return this.#creditLimit }
    get expireDate() { return this.#expireDate }
    get cvcCode() { return this.#cvcCode }
    get amountDebt() { return this.#amountDebt }
    get isActive() { return this.#isActive }
    get userId() { return this.#userId }
    get adminId() { return this.#adminId }
    get createdAt() { return this.#createdAt }
    get updatedAt() { return this.#updatedAt }

    activate() {
        this.#isActive = true;
        this.#updatedAt = new Date();
    }

    deactivate() {
        this.#isActive = false;
        this.#updatedAt = new Date();
    }

    cancel() {
        this.deactivate();
    }

    updateCreditLimit(newCreditLimit) {
        if(typeof newCreditLimit !== "number" || !Number.isFinite(newCreditLimit) || newCreditLimit < 0) {
            throw new Error("Credit limit must be a positive number");
        }

        this.#creditLimit = newCreditLimit;
        this.#updatedAt = new Date();
    }

    isExpired(referenceDate = new Date()) {
        if (this.#expireDate instanceof Date) {
            return this.#expireDate.getTime() < new Date(referenceDate).getTime();
        }
        if (typeof this.#expireDate.isExpired === "function") {
            return this.#expireDate.isExpired(referenceDate);
        }
        return new Date(this.#expireDate).getTime() < new Date(referenceDate).getTime();
    }
}

module.exports = Card;
