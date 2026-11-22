const CreateLoanRequestDto = require("../../../Application/Loan/Dtos/CreateLoanRequestDto");
const CreateLoanResponseDto = require("../../../Application/Loan/Dtos/CreateLoanResponseDto");
const SearchLoansRequestDto = require("../../../Application/Loan/Dtos/SearchLoansRequestDto");
const FindLoanResponseDto = require("../../../Application/Loan/Dtos/FindLoanResponseDto");

class LoanController {
    constructor(createLoanUseCase, searchLoansUseCase, findLoanUseCase) {
        this.createLoanUseCase = createLoanUseCase;
        this.searchLoansUseCase = searchLoansUseCase;
        this.findLoanUseCase = findLoanUseCase;
    }

    async save(req, res) {
        const data = new CreateLoanRequestDto(req.body);
        const execute = await this.createLoanUseCase.execute(data);
        const response = new CreateLoanResponseDto(execute);
        return res.status(201).json({
            success: true,
            message: "Loan assigned correctly",
            data: response
        })
    }

    async search(req, res) {
        const dto = new SearchLoansRequestDto(req.query);
        const loans = await this.searchLoansUseCase.execute(dto);
        const data = loans.map((loan) => new FindLoanResponseDto(loan));

        return res.status(200).json({
            success: true,
            message: "Loans found",
            data
        });
    }

    async findByIdentifierNumber(req, res) {
        const loan = await this.findLoanUseCase.execute(req.params.identifierNumber);

        return res.status(200).json({
            success: true,
            message: "Loan found",
            data: new FindLoanResponseDto(loan)
        });
    }
}

module.exports = LoanController;