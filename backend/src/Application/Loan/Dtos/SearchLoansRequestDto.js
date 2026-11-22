const searchLoansSchema = require("../Validators/SearchLoansSchema");
const ValidationError = require("../../../Shared/Errors/ValidationError");

class SearchLoansRequestDto {
    constructor(data) {
        const result = searchLoansSchema.safeParse(data);
        if (!result.success) {
            throw new ValidationError("Invalid SearchLoans data", result.error.issues);
        }

        this.identityNumber = result.data.identityNumber;
        this.isActive = result.data.isActive;

        Object.freeze(this);
    }
}

module.exports = SearchLoansRequestDto;
