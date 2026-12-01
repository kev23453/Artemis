const { DataTypes } = require("sequelize");
const sequelize = require("../Config/db.config");

const EmailOutbox = sequelize.define("email_outbox", {
    id: { type: DataTypes.STRING, primaryKey: true },
    eventKey: { type: DataTypes.STRING(160), allowNull: false, unique: true },
    to: { type: DataTypes.STRING(200), allowNull: false },
    subject: { type: DataTypes.STRING(255), allowNull: false },
    html: { type: DataTypes.TEXT("long"), allowNull: false },
    status: { type: DataTypes.ENUM("pending", "processing", "sent", "failed", "dead"), allowNull: false, defaultValue: "pending" },
    attempts: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    maxAttempts: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 5 },
    nextAttemptAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    lastError: { type: DataTypes.TEXT, allowNull: true },
    sentAt: { type: DataTypes.DATE, allowNull: true },
}, {
    tableName: "email_outbox",
    timestamps: true
});

module.exports = EmailOutbox;
