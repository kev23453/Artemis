const { z } = require("zod");

const searchLoansSchema = z.object({
    identityNumber: z
        .string({
            required_error: "Identity number is required",
            invalid_type_error: "Invalid identity number format",
        })
        .trim()
        .regex(/^\d{6,12}$/, "Identity number must have between 6 and 12 digits")
        .optional(),

    isActive: z
        .enum(["true", "false"], {
            errorMap: () => ({ message: "isActive must be 'true' or 'false'" }),
        })
        .optional()
        .transform((value) => value === "true"),
});

module.exports = searchLoansSchema;
