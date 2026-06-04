export type Category = {
  id: string;
  name: string;
  description: string;
  image: string;
  subcategories: Subcategory[];
};

export type Subcategory = {
  id: string;
  name: string;
  categoryId: string;
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  description: string;
  price: number;
  discount: number;
  images: string[];
  stock: number;
  categoryId: string;
  subcategoryId: string;
  tags: string[];
  isPopular?: boolean;
};

export type CartItem = {
  productId: string;
  quantity: number;
};

export type CheckoutCustomer = {
  fullName: string;
  mobile: string;
  address: string;
  landmark: string;
  pincode: string;
  mapsLocation?: string;
};

export type SavedOrder = {
  id: string;
  createdAt: string;
  customer: CheckoutCustomer;
  items: CartItem[];
  total: number;
  status: "WhatsApp Drafted" | "Confirmed" | "Delivered";
};

export type AppView =
  | "home"
  | "categories"
  | "products"
  | "product-detail"
  | "cart"
  | "checkout"
  | "login"
  | "register"
  | "profile"
  | "admin"
  | "admin-products"
  | "admin-inventory"
  | "admin-customers";
