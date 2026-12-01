const logger = require("../../../Infrastructure/Logger/logger");

const isUniqueConstraintError = (err) => {
    return err?.name === "SequelizeUniqueConstraintError" || err?.original?.errno === 1062 || err?.parent?.errno === 1062;
};

const errorHandler = (err, req, res, next) => {
    if (isUniqueConstraintError(err)) {
        err.statusCode = 409;
        err.code = err.code || "CONFLICT_ERROR";
        err.message = err.message || "Resource already exists";
    }

    const statusCode = err.statusCode || 500;

    const response = {
        success: false,
        error: {
            code: err.code || "INTERNAL SERVER ERROR",
            message: statusCode !== 500 ? err.message : 'unexpected error ocurred'
        }
    }

    if(err.details) {
        response.error.details = err.details;
    }

    logger.error(err.stack || err.message, {
        method: req.method,
        url: req.originalUrl,
        statusCode,
        code: response.error.code,
        dbCode: err?.parent?.original?.code || err?.parent?.code || err?.original?.code,
        sqlMessage: err?.parent?.original?.sqlMessage || err?.parent?.sqlMessage || err?.original?.sqlMessage,
        sql: err?.sql
    });

    res.status(statusCode).json(response);

}

module.exports = errorHandler;