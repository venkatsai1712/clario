// Handles requests for routes that do not exist
export function notFoundHandler(req, res, next) {
    const error = new Error("Route not found");

    error.status = 404;
    error.code = "NOT_FOUND";
    error.publicMessage = "Route not found";

    next(error);
}


// Handles all errors in the application
export function errorHandler(err, req, res, next) {

    // If a response has already started,
    // let Express handle the error.
    if (res.headersSent) {
        return next(err);
    }

    // Handle invalid JSON sent by the client
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({
            success: false,
            error: {
                code: "INVALID_JSON",
                message: "Malformed JSON"
            }
        });
    }

    // Check whether this is a deliberate application error
    const isApplicationError =
        Number.isInteger(err.status) &&
        err.status >= 400 &&
        err.status <= 599 &&
        typeof err.code === "string" &&
        err.code.trim().length > 0;

    // Use known application error details when available.
    // Otherwise, return a safe internal server error.
    const status = isApplicationError ? err.status : 500;

    const code = isApplicationError
        ? err.code
        : "INTERNAL_ERROR";

    const message = isApplicationError && err.publicMessage
        ? err.publicMessage
        : "Request failed";

    return res.status(status).json({
        success: false,
        error: {
            code,
            message
        }
    });
}