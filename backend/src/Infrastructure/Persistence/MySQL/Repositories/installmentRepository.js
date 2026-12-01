const I_InstallmentsRepository = require("../../../../Domain/Installments/Repositories/InstallmentRepository");
const InstallmentModel = require("../Models/Installment.model");

class InstallmentRepository extends I_InstallmentsRepository{
    constructor(dbClient, installmentModel = InstallmentModel) {
        super();
        this.dbClient = dbClient;
        this.installmentModel = installmentModel;
    }

    async saveMany(installmentData = [], { sequelizeTransaction } = {}) {
        if (!Array.isArray(installmentData) || installmentData.length === 0) return [];
        return this.installmentModel.bulkCreate(installmentData, {
            ...(sequelizeTransaction ? { transaction: sequelizeTransaction } : {})
        });
    }
}

module.exports = InstallmentRepository;
