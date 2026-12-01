const Money = require("../../Shared/Money");

class Installments {
    #id;
    #quotaNumber;
    #installmentAmount;
    #isPaid;
    #isDelayed;
    #expireDate;
    #loanId;

    constructor({
        id,
        quotaNumber,
        installmentAmount,
        isPaid = false,
        isDelayed = false,
        expireDate,
        loanId
    }) {
        if (typeof id !== "string" || id.trim() === "") {
            throw new Error("Id must be a non empty string");
        }

        if (!Number.isInteger(quotaNumber) || quotaNumber <= 0) {
            throw new Error("Quota number must be a positive integer");
        }

        if (!(installmentAmount instanceof Money) || !installmentAmount.isGreaterThan(Money.zero())) {
            throw new Error("Installment amount must be a Money instance greater than 0");
        }

        if (typeof isPaid !== "boolean") {
            throw new Error("Is paid must be a boolean");
        }

        if (typeof isDelayed !== "boolean") {
            throw new Error("Is delayed must be a boolean");
        }

        if (isPaid && isDelayed) {
            throw new Error("A paid installment cannot be delayed");
        }

        if (typeof loanId !== "string" || loanId.trim() === "") {
            throw new Error("Loan id must be a non empty string");
        }

        this.#id = id;
        this.#quotaNumber = quotaNumber;
        this.#installmentAmount = installmentAmount;
        this.#isPaid = isPaid;
        this.#isDelayed = isDelayed;
        this.#expireDate = Installments.#toDate(expireDate, "Expire date");
        this.#loanId = loanId;
    }

    static #toDate(value, field) {
        if (value === undefined || value === null) {
            throw new Error(`${field} is required`);
        }

        const date = value instanceof Date ? value : new Date(value);
        if (Number.isNaN(date.getTime())) {
            throw new Error(`${field} must be a valid date`);
        }

        return date;
    }

    get id() { return this.#id; }
    get quotaNumber() { return this.#quotaNumber; }
    get installmentAmount() { return this.#installmentAmount; }
    get isPaid() { return this.#isPaid; }
    get isDelayed() { return this.#isDelayed; }
    get expireDate() { return this.#expireDate; }
    get loanId() { return this.#loanId; }

    markAsPaid() {
        this.#isPaid = true;
        this.#isDelayed = false;
    }

    markAsDelayed() {
        if (this.#isPaid) {
            throw new Error("A paid installment cannot be delayed");
        }
        this.#isDelayed = true;
    }

    markAsOnTime() {
        this.#isDelayed = false;
    }

    isOverdue(referenceDate = new Date()) {
        const reference = Installments.#toDate(referenceDate, "Reference date");
        return !this.#isPaid && this.#expireDate.getTime() < reference.getTime();
    }
}

module.exports = Installments;
