import { JenikaStore } from "@/components/JenikaStore";

export const metadata = {
  title: "Inventory Management",
  description: "Monitor low stock and out of stock alerts for JENIKA BEAUTY."
};

export default function AdminInventoryPage() {
  return <JenikaStore initialView="admin-inventory" />;
}
