const LoanNumber = require("../../../Domain/Loan/Value-objects/LoanNumber");
const ValidationError = require("../../../Shared/Errors/ValidationError");
const NotFoundError = require("../../../Shared/Errors/NotFoundError");

class FindLoanUseCase {
    constructor(repository) {
        this.repository = repository;
    }

    async execute(identifierNumber) {
        let loanNumber;
        try {
            loanNumber = new LoanNumber(identifierNumber);
        } catch (error) {
            throw new ValidationError("Invalid loan identifier number", [
                { path: ["identifierNumber"], message: error.message },
            ]);
        }

        const loan = await this.repository.findByIdentifierNumber(loanNumber.value);
        if (!loan) {
            throw new NotFoundError(`Loan ${loanNumber.value} not found`);
        }

        return loan;
    }
}

module.exports = FindLoanUseCase;
