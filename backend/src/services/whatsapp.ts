import { env } from "../config/env.js";

export function createWhatsAppUrl(message: string, phone = env.OWNER_WHATSAPP_PHONE) {
  const cleanPhone = phone.replace(/\D/g, "");
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}
