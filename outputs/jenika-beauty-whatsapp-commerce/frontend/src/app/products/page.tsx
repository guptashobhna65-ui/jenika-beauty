import { JenikaStore } from "@/components/JenikaStore";

export const metadata = {
  title: "Products",
  description: "Search JENIKA BEAUTY products and add groceries or cosmetics to your WhatsApp cart."
};

export default function ProductsPage() {
  return <JenikaStore initialView="products" />;
}
