const { DataTypes } = require("sequelize");
const sequelize = require("../Config/db.config");

const Installment = sequelize.define("installment", {
    id: { type: DataTypes.STRING, primaryKey: true },
    quotaNumber: { type: DataTypes.INTEGER, allowNull: false },
    installmentAmount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    isPaid: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    isDelayed: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    expireDate: { type: DataTypes.DATE, allowNull: false },
    loanId: { type: DataTypes.STRING, allowNull: false }
}, {
    timestamps: false,
    tableName: "installment"
})

module.exports = Installment;