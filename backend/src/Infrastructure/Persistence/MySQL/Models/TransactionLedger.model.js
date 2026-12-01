const { DataTypes } = require("sequelize");
const sequelize = require("../Config/db.config");

const TransactionLedger = sequelize.define("transaction_ledger", {
    id: { type: DataTypes.STRING, primaryKey: true },
    type: { type: DataTypes.ENUM("CREDIT", "DEBIT"), allowNull: false },
    operationType: { type: DataTypes.STRING(60), allowNull: false },
    amount: { type: DataTypes.DECIMAL(18, 2), allowNull: false },
    origin: { type: DataTypes.STRING(60), allowNull: false },
    beneficiary: { type: DataTypes.STRING(60), allowNull: false },
    status: { type: DataTypes.ENUM("APPROVED", "REJECTED"), allowNull: false, defaultValue: "APPROVED" },
    accountId: { type: DataTypes.STRING, allowNull: false },
    userId: { type: DataTypes.STRING, allowNull: false },
    executedBy: { type: DataTypes.STRING, allowNull: false },
    referenceId: { type: DataTypes.STRING(120), allowNull: true },
    createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW }
}, {
    tableName: "transaction_ledger",
    updatedAt: false
});

module.exports = TransactionLedger;
