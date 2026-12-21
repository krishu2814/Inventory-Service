import { publishEvent } from "../config/rabbitmq.js";

export const getAvailableStock = (inventoryDoc) => {
  if (!inventoryDoc) return 0;
  return Number(inventoryDoc.quantity || 0) - Number(inventoryDoc.reservedQuantity || 0);
};

/**
 * Emits INVENTORY_RESTOCKED when available stock transitions from <= 0 to > 0.
 */
export const publishIfRestockedFromZero = async ({
  before,
  after,
  productId,
  source,
  correlationId,
  refundKey,
  publishFn = publishEvent,
}) => {
  if (!before || !after) return false;

  const previousAvailable = getAvailableStock(before);
  const newAvailable = getAvailableStock(after);

  if (previousAvailable > 0 || newAvailable <= 0) {
    return false;
  }

  const payload = {
    event: "INVENTORY_RESTOCKED",
    productId: String(productId),
    previousAvailable,
    newAvailable,
    quantity: Number(after.quantity || 0),
    source,
    ...(refundKey ? { refundKey } : {}),
    ...(correlationId ? { correlationId } : {}),
    timestamp: new Date().toISOString(),
  };

  try {
    await publishFn("INVENTORY_RESTOCKED", payload, { correlationId });
    return true;
  } catch (err) {
    console.warn(
      `[Inventory-Service] Failed to publish INVENTORY_RESTOCKED for ${productId}:`,
      err.message,
    );
    return false;
  }
};
