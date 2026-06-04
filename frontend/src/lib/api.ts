import { discountedPrice } from "@/lib/cart";
import type { CartItem, CheckoutCustomer, Product } from "@/types";

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";

export async function saveOrderDraft(
  customer: CheckoutCustomer,
  items: CartItem[],
  products: Product[],
  message: string
) {
  const payloadItems = items.flatMap((item) => {
    const product = products.find((entry) => entry.id === item.productId);
    if (!product) {
      return [];
    }

    const price = discountedPrice(product);
    return [
      {
        productId: product.id,
        productName: product.name,
        quantity: item.quantity,
        price,
        lineTotal: price * item.quantity
      }
    ];
  });

  const response = await fetch(`${apiUrl}/orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      customerName: customer.fullName,
      phone: customer.mobile,
      address: customer.address,
      landmark: customer.landmark,
      pincode: customer.pincode,
      mapsLocation: customer.mapsLocation || undefined,
      message,
      total: payloadItems.reduce((sum, item) => sum + item.lineTotal, 0),
      items: payloadItems
    })
  });

  if (!response.ok) {
    throw new Error("Order draft could not be saved");
  }

  return response.json() as Promise<{ whatsappUrl: string }>;
}
