import { createConsumerWithRetry } from "../utils/consumer-helper.js";
import InventoryRepository from "../repository/inventory-repository.js";
import { publishEvent } from "../config/rabbitmq.js";
import { publishIfRestockedFromZero } from "../utils/restock-event.js";

const NON_RESTOCKABLE_REASONS = new Set(["DAMAGED", "DEFECTIVE", "MISSING_PARTS"]);
const NON_RESTOCKABLE_CONDITIONS = new Set(["DAMAGED", "DEFECTIVE", "USED"]);

export const processRefundRestockEvent = async (
  event,
  inventoryRepository = new InventoryRepository(),
  publishFn = publishEvent,
) => {
  if (!event || event.event !== "REFUND_PROCESSED" || !event.orderId) {
    return { restocked: 0, skipped: true, reason: "INVALID_EVENT" };
  }

  const refundKey = String(event.returnId || event.refundTransactionId || "");
  if (!refundKey) {
    return { restocked: 0, skipped: true, reason: "MISSING_REFUND_KEY" };
  }

  const reasonCategory = String(event.reasonCategory || "").toUpperCase();
  const itemCondition = String(event.itemCondition || "").toUpperCase();
  if (
    NON_RESTOCKABLE_REASONS.has(reasonCategory) ||
    NON_RESTOCKABLE_CONDITIONS.has(itemCondition)
  ) {
    console.log(
      `[Inventory Service] Skipping restock for refund ${refundKey} (reason=${reasonCategory || "N/A"}, condition=${itemCondition || "N/A"})`,
    );
    return { restocked: 0, skipped: true, reason: "NON_RESTOCKABLE_CONDITION" };
  }

  const items = Array.isArray(event.items) ? event.items : [];
  let restockedCount = 0;
  let emittedRestockEvents = 0;
  for (const item of items) {
    const productId = String(item.productId || "");
    const qty = Number(item.quantity || 0);
    if (!productId || qty <= 0) continue;

    const before =
      typeof inventoryRepository.getInventoryByProductId === "function"
        ? await inventoryRepository.getInventoryByProductId(productId)
        : null;

    const updated = await inventoryRepository.restockIfUnprocessed(
      productId,
      qty,
      refundKey,
    );
    if (updated) {
      restockedCount += qty;
      const emitted = await publishIfRestockedFromZero({
        before,
        after: updated,
        productId,
        source: "REFUND_RESTOCK",
        correlationId: event.correlationId,
        refundKey,
        publishFn,
      });
      if (emitted) emittedRestockEvents += 1;
    }
  }

  return { restocked: restockedCount, emittedRestockEvents, skipped: false, refundKey };
};

class RefundProcessedConsumer {
  constructor() {
    this.inventoryRepository = new InventoryRepository();
  }

  async start() {
    await createConsumerWithRetry({
      queueName: "inventory_refund_processed_queue",
      routingKey: "REFUND_PROCESSED",
      handler: async (event) => {
        await processRefundRestockEvent(event, this.inventoryRepository);
      },
    });
  }
}

export default RefundProcessedConsumer;
