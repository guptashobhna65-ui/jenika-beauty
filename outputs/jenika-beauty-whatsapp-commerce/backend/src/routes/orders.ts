import { Router } from "express";
import { z } from "zod";
import { pool, query } from "../config/db.js";
import { requireAdmin, requireAuth } from "../middleware/auth.js";
import { createWhatsAppUrl } from "../services/whatsapp.js";

export const ordersRouter = Router();

const orderSchema = z.object({
  customerName: z.string().min(2),
  phone: z.string().min(10),
  address: z.string().min(5),
  landmark: z.string().optional(),
  pincode: z.string().min(4),
  mapsLocation: z.string().url().optional(),
  message: z.string().min(10),
  total: z.coerce.number().min(0),
  items: z.array(
    z.object({
      productId: z.string().uuid(),
      productName: z.string().min(1),
      quantity: z.coerce.number().int().min(1),
      price: z.coerce.number().min(0),
      lineTotal: z.coerce.number().min(0)
    })
  )
});

ordersRouter.get("/", requireAuth, requireAdmin, async (_req, res, next) => {
  try {
    const result = await query(
      `select orders.*, count(order_items.id)::int as item_count
       from orders
       left join order_items on order_items.order_id = orders.id
       group by orders.id
       order by orders.created_at desc`
    );
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

ordersRouter.post("/", async (req, res, next) => {
  const client = await pool.connect();
  try {
    const input = orderSchema.parse(req.body);
    await client.query("begin");
    const order = await client.query(
      `insert into orders
       (customer_name, phone, address, landmark, pincode, maps_location, whatsapp_message, total, status)
       values ($1, $2, $3, $4, $5, $6, $7, $8, 'WhatsApp Drafted')
       returning *`,
      [
        input.customerName,
        input.phone,
        input.address,
        input.landmark ?? null,
        input.pincode,
        input.mapsLocation ?? null,
        input.message,
        input.total
      ]
    );
    const orderId = order.rows[0].id;

    for (const item of input.items) {
      await client.query(
        `insert into order_items (order_id, product_id, product_name, quantity, price, line_total)
         values ($1, $2, $3, $4, $5, $6)`,
        [orderId, item.productId, item.productName, item.quantity, item.price, item.lineTotal]
      );
    }

    await client.query("commit");
    res.status(201).json({
      order: order.rows[0],
      whatsappUrl: createWhatsAppUrl(input.message)
    });
  } catch (error) {
    await client.query("rollback");
    next(error);
  } finally {
    client.release();
  }
});

ordersRouter.patch("/:id/status", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const status = z.enum(["WhatsApp Drafted", "Confirmed", "Delivered", "Cancelled"]).parse(req.body.status);
    const result = await query("update orders set status = $1, updated_at = now() where id = $2 returning *", [
      status,
      req.params.id
    ]);
    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});
