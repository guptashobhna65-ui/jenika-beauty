import { JenikaStore } from "@/components/JenikaStore";

export const metadata = {
  title: "Customer Management",
  description: "View JENIKA BEAUTY customer contact details and order history."
};

export default function AdminCustomersPage() {
  return <JenikaStore initialView="admin-customers" />;
}
