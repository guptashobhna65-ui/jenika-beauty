import { JenikaStore } from "@/components/JenikaStore";

export const metadata = {
  title: "Cart",
  description: "Review your JENIKA BEAUTY cart before sending the order on WhatsApp."
};

export default function CartPage() {
  return <JenikaStore initialView="cart" />;
}
