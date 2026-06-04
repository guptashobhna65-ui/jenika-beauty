import { JenikaStore } from "@/components/JenikaStore";

export const metadata = {
  title: "Admin Dashboard",
  description: "Manage JENIKA BEAUTY orders, products, inventory, customers, and analytics."
};

export default function AdminPage() {
  return <JenikaStore initialView="admin" />;
}
