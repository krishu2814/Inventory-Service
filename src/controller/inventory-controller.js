import InventoryService from "../service/inventory-service.js";
import { NotFoundError } from "../utils/errors/app-error.js";

class InventoryController {
  constructor() {
    this.inventoryService = new InventoryService();
  }

  // CREATE INVENTORY
  async createInventory(req, res, next) {
    try {
      const inventory = await this.inventoryService.createInventory(req.body);

      return res.status(201).json({
        success: true,
        message: "Inventory created successfully",
        data: inventory,
        err: {},
      });
    } catch (error) {
      return next(error);
    }
  }

  // GET INVENTORY
  async getInventoryByProductId(req, res, next) {
    try {
      const inventory = await this.inventoryService.getInventoryByProductId(
        req.params.productId,
      );

      if (!inventory) {
        return next(new NotFoundError("Inventory not found"));
      }

      return res.status(200).json({
        success: true,
        message: "Inventory fetched successfully",
        data: inventory,
        err: {},
      });
    } catch (error) {
      return next(error);
    }
  }

  // RESERVE STOCK
  async reserveStock(req, res, next) {
    try {
      const inventory = await this.inventoryService.reserveStock(
        req.params.productId,
        Number(req.body.quantity),
      );

      return res.status(200).json({
        success: true,
        message: "Stock reserved successfully",
        data: inventory,
        err: {},
      });
    } catch (error) {
      return next(error);
    }
  }

  // RELEASE STOCK
  async releaseStock(req, res, next) {
    try {
      const inventory = await this.inventoryService.releaseStock(
        req.params.productId,
        Number(req.body.quantity),
      );

      return res.status(200).json({
        success: true,
        message: "Reserved stock released successfully",
        data: inventory,
        err: {},
      });
    } catch (error) {
      return next(error);
    }
  }

  // CONFIRM STOCK
  async confirmStock(req, res, next) {
    try {
      const inventory = await this.inventoryService.confirmStock(
        req.params.productId,
        Number(req.body.quantity),
      );

      return res.status(200).json({
        success: true,
        message: "Stock confirmed successfully",
        data: inventory,
        err: {},
      });
    } catch (error) {
      return next(error);
    }
  }

  // INCREASE STOCK
  async increaseStock(req, res, next) {
    try {
      const inventory = await this.inventoryService.increaseStock(
        req.params.productId,
        Number(req.body.quantity),
        {
          correlationId: req.correlationId || req.headers["x-correlation-id"],
        },
      );

      return res.status(200).json({
        success: true,
        message: "Stock increased successfully",
        data: inventory,
        err: {},
      });
    } catch (error) {
      return next(error);
    }
  }
}

export default InventoryController;
