import type { CartItem, CheckoutCustomer, Product } from "@/types";

export function currency(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(value);
}

export function discountedPrice(product: Product) {
  if (!product.discount) {
    return product.price;
  }

  return Math.round(product.price - (product.price * product.discount) / 100);
}

export function calculateCartTotal(items: CartItem[], products: Product[]) {
  return items.reduce((total, item) => {
    const product = products.find((entry) => entry.id === item.productId);
    return product ? total + discountedPrice(product) * item.quantity : total;
  }, 0);
}

export function createWhatsAppOrderMessage(
  customer: CheckoutCustomer,
  items: CartItem[],
  products: Product[]
) {
  const lines = items
    .map((item) => {
      const product = products.find((entry) => entry.id === item.productId);
      if (!product) {
        return "";
      }

      const lineTotal = discountedPrice(product) * item.quantity;
      return `* ${product.name} x ${item.quantity} = ${currency(lineTotal)}`;
    })
    .filter(Boolean);

  const total = calculateCartTotal(items, products);
  const locationLine = customer.mapsLocation
    ? `\nGoogle Maps Location:\n${customer.mapsLocation}\n`
    : "";

  return `Hello Jenika Beauty,

I would like to place an order.

Customer Name: ${customer.fullName}
Phone: ${customer.mobile}

Delivery Address:
${customer.address}
Landmark: ${customer.landmark || "Not provided"}
Pincode: ${customer.pincode}
${locationLine}
Products:

${lines.join("\n")}

Order Total: ${currency(total)}

No delivery charges.

Please confirm availability and payment method.`;
}

export function createWhatsAppUrl(phone: string, message: string) {
  const cleanPhone = phone.replace(/\D/g, "");
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}
