const { randomUUID } = require("crypto");

const formatMoney = (cents) => (Number(cents) / 100).toFixed(2);

const buildLoanApprovedEmail = ({ firstName, loanIdentifier, loanAmountCents, termMonths, interestRate, monthlyPaymentCents, createdAt }) => {
    const amount = formatMoney(loanAmountCents);
    const monthly = formatMoney(monthlyPaymentCents);
    const maskedLoan = loanIdentifier ? `****${String(loanIdentifier).slice(-4)}` : "****";
    const date = new Date(createdAt || Date.now()).toLocaleString("es-DO");

    return {
        subject: "Préstamo aprobado - Artemis Banking",
        html: `
            <div style="font-family:Arial,sans-serif;line-height:1.5;color:#111">
              <h2>Préstamo aprobado</h2>
              <p>Hola ${firstName || "cliente"}, tu préstamo fue aprobado y desembolsado.</p>
              <ul>
                <li><strong>Monto:</strong> RD$ ${amount}</li>
                <li><strong>Plazo:</strong> ${termMonths} meses</li>
                <li><strong>Tasa anual:</strong> ${interestRate}%</li>
                <li><strong>Cuota mensual:</strong> RD$ ${monthly}</li>
                <li><strong>Préstamo:</strong> ${maskedLoan}</li>
                <li><strong>Fecha y hora:</strong> ${date}</li>
              </ul>
              <p>Si no reconoces esta operación, contacta soporte.</p>
            </div>
        `.trim(),
    };
};

module.exports = { buildLoanApprovedEmail, formatMoney, randomUUID };
