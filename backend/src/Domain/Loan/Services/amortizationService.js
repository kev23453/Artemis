const Loan = require("../Entities/Loan");
const formatToMoney = require("../../../Shared/Formatters/FormatToMoney");

class AmortizationService {
    generate(loan) {
        if(!(loan instanceof Loan)) {
            throw new Error("loan Must be an instance of Loan entity");
        }

        let amortizationTable = [];
        
        let amountDebtCents = loan.loanAmount.toCents();
        const interest = loan.interestRate.monthlyRate();
        const monthlyPaymentCents = loan.monthlyPayment.toCents();
        
        for(let x = 1; x <= loan.termMonths.value && amountDebtCents > 0; x++) {
            const interestCents = Math.round(amountDebtCents * interest);
            const paymentCents = x === loan.termMonths.value || monthlyPaymentCents >= amountDebtCents + interestCents
                ? amountDebtCents + interestCents
                : monthlyPaymentCents;
            const amortizationCents = paymentCents - interestCents;
            amountDebtCents -= amortizationCents;

            amortizationTable.push({
                "Quota": x,      
                "amount": formatToMoney.convert(paymentCents / 100),
                "interesRate": formatToMoney.convert(interestCents / 100),
                "amortized capital": formatToMoney.convert(amortizationCents / 100),
                "pending amount": formatToMoney.convert(amountDebtCents / 100)
            })
        }
        return amortizationTable;
    }
}
module.exports = AmortizationService;
