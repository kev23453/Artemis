'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable("installment", {
      id: { type: Sequelize.STRING, primaryKey: true },
      quotaNumber: { type: Sequelize.INTEGER, allowNull: false },
      installmentAmount: { type: Sequelize.DECIMAL(10, 2), allowNull: false },
      isPaid: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      isDelayed: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      expireDate: { type: Sequelize.DATE, allowNull: false },
      loanId: { type: Sequelize.STRING, allowNull: false, references: { model: "loan", key: "id" } }
    });

    await queryInterface.addConstraint("installment", {
      fields: ["loanId", "quotaNumber"],
      type: "unique",
      name: "uniq_installment_loan_quota"
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.dropTable("installment");
  }
};
