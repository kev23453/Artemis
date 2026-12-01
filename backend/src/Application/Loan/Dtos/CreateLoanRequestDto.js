const createLoanSchema = require("../Validators/CreateLoanSchema");
const ValidationError = require("../../../Shared/Errors/ValidationError");

class CreateLoanRequestDto {
    constructor(data) {
        const result = createLoanSchema.safeParse(data);
        if(!result.data) {
            throw new ValidationError("Invalid CreateLoan data", result.error.issues);
        }
        this.identifierNumber = result.data.identifierNumber
        this.loanAmount = result.data.loanAmount
        this.termMonths = result.data.termMonths
        this.interestRate = result.data.interestRate
        this.isActive = result.data.isActive
        this.paymentStatus = result.data.paymentStatus
        this.userId = result.data.userId
        this.adminId = result.data.adminId
        this.confirmHighRisk = result.data.confirmHighRisk

        Object.freeze(this);
    }
}
module.exports = CreateLoanRequestDto;
