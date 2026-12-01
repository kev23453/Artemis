'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("email_outbox", {
      id: { type: Sequelize.STRING, primaryKey: true },
      eventKey: { type: Sequelize.STRING(160), allowNull: false, unique: true },
      to: { type: Sequelize.STRING(200), allowNull: false },
      subject: { type: Sequelize.STRING(255), allowNull: false },
      html: { type: Sequelize.TEXT("long"), allowNull: false },
      status: { type: Sequelize.ENUM("pending", "processing", "sent", "failed", "dead"), allowNull: false, defaultValue: "pending" },
      attempts: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      maxAttempts: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 5 },
      nextAttemptAt: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP") },
      lastError: { type: Sequelize.TEXT, allowNull: true },
      sentAt: { type: Sequelize.DATE, allowNull: true },
      createdAt: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP") },
      updatedAt: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP") }
    });

    await queryInterface.addIndex("email_outbox", ["status", "nextAttemptAt"], { name: "idx_email_outbox_status_next_attempt" });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("email_outbox");
  }
};
