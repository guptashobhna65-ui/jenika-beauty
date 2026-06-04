import { products } from "@/lib/catalog";
import { JenikaStore } from "@/components/JenikaStore";

export function generateStaticParams() {
  return products.map((product) => ({ slug: product.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }) {
  const product = products.find((entry) => entry.slug === params.slug);

  return {
    title: product?.name ?? "Product",
    description: product?.description ?? "JENIKA BEAUTY product details."
  };
}

export default function ProductDetailPage({ params }: { params: { slug: string } }) {
  return <JenikaStore initialView="product-detail" initialSlug={params.slug} />;
}
