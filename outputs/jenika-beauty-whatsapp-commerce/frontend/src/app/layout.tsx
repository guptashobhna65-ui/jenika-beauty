import type { Metadata } from "next";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "JENIKA BEAUTY | Grocery & Cosmetics Delivery in Raxaul",
    template: "%s | JENIKA BEAUTY"
  },
  description:
    "Shop groceries, beauty essentials, skincare, hair care, and daily needs in Raxaul. Order through WhatsApp with no delivery charges.",
  keywords: [
    "Jenika Beauty",
    "Raxaul cosmetics",
    "Raxaul grocery",
    "WhatsApp ordering",
    "beauty store Raxaul",
    "grocery delivery Raxaul"
  ],
  openGraph: {
    title: "JENIKA BEAUTY",
    description: "Premium grocery and cosmetics ordering in Raxaul through WhatsApp.",
    url: siteUrl,
    siteName: "JENIKA BEAUTY",
    locale: "en_IN",
    type: "website"
  },
  twitter: {
    card: "summary_large_image",
    title: "JENIKA BEAUTY",
    description: "Order grocery and beauty essentials in Raxaul through WhatsApp."
  },
  alternates: {
    canonical: siteUrl
  }
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Store",
    name: "JENIKA BEAUTY",
    description:
      "Local grocery and cosmetics store serving customers in Raxaul with WhatsApp ordering.",
    areaServed: "Raxaul, Bihar, India",
    priceRange: "₹₹",
    paymentAccepted: ["Cash on Delivery", "Online Payment", "Advance Payment", "Payment Later"],
    currenciesAccepted: "INR",
    url: siteUrl
  };

  return (
    <html lang="en-IN">
      <body>
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </body>
    </html>
  );
}
