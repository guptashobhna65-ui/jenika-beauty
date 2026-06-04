import { JenikaStore } from "@/components/JenikaStore";

export const metadata = {
  title: "Product Management",
  description: "Add, edit, delete, and manage JENIKA BEAUTY products."
};

export default function AdminProductsPage() {
  return <JenikaStore initialView="admin-products" />;
}
