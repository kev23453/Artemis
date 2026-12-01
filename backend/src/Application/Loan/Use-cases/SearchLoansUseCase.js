const SearchLoansRequestDto = require("../Dtos/SearchLoansRequestDto");
const NotFoundError = require("../../../Shared/Errors/NotFoundError");

class SearchLoansUseCase {
    constructor(repository) {
        this.repository = repository;
    }

    async execute(dto) {
        if (!(dto instanceof SearchLoansRequestDto)) {
            throw new Error("dto must be an instance of SearchLoansRequestDto");
        }

        const loans = await this.repository.search({
            identityNumber: dto.identityNumber,
            isActive: dto.isActive,
        });

        if (loans.length === 0) {
            throw new NotFoundError("No loans found with the given filters");
        }

        return loans;
    }
}

module.exports = SearchLoansUseCase;
