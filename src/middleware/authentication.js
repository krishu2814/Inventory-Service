import jwt from "jsonwebtoken";
import { env } from "../config/serverConfig.js";

const SECRET = () => env.SECRET_TOKEN || "ecommerce_jwt_secret_dev_key";

export const AuthenticUser = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({
        success: false,
        message: "Authorization header is missing",
        errorCode: "UNAUTHORIZED",
        data: {},
      });
    }

    const token = authHeader.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : authHeader.trim();

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Access token is missing",
        errorCode: "UNAUTHORIZED",
        data: {},
      });
    }

    const decoded = jwt.verify(token, SECRET());
    req.user = {
      id: decoded.id || decoded.userId || decoded._id,
      userId: decoded.id || decoded.userId || decoded._id,
      _id: decoded.id || decoded.userId || decoded._id,
      email: decoded.email,
      role: decoded.role,
    };
    return next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired access token",
      errorCode: "UNAUTHORIZED",
      data: {},
    });
  }
};

export const requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    const userRole = req.user?.role;
    if (!userRole || !allowedRoles.includes(userRole)) {
      return res.status(403).json({
        success: false,
        message: "Forbidden: insufficient permissions",
        errorCode: "FORBIDDEN",
        data: {},
      });
    }
    return next();
  };
};

export default AuthenticUser;
