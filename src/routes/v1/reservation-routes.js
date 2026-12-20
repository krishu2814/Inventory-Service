import express from "express";
import ReservationController from "../../controller/reservation-controller.js";
import { AuthenticUser, requireRole } from "../../middleware/authentication.js";

const router = express.Router();

const reservationController = new ReservationController();

const requireSelfOrAdmin = (req, res, next) => {
  const requesterId = String(req.user?.id || req.user?.userId || "");
  if (req.user?.role === "admin" || requesterId === String(req.params.userId)) {
    return next();
  }
  return res.status(403).json({
    success: false,
    message: "Forbidden: cannot view another user's reservations",
    errorCode: "FORBIDDEN",
    data: {},
  });
};

// Create reservation (admin only)
router.post(
  "/",
  AuthenticUser,
  requireRole("admin"),
  reservationController.createReservation.bind(reservationController),
);

// Cleanup expired reservations (admin only — placed before /:reservationId)
router.post(
  "/cleanup-expired",
  AuthenticUser,
  requireRole("admin"),
  reservationController.cleanupExpiredReservations.bind(reservationController),
);

// Get reservation by order ID (admin only)
router.get(
  "/order/:orderId",
  AuthenticUser,
  requireRole("admin"),
  reservationController.getReservationByOrderId.bind(reservationController),
);

// Get all reservations for a user (owner or admin)
router.get(
  "/user/:userId",
  AuthenticUser,
  requireSelfOrAdmin,
  reservationController.getReservationsByUserId.bind(reservationController),
);

// Get reservation by reservation ID (admin only)
router.get(
  "/:reservationId",
  AuthenticUser,
  requireRole("admin"),
  reservationController.getReservationById.bind(reservationController),
);

// Confirm reservation (admin only)
router.post(
  "/:reservationId/confirm",
  AuthenticUser,
  requireRole("admin"),
  reservationController.confirmReservation.bind(reservationController),
);

// Release reservation (admin only)
router.post(
  "/:reservationId/release",
  AuthenticUser,
  requireRole("admin"),
  reservationController.releaseReservation.bind(reservationController),
);

// Cancel reservation (admin only)
router.post(
  "/:reservationId/cancel",
  AuthenticUser,
  requireRole("admin"),
  reservationController.cancelReservation.bind(reservationController),
);

export default router;
