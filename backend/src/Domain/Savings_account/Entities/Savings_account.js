const AccountNumber_valueObject = require("../../Shared/AccountNumber")
const Money = require("../../Shared/Money");

class SavingsAccount {
    #id;
    #accountNumber;
    #balance;
    #userId;
    #isPrincipal;
    #isActive;
    #createdAt;
    #adminId;

    constructor({
        id,
        accountNumber,
        balance,
        userId,
        isPrincipal,
        isActive,
        createdAt,
        adminId
    })
    {
        if(typeof id !== "string") {
            throw new Error("Id must be an string");
        }

        if(!(accountNumber instanceof AccountNumber_valueObject)) {
            throw new Error("account number must be an accountNumber_VO");
        }

        const normalizedBalance = this.#normalizeBalance(balance);

        if(typeof userId !== "string") {
            throw new Error("Id must be an string");
        }

        if(typeof isPrincipal !== "boolean") {
            throw new Error("Id must be an boolean");
        }

        if(typeof isActive !== "boolean") {
            throw new Error("Id must be an boolean");
        }

        if(createdAt && typeof createdAt !== "object") {
            throw new Error("CreatedAt must be an object");
        }

        if(typeof adminId !== "string") {
            throw new Error("AdminId must be an string");
        }

        this.#id = id;
        this.#accountNumber = accountNumber;
        this.#balance = normalizedBalance;
        this.#userId = userId;
        this.#isPrincipal = isPrincipal;
        this.#isActive = isActive;
        this.#createdAt = createdAt ? new Date(createdAt) : new Date();
        this.#adminId = adminId;

    }

    get id() { return this.#id }
    get accountNumber() { return this.#accountNumber; }
    get balance() { return this.#balance; }
    get userId() { return this.#userId; }
    get isPrincipal() { return this.#isPrincipal; }
    get isActive() { return this.#isActive; }
    get createdAt() { return this.#createdAt; }
    get adminId() { return this.#adminId; }


    deposit(amount) {
        const money = amount instanceof Money ? amount : new Money(amount);
        if(!money.isGreaterThan(Money.zero())) {
            throw new Error("Amount must be greater than 0 to deposit in your account");
        }
        this.#balance = Money.fromCents(Money.fromCents(Math.round(this.#balance * 100)).plus(money).toCents()).toNumber();
    }

    withdraw(amount) {
        const money = amount instanceof Money ? amount : new Money(amount);
        if(!money.isGreaterThan(Money.zero())) {
            throw new Error("Withdraw amount must be greater than 0")
        }

        const current = Money.fromCents(Math.round(this.#balance * 100));
        if(money.isGreaterThan(current)) {
            throw new Error("Insuficient funds for this withdraw");
        }

        this.#balance = current.minus(money).toNumber();
    }

    activate() {
        this.#isActive = true;
    }

    deactivate() {
        if(this.#balance > 0) {
            throw new Error("Cannot deactivate an account with a remaining balance");
        }
        this.#isActive = false;
    }

    #normalizeBalance(balance) {
        if (balance instanceof Money) return balance.toNumber();
        if (typeof balance === "number" && Number.isFinite(balance) && balance >= 0) return balance;
        throw new Error("Balance must be an number");
    }
}

module.exports = SavingsAccount;
