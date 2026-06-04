import type { Request } from "express";

export type AuthUser = {
  id: string;
  role: "customer" | "admin";
  phone?: string;
  email?: string;
};

export type AuthenticatedRequest = Request & {
  user?: AuthUser;
};

export type ProductInput = {
  name: string;
  description: string;
  price: number;
  discount: number;
  images: string[];
  stock: number;
  categoryId: string;
  subcategoryId: string;
};
