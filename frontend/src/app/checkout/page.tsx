import { JenikaStore } from "@/components/JenikaStore";

export const metadata = {
  title: "Checkout",
  description: "Enter delivery details and generate your JENIKA BEAUTY WhatsApp order."
};

export default function CheckoutPage() {
  return <JenikaStore initialView="checkout" />;
}
