import { JenikaStore } from "@/components/JenikaStore";

export const metadata = {
  title: "Login",
  description: "Login to JENIKA BEAUTY with phone OTP or email."
};

export default function LoginPage() {
  return <JenikaStore initialView="login" />;
}
