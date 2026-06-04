import { Router } from "express";
import { query } from "../config/db.js";
import { requireAdmin, requireAuth } from "../middleware/auth.js";

export const customersRouter = Router();

customersRouter.get("/", requireAuth, requireAdmin, async (_req, res, next) => {
  try {
    const result = await query(
      `select customers.id, customers.full_name, customers.phone, customers.email, customers.created_at,
       count(orders.id)::int as order_count, coalesce(sum(orders.total), 0)::numeric as total_spent
       from customers
       left join orders on orders.phone = customers.phone
       group by customers.id
       order by customers.created_at desc`
    );
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});
