const CreateSavingsAccountRequestDto = require("../Dtos/CreateSavingsAccountRequestDto");
const CreateSavingsAccountResponseDto = require("../Dtos/CreateSavingsAccountResponseDto");
const CreateSavingsAcoountMapper = require("../Mappers/CreateSavingsAccountMapper");
const ConflictError = require("../../../Shared/Errors/ConflictError");

class CreateSavingsAccountUseCase {
    constructor(SavingsAccountRepository) {
        this.SavingsAccountRepository = SavingsAccountRepository;
    }

    async execute(dto) {
        if(!(dto instanceof CreateSavingsAccountRequestDto)) {
            throw new Error("Invalid CreateSavingsAccountRequestDto");
        }
        const savingAccount = CreateSavingsAcoountMapper.toEntity(dto);

        const findByAccountNumber = this.SavingsAccountRepository.findByAccountNumber;
        const existingAccount = typeof findByAccountNumber === "function"
            ? await findByAccountNumber.call(this.SavingsAccountRepository, savingAccount.accountNumber.value)
            : null;

        const hasExistingAccount = Array.isArray(existingAccount)
            ? existingAccount.length > 0
            : !!existingAccount;

        if (hasExistingAccount) {
            throw new ConflictError(`The account number: "${existingAccount.accountNumber}" already exists`)
        }

        const save = this.SavingsAccountRepository.create || this.SavingsAccountRepository.save;
        await save.call(this.SavingsAccountRepository, savingAccount);

        return new CreateSavingsAccountResponseDto(savingAccount);
    }
}

module.exports = CreateSavingsAccountUseCase;