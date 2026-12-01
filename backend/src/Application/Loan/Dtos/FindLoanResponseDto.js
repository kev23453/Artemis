const Loan = require("../../../Domain/Loan/Entities/Loan");

class FindLoanResponseDto {
    constructor(entity) {
        if (!(entity instanceof Loan)) {
            throw new Error("entity must be an instance of Loan");
        }

        this.id = entity.id;
        this.identifierNumber = entity.identifierNumber.value;
        this.loanAmount = entity.loanAmount.toString();
        this.termMonths = entity.termMonths.value;
        this.interestRate = entity.interestRate.toString();
        this.outstandingAmount = entity.outstandingAmount.toString();
        this.isActive = entity.isActive;
        this.paymentStatus = entity.paymentStatus.value;
        this.userId = entity.userId;
        this.adminId = entity.adminId;
        this.monthlyPayment = entity.monthlyPayment.toString();

        Object.freeze(this);
    }
}

module.exports = FindLoanResponseDto;
