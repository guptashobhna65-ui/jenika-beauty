import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { Router } from "express";
import { z } from "zod";
import { env } from "../config/env.js";
import { query } from "../config/db.js";
import { createOtp, verifyOtp } from "../services/otp.js";

export const authRouter = Router();

authRouter.post("/otp/request", async (req, res) => {
  const { phone } = z.object({ phone: z.string().min(10) }).parse(req.body);
  const code = createOtp(phone, env.OTP_TTL_MINUTES);

  // Replace this with an SMS provider such as MSG91, Twilio, or Firebase Auth before launch.
  res.json({
    message: "OTP generated",
    expiresInMinutes: env.OTP_TTL_MINUTES,
    developmentOtp: env.NODE_ENV === "development" ? code : undefined
  });
});

authRouter.post("/otp/verify", async (req, res, next) => {
  try {
    const { phone, code } = z.object({ phone: z.string().min(10), code: z.string().length(6) }).parse(req.body);
    if (!verifyOtp(phone, code)) {
      return res.status(401).json({ message: "Invalid OTP" });
    }

    const user = await query(
      `insert into customers (phone)
       values ($1)
       on conflict (phone) do update set updated_at = now()
       returning id, phone, email, 'customer' as role`,
      [phone]
    );
    const token = jwt.sign(user.rows[0], env.JWT_SECRET, { expiresIn: "30d" });
    return res.json({ token, user: user.rows[0] });
  } catch (error) {
    return next(error);
  }
});

authRouter.post("/email/register", async (req, res, next) => {
  try {
    const input = z
      .object({
        fullName: z.string().min(2),
        email: z.string().email(),
        phone: z.string().min(10).optional(),
        password: z.string().min(8)
      })
      .parse(req.body);

    const passwordHash = await bcrypt.hash(input.password, 12);
    const user = await query(
      `insert into customers (full_name, email, phone, password_hash)
       values ($1, $2, $3, $4)
       returning id, full_name, email, phone, 'customer' as role`,
      [input.fullName, input.email, input.phone ?? null, passwordHash]
    );
    const token = jwt.sign(user.rows[0], env.JWT_SECRET, { expiresIn: "30d" });
    res.status(201).json({ token, user: user.rows[0] });
  } catch (error) {
    next(error);
  }
});

authRouter.post("/email/login", async (req, res, next) => {
  try {
    const input = z.object({ email: z.string().email(), password: z.string().min(1) }).parse(req.body);
    const result = await query("select * from customers where email = $1", [input.email]);
    const user = result.rows[0];

    if (!user || !user.password_hash || !(await bcrypt.compare(input.password, user.password_hash))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const payload = {
      id: user.id,
      role: user.role ?? "customer",
      email: user.email,
      phone: user.phone
    };
    const token = jwt.sign(payload, env.JWT_SECRET, { expiresIn: "30d" });
    return res.json({ token, user: payload });
  } catch (error) {
    return next(error);
  }
});
