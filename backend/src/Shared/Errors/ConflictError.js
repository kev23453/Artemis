const AppError = require("./AppError");
const errorCodes = require("./ErrorCodes");

class ConflictError extends AppError {
    constructor(message = "Conflict Error", details = undefined, code = errorCodes.CONFLICT_ERROR) {
        super(message, 409, code);
        if (details !== undefined) {
            this.details = details;
        }
    }
}

module.exports = ConflictError;