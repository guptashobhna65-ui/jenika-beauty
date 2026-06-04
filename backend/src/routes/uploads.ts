import { Router } from "express";
import multer from "multer";
import { cloudinary } from "../config/cloudinary.js";
import { env } from "../config/env.js";
import { requireAdmin, requireAuth } from "../middleware/auth.js";

export const uploadsRouter = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

uploadsRouter.post("/products", requireAuth, requireAdmin, upload.array("images", 8), async (req, res, next) => {
  try {
    if (!env.CLOUDINARY_CLOUD_NAME) {
      return res.status(400).json({ message: "Cloudinary is not configured" });
    }

    const files = (req.files ?? []) as Express.Multer.File[];
    const uploaded = await Promise.all(
      files.map(
        (file) =>
          new Promise<{ url: string; publicId: string }>((resolve, reject) => {
            const stream = cloudinary.uploader.upload_stream(
              { folder: "jenika-beauty/products", resource_type: "image" },
              (error, result) => {
                if (error || !result) {
                  reject(error);
                  return;
                }
                resolve({ url: result.secure_url, publicId: result.public_id });
              }
            );
            stream.end(file.buffer);
          })
      )
    );

    return res.status(201).json({ images: uploaded });
  } catch (error) {
    return next(error);
  }
});
