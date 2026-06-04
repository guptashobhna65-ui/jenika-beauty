import { Router } from "express";
import { query } from "../config/db.js";
import { requireAdmin, requireAuth } from "../middleware/auth.js";

export const analyticsRouter = Router();

analyticsRouter.get("/dashboard", requireAuth, requireAdmin, async (_req, res, next) => {
  try {
    const [orders, products, lowStock, popular] = await Promise.all([
      query("select count(*)::int as total_orders, coalesce(sum(total), 0)::numeric as revenue from orders"),
      query("select count(*)::int as total_products from products where is_active = true"),
      query("select count(*)::int as alerts from products where is_active = true and stock <= 5"),
      query(
        `select products.name, coalesce(sum(order_items.quantity), 0)::int as sold
         from products
         left join order_items on order_items.product_id = products.id
         group by products.id
         order by sold desc, products.name
         limit 8`
      )
    ]);

    res.json({
      orders: orders.rows[0],
      products: products.rows[0],
      inventory: lowStock.rows[0],
      popularProducts: popular.rows
    });
  } catch (error) {
    next(error);
  }
});
