import { JenikaStore } from "@/components/JenikaStore";

export const metadata = {
  title: "Profile",
  description: "View saved JENIKA BEAUTY customer details and WhatsApp order history."
};

export default function ProfilePage() {
  return <JenikaStore initialView="profile" />;
}
