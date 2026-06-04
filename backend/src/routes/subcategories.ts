import { Router } from "express";
import { z } from "zod";
import { query } from "../config/db.js";
import { requireAdmin, requireAuth } from "../middleware/auth.js";

export const subcategoriesRouter = Router();

const subcategorySchema = z.object({
  name: z.string().min(2),
  categoryId: z.string().uuid()
});

subcategoriesRouter.get("/", async (_req, res, next) => {
  try {
    const result = await query("select * from subcategories order by name");
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

subcategoriesRouter.post("/", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const input = subcategorySchema.parse(req.body);
    const result = await query(
      "insert into subcategories (name, category_id) values ($1, $2) returning *",
      [input.name, input.categoryId]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

subcategoriesRouter.put("/:id", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const input = subcategorySchema.parse(req.body);
    const result = await query(
      "update subcategories set name = $1, category_id = $2, updated_at = now() where id = $3 returning *",
      [input.name, input.categoryId, req.params.id]
    );
    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

subcategoriesRouter.delete("/:id", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    await query("delete from subcategories where id = $1", [req.params.id]);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});
