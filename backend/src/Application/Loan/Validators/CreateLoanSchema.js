const { z } = require("zod");

const createLoanSchema = z.object({
  identifierNumber: z
    .string({
      required_error: "Identifier number is required",
      invalid_type_error: "Invalid identifier number format",
    })
    .trim()
    .regex(/^\d{9}$/, "Identifier number must be exactly 9 digits"),

  loanAmount: z
    .number({
      required_error: "Loan amount is required",
      invalid_type_error: "Loan amount must be a number",
    })
    .finite("Loan amount must be a finite number")
    .positive("Loan amount must be greater than 0"),    

  termMonths: z
    .number({
      required_error: "Term months is required",
      invalid_type_error: "Term months must be a number",
    })
    .int("Term months must be a whole number")
    .positive("Term months must be positive")
    .min(6, "Loan Term months must be between 6 and 60")
    .max(60, "Loan Term months must be between 6 and 60")
    .multipleOf(6, "Loan Term months must be multiple of 6"),

  interestRate: z
    .number({
      required_error: "Interest rate is required",
      invalid_type_error: "Interest rate must be a number",
    })
    .finite("Interest rate must be a finite number")
    .gt(0, "interest rate must be greater than 0"),


  isActive: z
    .boolean({
      invalid_type_error: "Active status must be a boolean",
    })
    .default(true),

  paymentStatus: z
    .enum(["al dia", "retrasado"], {
      errorMap: () => ({ message: "Payment status must be 'al dia' or 'retrasado'" }),
    })
    .default("al dia"),

  userId: z
    .string({
      required_error: "User id is required",
      invalid_type_error: "Invalid userId format",
    })
    .trim()
    .min(1, "User id is required"),

  adminId: z
    .string({
      required_error: "Admin id is required",
      invalid_type_error: "Invalid adminId format",
    })
    .trim()
    .min(1, "Admin id is required"),

  confirmHighRisk: z
    .boolean({
      invalid_type_error: "confirmHighRisk must be a boolean",
    })
    .optional()
    .default(false),
});

module.exports = createLoanSchema;
