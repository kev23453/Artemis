class RiskEvaluationService {
    evaluate({ totalSystemDebtCents, activeClientsCount, clientCurrentDebtCents, newLoanPrincipalCents, newLoanTotalInterestCents }) {
        const averageDebtCents = activeClientsCount > 0
            ? Math.round(totalSystemDebtCents / activeClientsCount)
            : 0;

        if (clientCurrentDebtCents > averageDebtCents) {
            return {
                level: "YA_ALTO",
                requiresConfirmation: true,
                averageDebtCents,
                message: "Este cliente se considera de alto riesgo, ya que su deuda actual supera el promedio del sistema",
            };
        }

        const projectedDebtCents = clientCurrentDebtCents + newLoanPrincipalCents + newLoanTotalInterestCents;
        if (projectedDebtCents > averageDebtCents) {
            return {
                level: "SE_VUELVE_ALTO",
                requiresConfirmation: true,
                averageDebtCents,
                projectedDebtCents,
                message: "Asignar este préstamo convertirá al cliente en un cliente de alto riesgo, ya que su deuda superará el umbral promedio del sistema",
            };
        }

        return {
            level: "SIN_RIESGO",
            requiresConfirmation: false,
            averageDebtCents,
            projectedDebtCents,
        };
    }
}

module.exports = RiskEvaluationService;
