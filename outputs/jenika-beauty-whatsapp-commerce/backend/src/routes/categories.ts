import { Router } from "express";
import { z } from "zod";
import { query } from "../config/db.js";
import { requireAdmin, requireAuth } from "../middleware/auth.js";

export const categoriesRouter = Router();

const categorySchema = z.object({
  name: z.string().min(2),
  description: z.string().default(""),
  imageUrl: z.string().url().optional()
});

categoriesRouter.get("/", async (_req, res, next) => {
  try {
    const categories = await query("select * from categories order by name");
    res.json(categories.rows);
  } catch (error) {
    next(error);
  }
});

categoriesRouter.post("/", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const input = categorySchema.parse(req.body);
    const result = await query(
      "insert into categories (name, description, image_url) values ($1, $2, $3) returning *",
      [input.name, input.description, input.imageUrl ?? null]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

categoriesRouter.put("/:id", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const input = categorySchema.parse(req.body);
    const result = await query(
      "update categories set name = $1, description = $2, image_url = $3, updated_at = now() where id = $4 returning *",
      [input.name, input.description, input.imageUrl ?? null, req.params.id]
    );
    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

categoriesRouter.delete("/:id", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    await query("delete from categories where id = $1", [req.params.id]);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});
