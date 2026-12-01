    // credenciales de configuracion
    const config = require("./Infrastructure/Config/config");

    // configuraciones y modelos
    const configDB = require("./Infrastructure/Persistence/MySQL/Config/db.config");
    const modelsConfig = require("./Infrastructure/Persistence/MySQL/Models/index");

    // entidades de dominio
    const RefreshToken = require("./Domain/Users/Entities/RefreshToken");

    // repositorios
    const InMemoryUserRepository = require("./Infrastructure/Persistence/In-Memory/inMemoryUserRepository");

    const MysqlUserRepository = require("./Infrastructure/Persistence/MySQL/Repositories/MysqlUserRepository");
    const RefreshTokenRepository = require("./Infrastructure/Persistence/MySQL/Repositories/RefreshTokenRepository");
    const BeneficiaryRepository = require("./Infrastructure/Persistence/MySQL/Repositories/BeneficiaryRepository");
    const SavingAccountRepository = require("./Infrastructure/Persistence/MySQL/Repositories/SavingAccountRepository");
    const CardRepository = require("./Infrastructure/Persistence/MySQL/Repositories/CardRepository");
    const LoanRepository = require("./Infrastructure/Persistence/MySQL/Repositories/LoanRepository");
    const InstallmentRepository = require("./Infrastructure/Persistence/MySQL/Repositories/installmentRepository");
    const TransactionLedgerRepository = require("./Infrastructure/Persistence/MySQL/Repositories/TransactionLedgerRepository");
    const EmailOutboxRepository = require("./Infrastructure/Persistence/MySQL/Repositories/EmailOutboxRepository");

    // casos de uso
    const CreateUserUseCase = require("./Application/Users/Use-cases/CreateUserUseCase");
    const LoginUserUseCase = require("./Application/Auth/Use-cases/LoginUserUseCase");
    const RefreshSessionUseCase = require("./Application/Auth/Use-cases/RefreshSessionUseCase");
    const LogoutUseCase = require("./Application/Auth/Use-cases/LogoutUseCase");
    const CreateBeneficiaryUseCase = require("./Application/Beneficiary/Use-cases/CreateBeneficiaryUseCase");
    const CreateSavingAccountUseCase = require("./Application/Savings_account/Use-cases/CreateSavingsAccountUseCase");
    const CreateCardUseCase = require("./Application/Cards/Use-cases/CreateCardUseCase")
    const CreateLoanUseCase = require("./Application/Loan/Use-cases/CreateLoanUseCase")
    const SearchLoansUseCase = require("./Application/Loan/Use-cases/SearchLoansUseCase")
    const FindLoanUseCase = require("./Application/Loan/Use-cases/FindLoanUseCase")

    // servicios
    const AccessTokenService = require("./Infrastructure/Security/AccessTokenService");
    const RefreshTokenService = require("./Infrastructure/Security/RefreshTokenService");
    const SequelizeTransactionManager = require("./Infrastructure/Persistence/MySQL/Transactions/SequelizeTransactionManager");
    const AmortizationService = require("./Domain/Loan/Services/amortizationService");
    const RiskEvaluationService = require("./Domain/Loan/Services/RiskEvaluationService");

    // controladores
    const UserController = require("./Presentatiton/http/Controllers/User.controller");
    const AuthController = require("./Presentatiton/http/Controllers/Auth.controller");
    const BeneficiaryController = require("./Presentatiton/http/Controllers/BeneficiaryController");
    const SavingAccountController = require("./Presentatiton/http/Controllers/SavingAccount.controller");
    const CardController = require("./Presentatiton/http/Controllers/Card.controller");
    const LoanController = require("./Presentatiton/http/Controllers/Loan.controller");

    // agregados de infraestructura
    const PasswordHasher = require("./Infrastructure/Security/BcryptPasswordHasher");
    const EmailService = require("./Infrastructure/Email/EmailService");
    const EmailOutboxWorker = require("./Infrastructure/Email/EmailOutboxWorker");
    const logger = require("./Infrastructure/Logger/logger");


    const credentialsEmail = {
        host: config.email.host,
        port: config.email.port,
        user: config.email.user,
        password: config.email.password,
        from: config.email.from
    }

    // agregados de infraestructura
    const passwordHasher = new PasswordHasher();
    const emailService = new EmailService(credentialsEmail);
    const transactionManager = new SequelizeTransactionManager(configDB);

    // repositorios
    const mysqlUserRepository = new MysqlUserRepository(configDB, modelsConfig.userModel);
    const refreshTokenRepository = new RefreshTokenRepository({
        RefreshTokenModel: modelsConfig.refreshTokenModel,
    });
    const beneficiaryRepository = new BeneficiaryRepository(configDB, modelsConfig.BeneficiariesModel);
    const savingAccountRepository = new SavingAccountRepository(configDB, modelsConfig.SavingsAccount);
    const cardRepository = new CardRepository(configDB, modelsConfig.CardModel);
    const loanRepository = new LoanRepository(configDB, modelsConfig.LoanModel, modelsConfig.userModel, modelsConfig.roleModel);
    const installmentRepository = new InstallmentRepository(configDB, modelsConfig.installMentsModel);
    const transactionLedgerRepository = new TransactionLedgerRepository(configDB, modelsConfig.TransactionLedgerModel);
    const emailOutboxRepository = new EmailOutboxRepository(configDB, modelsConfig.EmailOutboxModel);

    const emailOutboxWorker = new EmailOutboxWorker({
        emailOutboxRepository,
        emailService,
        transactionManager,
        logger,
    });

    // servicios
    const accessTokenService = new AccessTokenService({
        secret: config.auth.jwt.secret,
        expiresIn: config.auth.jwt.expiresIn,
    });
    const refreshTokenService = new RefreshTokenService({
        ttlMs: config.auth.refreshToken.ttlMs,
    });

    // casos de uso
    const createUserUseCase = new CreateUserUseCase(mysqlUserRepository, passwordHasher);

    const loginUserUseCase = new LoginUserUseCase({
        userRepository: mysqlUserRepository,
        passwordHasher,
        accessTokenService,
        refreshTokenService,
        refreshTokenRepository
    })

    const refreshSessionUseCase = new RefreshSessionUseCase({
        userRepository: mysqlUserRepository,
        accessTokenService,
        refreshTokenService,
        refreshTokenRepository
    })

    const logoutUseCase = new LogoutUseCase( { refreshTokenService, refreshTokenRepository } );

    const createBeneficiaryUseCase = new CreateBeneficiaryUseCase(beneficiaryRepository);

    const createSavingAccountUseCase = new CreateSavingAccountUseCase(savingAccountRepository);

    const createCardUseCase = new CreateCardUseCase(cardRepository);

    const createLoanUseCase = new CreateLoanUseCase({
        loanRepository,
        installmentRepository,
        savingAccountRepository,
        transactionRepository: transactionLedgerRepository,
        emailOutboxRepository,
        userRepository: mysqlUserRepository,
        transactionManager,
        amortizationService: new AmortizationService(),
        riskEvaluationService: new RiskEvaluationService(),
    });
    const searchLoansUseCase = new SearchLoansUseCase(loanRepository);
    const findLoanUseCase = new FindLoanUseCase(loanRepository);


    // controladores
    const userController = new UserController(createUserUseCase);

    const authController = new AuthController({
        loginUserUseCase,
        refreshSessionUseCase,
        logoutUseCase
    });

    const beneficiaryController = new BeneficiaryController(createBeneficiaryUseCase);

    const savingAccountController = new SavingAccountController(
        createSavingAccountUseCase
    );

    const cardController = new CardController(createCardUseCase);
    const loanController = new LoanController(createLoanUseCase, searchLoansUseCase, findLoanUseCase);


module.exports = {
    userController,
    accessTokenService,
    loginUserUseCase,
    refreshSessionUseCase,
    logoutUseCase,
    authController,
    beneficiaryController,
    savingAccountController,
    cardController,
    loanController,
    emailOutboxWorker
}
