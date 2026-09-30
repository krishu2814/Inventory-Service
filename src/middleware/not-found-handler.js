import { NotFoundError } from "../utils/errors/app-error.js";

/**
 * 404 Route Not Found Middleware for Inventory-Service (ESM)
 */
const notFoundHandler = (req, res, next) => {
  next(new NotFoundError(`Resource not found on ${req.method} ${req.originalUrl}`));
};

export default notFoundHandler;
