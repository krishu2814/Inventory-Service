import { AppError } from "../utils/errors/app-error.js";

/**
 * Global Error Handling Middleware for Inventory-Service (ESM)
 * Formats all errors into a uniform JSON envelope with full backward compatibility.
 */
const errorHandler = (err, req, res, next) => {
  let error = err;

  // Handle Mongoose CastError (Invalid ObjectId)
  if (err.name === "CastError") {
    const message = `Invalid ${err.path}: ${err.value}`;
    error = new AppError(message, 400, "INVALID_ID");
  }

  // Handle Mongoose Duplicate Key Error (E11000)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || "field";
    const value = err.keyValue ? err.keyValue[field] : "";
    const message = `Duplicate value for '${field}': ${value}. Please use another value.`;
    error = new AppError(message, 409, "DUPLICATE_KEY_ERROR", { field, value });
  }

  // Handle Mongoose Validation Error
  if (err.name === "ValidationError") {
    const details = Object.values(err.errors || {}).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    const message = `Validation failed: ${details.map((d) => d.message).join(", ")}`;
    error = new AppError(message, 422, "VALIDATION_ERROR", details);
  }

  // Handle JWT Errors
  if (err.name === "JsonWebTokenError") {
    error = new AppError("Invalid authentication token", 401, "INVALID_TOKEN");
  }
  if (err.name === "TokenExpiredError") {
    error = new AppError("Authentication token has expired", 401, "TOKEN_EXPIRED");
  }

  // Normalize to AppError
  const statusCode = error.statusCode || 500;
  const errorCode = error.errorCode || "INTERNAL_SERVER_ERROR";
  const message = error.message || "An unexpected internal server error occurred";
  const details = error.details || null;

  // Log 500 unexpected errors
  if (statusCode >= 500) {
    console.error(`[Inventory-Service Error] ${req.method} ${req.originalUrl}:`, err);
  }

  return res.status(statusCode).json({
    success: false,
    message,
    errorCode,
    error: message,
    err: message,
    data: details ? { details } : {},
    ...(process.env.NODE_ENV === "development" ? { stack: err.stack } : {}),
  });
};

export default errorHandler;
