'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("transaction_ledger", {
      id: { type: Sequelize.STRING, primaryKey: true },
      type: { type: Sequelize.ENUM("CREDIT", "DEBIT"), allowNull: false },
      operationType: { type: Sequelize.STRING(60), allowNull: false },
      amount: { type: Sequelize.DECIMAL(18, 2), allowNull: false },
      origin: { type: Sequelize.STRING(60), allowNull: false },
      beneficiary: { type: Sequelize.STRING(60), allowNull: false },
      status: { type: Sequelize.ENUM("APPROVED", "REJECTED"), allowNull: false, defaultValue: "APPROVED" },
      accountId: { type: Sequelize.STRING, allowNull: false, references: { model: "savings_account", key: "id" } },
      userId: { type: Sequelize.STRING, allowNull: false, references: { model: "user", key: "id" } },
      executedBy: { type: Sequelize.STRING, allowNull: false, references: { model: "user", key: "id" } },
      referenceId: { type: Sequelize.STRING(120), allowNull: true },
      createdAt: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP") }
    });

    await queryInterface.addIndex("transaction_ledger", ["accountId", "createdAt"], { name: "idx_tx_ledger_account_created_at" });
    await queryInterface.addIndex("transaction_ledger", ["referenceId"], { name: "idx_tx_ledger_reference_id" });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("transaction_ledger");
  }
};
