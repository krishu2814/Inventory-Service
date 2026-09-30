import ReservationService from "../service/reservation-service.js";
import { NotFoundError } from "../utils/errors/app-error.js";

class ReservationController {
  constructor() {
    this.reservationService = new ReservationService();
  }

  // CREATE RESERVATION
  async createReservation(req, res, next) {
    try {
      const reservation = await this.reservationService.createReservation(
        req.body,
        req.headers.authorization,
      );

      return res.status(201).json({
        success: true,
        message: "Reservation created successfully",
        data: reservation,
        err: {},
      });
    } catch (error) {
      return next(error);
    }
  }

  // GET RESERVATION BY ID
  async getReservationById(req, res, next) {
    try {
      const reservation = await this.reservationService.getReservationById(
        req.params.reservationId,
      );

      if (!reservation) {
        return next(new NotFoundError("Reservation not found"));
      }

      return res.status(200).json({
        success: true,
        message: "Reservation fetched successfully",
        data: reservation,
        err: {},
      });
    } catch (error) {
      return next(error);
    }
  }

  // GET RESERVATION BY ORDER ID
  async getReservationByOrderId(req, res, next) {
    try {
      const reservation = await this.reservationService.getReservationByOrderId(
        req.params.orderId,
      );

      if (!reservation) {
        return next(new NotFoundError("Reservation not found"));
      }

      return res.status(200).json({
        success: true,
        message: "Reservation fetched successfully",
        data: reservation,
        err: {},
      });
    } catch (error) {
      return next(error);
    }
  }

  // GET RESERVATIONS BY USER
  async getReservationsByUserId(req, res, next) {
    try {
      const reservations =
        await this.reservationService.getReservationsByUserId(
          req.params.userId,
        );

      return res.status(200).json({
        success: true,
        message: "Reservations fetched successfully",
        data: reservations,
        err: {},
      });
    } catch (error) {
      return next(error);
    }
  }

  // CONFIRM RESERVATION
  async confirmReservation(req, res, next) {
    try {
      const reservation = await this.reservationService.confirmReservation(
        req.params.reservationId,
      );

      return res.status(200).json({
        success: true,
        message: "Reservation confirmed successfully",
        data: reservation,
        err: {},
      });
    } catch (error) {
      return next(error);
    }
  }

  // RELEASE RESERVATION
  async releaseReservation(req, res, next) {
    try {
      const reservation = await this.reservationService.releaseReservation(
        req.params.reservationId,
      );

      return res.status(200).json({
        success: true,
        message: "Reservation released successfully",
        data: reservation,
        err: {},
      });
    } catch (error) {
      return next(error);
    }
  }

  // CANCEL RESERVATION
  async cancelReservation(req, res, next) {
    try {
      const reservation = await this.reservationService.cancelReservation(
        req.params.reservationId,
      );

      return res.status(200).json({
        success: true,
        message: "Reservation cancelled successfully",
        data: reservation,
        err: {},
      });
    } catch (error) {
      return next(error);
    }
  }

  // CLEANUP EXPIRED RESERVATIONS (MANUAL / TRIGGER)
  async cleanupExpiredReservations(req, res, next) {
    try {
      const maxAgeMinutes = req.body.maxAgeMinutes !== undefined ? Number(req.body.maxAgeMinutes) : 15;
      const result = await this.reservationService.cleanupExpiredReservations(maxAgeMinutes);

      return res.status(200).json({
        success: true,
        message: `Expired reservations cleanup completed. Released ${result.expiredCount} reservations.`,
        data: result,
        err: {},
      });
    } catch (error) {
      return next(error);
    }
  }
}

export default ReservationController;
