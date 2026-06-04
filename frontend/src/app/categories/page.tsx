import { JenikaStore } from "@/components/JenikaStore";

export const metadata = {
  title: "Categories",
  description: "Browse JENIKA BEAUTY grocery, cosmetics, beauty, and family care categories."
};

export default function CategoriesPage() {
  return <JenikaStore initialView="categories" />;
}
