import { JenikaStore } from "@/components/JenikaStore";

export const metadata = {
  title: "Register",
  description: "Create a JENIKA BEAUTY customer profile."
};

export default function RegisterPage() {
  return <JenikaStore initialView="register" />;
}
