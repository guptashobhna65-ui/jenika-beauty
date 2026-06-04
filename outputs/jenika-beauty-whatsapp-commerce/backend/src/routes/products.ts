import { Router } from "express";
import { z } from "zod";
import { query } from "../config/db.js";
import { requireAdmin, requireAuth } from "../middleware/auth.js";

export const productsRouter = Router();

const productSchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2),
  description: z.string().default(""),
  price: z.coerce.number().min(0),
  discount: z.coerce.number().min(0).max(100).default(0),
  images: z.array(z.string().url()).default([]),
  stock: z.coerce.number().int().min(0),
  categoryId: z.string().uuid(),
  subcategoryId: z.string().uuid(),
  isPopular: z.boolean().default(false),
  isActive: z.boolean().default(true)
});

productsRouter.get("/", async (req, res, next) => {
  try {
    const search = typeof req.query.search === "string" ? req.query.search : "";
    const categoryId = typeof req.query.categoryId === "string" ? req.query.categoryId : "";
    const result = await query(
      `select products.*, categories.name as category_name, subcategories.name as subcategory_name
       from products
       join categories on categories.id = products.category_id
       join subcategories on subcategories.id = products.subcategory_id
       where products.is_active = true
       and ($1 = '' or products.name ilike '%' || $1 || '%' or products.description ilike '%' || $1 || '%')
       and ($2 = '' or products.category_id::text = $2)
       order by products.created_at desc`,
      [search, categoryId]
    );
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

productsRouter.get("/:slug", async (req, res, next) => {
  try {
    const result = await query("select * from products where slug = $1 and is_active = true", [req.params.slug]);
    if (!result.rows[0]) {
      return res.status(404).json({ message: "Product not found" });
    }
    return res.json(result.rows[0]);
  } catch (error) {
    return next(error);
  }
});

productsRouter.post("/", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const input = productSchema.parse(req.body);
    const result = await query(
      `insert into products
       (name, slug, description, price, discount, images, stock, category_id, subcategory_id, is_popular, is_active)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       returning *`,
      [
        input.name,
        input.slug,
        input.description,
        input.price,
        input.discount,
        input.images,
        input.stock,
        input.categoryId,
        input.subcategoryId,
        input.isPopular,
        input.isActive
      ]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

productsRouter.put("/:id", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const input = productSchema.parse(req.body);
    const result = await query(
      `update products set
       name = $1, slug = $2, description = $3, price = $4, discount = $5, images = $6,
       stock = $7, category_id = $8, subcategory_id = $9, is_popular = $10, is_active = $11,
       updated_at = now()
       where id = $12 returning *`,
      [
        input.name,
        input.slug,
        input.description,
        input.price,
        input.discount,
        input.images,
        input.stock,
        input.categoryId,
        input.subcategoryId,
        input.isPopular,
        input.isActive,
        req.params.id
      ]
    );
    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

productsRouter.delete("/:id", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    await query("update products set is_active = false, updated_at = now() where id = $1", [req.params.id]);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});
