import express from "express";

import InventoryController from "../../controller/inventory-controller.js";
import { AuthenticUser, requireRole } from "../../middleware/authentication.js";

const router = express.Router();

const inventoryController = new InventoryController();

// Create inventory (admin / vendor)
router.post(
  "/",
  AuthenticUser,
  requireRole("admin", "vendor"),
  inventoryController.createInventory.bind(inventoryController),
);

// Get inventory by product ID (public read for storefront stock badge)
router.get(
  "/:productId",
  inventoryController.getInventoryByProductId.bind(inventoryController),
);

// Reserve stock (admin only — production reservations run via RabbitMQ)
router.post(
  "/:productId/reserve",
  AuthenticUser,
  requireRole("admin"),
  inventoryController.reserveStock.bind(inventoryController),
);

// Release reserved stock (admin only)
router.post(
  "/:productId/release",
  AuthenticUser,
  requireRole("admin"),
  inventoryController.releaseStock.bind(inventoryController),
);

// Confirm reserved stock (admin only)
router.post(
  "/:productId/confirm",
  AuthenticUser,
  requireRole("admin"),
  inventoryController.confirmStock.bind(inventoryController),
);

// Increase physical stock (admin / vendor)
router.patch(
  "/:productId/stock",
  AuthenticUser,
  requireRole("admin", "vendor"),
  inventoryController.increaseStock.bind(inventoryController),
);

export default router;
