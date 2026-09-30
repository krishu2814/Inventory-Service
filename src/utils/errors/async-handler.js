/**
 * Async controller wrapper to eliminate try/catch boilerplate (ESM)
 */
export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
