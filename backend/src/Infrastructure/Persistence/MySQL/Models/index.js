const userModel = require("./User.model");
const roleModel = require("./Role.model");
const refreshTokenModel = require("./RefreshToken.model");
const BeneficiariesModel = require("./Beneficiaries.model");
const SavingsAccount = require("./Savings_account.model");
const CardModel = require("./Card.model");
const LoanModel = require("./Loan.model");
const installMentsModel = require("../Models/Installment.model");
const TransactionLedgerModel = require("../Models/TransactionLedger.model");
const EmailOutboxModel = require("../Models/EmailOutbox.model");

roleModel.hasMany(userModel, { foreignKey: "roleId", as: "user" })
userModel.belongsTo(roleModel, { foreignKey: "roleId", as: "role" })

userModel.hasMany(refreshTokenModel, { foreignKey: "userId", as: "refreshTokens", onDelete: "CASCADE" });
refreshTokenModel.belongsTo(userModel, { foreignKey: "userId", as: "user" });

userModel.hasMany(BeneficiariesModel, { foreignKey: "userId", as: "beneficiaries" });
BeneficiariesModel.belongsTo(userModel, { foreignKey: "userId", as: "user" });

userModel.hasMany(SavingsAccount, { foreignKey: "userId", as: "savingsAccounts" });
SavingsAccount.belongsTo(userModel, { foreignKey: "userId", as: "user" });

userModel.hasMany(SavingsAccount, { foreignKey: "adminId", as: "adminSavingsAccounts" });
SavingsAccount.belongsTo(userModel, { foreignKey: "adminId", as: "admin" });

userModel.hasMany(CardModel, { foreignKey: "userId", as: "card" })
CardModel.belongsTo(userModel, { foreignKey: "userId", as: "user" })

userModel.hasMany(CardModel, { foreignKey: "adminId", as: "adminCard" })
CardModel.belongsTo(userModel, { foreignKey: "adminId", as: "admin" })

userModel.hasMany(LoanModel, { foreignKey: "userId", as: "loan" })
LoanModel.belongsTo(userModel, { foreignKey: "userId", as: "user" })

userModel.hasMany(LoanModel, { foreignKey: "adminId", as: "adminLoan" })
LoanModel.belongsTo(userModel, { foreignKey: "adminId", as: "admin" })

LoanModel.hasMany(installMentsModel, { foreignKey: "loanId", as: "loanInstallment" })
installMentsModel.belongsTo(LoanModel, { foreignKey: "loanId", as: "loan" })

module.exports = {
    userModel,
    roleModel,
    refreshTokenModel,
    BeneficiariesModel,
    SavingsAccount,
    CardModel,
    LoanModel,
    installMentsModel,
    TransactionLedgerModel,
    EmailOutboxModel
}
