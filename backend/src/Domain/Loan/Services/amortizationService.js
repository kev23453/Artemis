const Money = require("../../../Domain/Shared/Money");

class AmortizationService {
    generate(loanOrParams) {
        const params = loanOrParams?.loanAmount ? loanOrParams : null;
        if (!params) {
            throw new Error("generate requires { loanAmount, termMonths, interestRate, startDate }");
        }

        const principal = params.loanAmount instanceof Money ? params.loanAmount : new Money(params.loanAmount);
        const months = typeof params.termMonths === "number" ? params.termMonths : params.termMonths.value;
        const rate = typeof params.interestRate === "number" ? params.interestRate : params.interestRate.monthlyRate();
        const startDate = params.startDate ? new Date(params.startDate) : new Date();

        if (!Number.isInteger(months) || months <= 0) {
            throw new Error("Term months must be a positive integer");
        }

        const totalCents = principal.toCents();
        const monthlyPaymentCents = this.#calculateMonthlyPaymentCents(totalCents, rate, months);

        let remainingCents = totalCents;
        const rows = [];

        for (let quotaNumber = 1; quotaNumber <= months; quotaNumber++) {
            const interestCents = Math.round(remainingCents * rate);
            let paymentCents = monthlyPaymentCents;
            let amortizedCents = paymentCents - interestCents;

            if (quotaNumber === months || amortizedCents >= remainingCents) {
                amortizedCents = remainingCents;
                paymentCents = amortizedCents + interestCents;
            }

            remainingCents -= amortizedCents;
            if (remainingCents < 0) remainingCents = 0;

            rows.push({
                quotaNumber,
                installmentAmount: Money.fromCents(paymentCents),
                interest: Money.fromCents(interestCents),
                principal: Money.fromCents(amortizedCents),
                remaining: Money.fromCents(remainingCents),
                expireDate: this.#addMonthsClamped(startDate, quotaNumber),
                // compatibilidad interna
                installmentAmountCents: paymentCents,
                interestCents,
                amortizedCapitalCents: amortizedCents,
                pendingAmountCents: remainingCents,
            });
        }

        return rows;
    }

    #calculateMonthlyPaymentCents(totalCents, monthlyRate, months) {
        if (monthlyRate === 0) return Math.round(totalCents / months);
        const growth = Math.pow(1 + monthlyRate, months);
        const payment = totalCents * (monthlyRate * growth) / (growth - 1);
        return Math.round(payment);
    }

    #addMonthsClamped(startDate, monthsToAdd) {
        const base = new Date(startDate);
        const year = base.getUTCFullYear();
        const month = base.getUTCMonth();
        const day = base.getUTCDate();
        const targetMonthIndex = month + monthsToAdd;
        const targetYear = year + Math.floor(targetMonthIndex / 12);
        const targetMonth = ((targetMonthIndex % 12) + 12) % 12;
        const lastDay = new Date(Date.UTC(targetYear, targetMonth + 1, 0)).getUTCDate();
        return new Date(Date.UTC(targetYear, targetMonth, Math.min(day, lastDay), 0, 0, 0, 0));
    }
}

module.exports = AmortizationService;
