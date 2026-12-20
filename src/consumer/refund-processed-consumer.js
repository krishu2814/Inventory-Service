import { createConsumerWithRetry } from "../utils/consumer-helper.js";
import InventoryRepository from "../repository/inventory-repository.js";

const NON_RESTOCKABLE_REASONS = new Set(["DAMAGED", "DEFECTIVE", "MISSING_PARTS"]);
const NON_RESTOCKABLE_CONDITIONS = new Set(["DAMAGED", "DEFECTIVE", "USED"]);

export const processRefundRestockEvent = async (
  event,
  inventoryRepository = new InventoryRepository(),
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
  for (const item of items) {
    const productId = String(item.productId || "");
    const qty = Number(item.quantity || 0);
    if (!productId || qty <= 0) continue;

    const updated = await inventoryRepository.restockIfUnprocessed(
      productId,
      qty,
      refundKey,
    );
    if (updated) {
      restockedCount += qty;
    }
  }

  return { restocked: restockedCount, skipped: false, refundKey };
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
