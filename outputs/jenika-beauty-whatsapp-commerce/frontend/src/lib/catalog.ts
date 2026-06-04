import type { Category, Product } from "@/types";

export const categories: Category[] = [
  {
    id: "beauty",
    name: "Beauty",
    description: "Skincare, makeup, fragrance, and personal care essentials.",
    image:
      "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=1200&q=80",
    subcategories: [
      { id: "skin-care", name: "Skin Care", categoryId: "beauty" },
      { id: "hair-care", name: "Hair Care", categoryId: "beauty" },
      { id: "makeup", name: "Makeup", categoryId: "beauty" },
      { id: "fragrance", name: "Fragrance", categoryId: "beauty" }
    ]
  },
  {
    id: "grocery",
    name: "Grocery",
    description: "Daily grocery, pantry staples, snacks, and home needs.",
    image:
      "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=80",
    subcategories: [
      { id: "daily-needs", name: "Daily Needs", categoryId: "grocery" },
      { id: "pantry", name: "Pantry", categoryId: "grocery" },
      { id: "snacks", name: "Snacks", categoryId: "grocery" },
      { id: "home-care", name: "Home Care", categoryId: "grocery" }
    ]
  },
  {
    id: "baby-family",
    name: "Family Care",
    description: "Baby care, hygiene, wellness, and family products.",
    image:
      "https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=1200&q=80",
    subcategories: [
      { id: "baby-care", name: "Baby Care", categoryId: "baby-family" },
      { id: "wellness", name: "Wellness", categoryId: "baby-family" },
      { id: "hygiene", name: "Hygiene", categoryId: "baby-family" }
    ]
  }
];

export const products: Product[] = [
  {
    id: "90000000-0000-4000-8000-000000000001",
    slug: "dove-cream-beauty-bathing-bar",
    name: "Dove Cream Beauty Bathing Bar",
    description: "Moisturising beauty bar for soft, smooth skin. Suitable for daily use.",
    price: 50,
    discount: 0,
    images: [
      "https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=900&q=80"
    ],
    stock: 28,
    categoryId: "beauty",
    subcategoryId: "skin-care",
    tags: ["soap", "daily", "skin"],
    isPopular: true
  },
  {
    id: "90000000-0000-4000-8000-000000000002",
    slug: "loreal-smooth-shampoo",
    name: "L'Oreal Smooth Shampoo",
    description: "Smoothing shampoo for manageable hair with a polished finish.",
    price: 249,
    discount: 10,
    images: [
      "https://images.unsplash.com/photo-1522338242992-e1a54906a8da?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1626808642875-0aa545482dfb?auto=format&fit=crop&w=900&q=80"
    ],
    stock: 14,
    categoryId: "beauty",
    subcategoryId: "hair-care",
    tags: ["shampoo", "hair", "smooth"],
    isPopular: true
  },
  {
    id: "90000000-0000-4000-8000-000000000003",
    slug: "lakme-rose-lipstick",
    name: "Lakme Rose Lipstick",
    description: "Soft rose tone lipstick with a creamy finish for everyday wear.",
    price: 299,
    discount: 15,
    images: [
      "https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1599305090598-fe179d501227?auto=format&fit=crop&w=900&q=80"
    ],
    stock: 9,
    categoryId: "beauty",
    subcategoryId: "makeup",
    tags: ["makeup", "lipstick", "rose"],
    isPopular: true
  },
  {
    id: "90000000-0000-4000-8000-000000000004",
    slug: "ponds-bright-beauty-face-cream",
    name: "Pond's Bright Beauty Face Cream",
    description: "Lightweight face cream for a fresh and even-looking glow.",
    price: 165,
    discount: 5,
    images: [
      "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1612817288484-6f916006741a?auto=format&fit=crop&w=900&q=80"
    ],
    stock: 7,
    categoryId: "beauty",
    subcategoryId: "skin-care",
    tags: ["cream", "face", "skin"]
  },
  {
    id: "90000000-0000-4000-8000-000000000005",
    slug: "basmati-rice-premium",
    name: "Premium Basmati Rice",
    description: "Long grain basmati rice for daily meals, biryani, and festive cooking.",
    price: 640,
    discount: 8,
    images: [
      "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1592997571659-0b21ff64313b?auto=format&fit=crop&w=900&q=80"
    ],
    stock: 22,
    categoryId: "grocery",
    subcategoryId: "pantry",
    tags: ["rice", "basmati", "grocery"],
    isPopular: true
  },
  {
    id: "90000000-0000-4000-8000-000000000006",
    slug: "aashirvaad-atta",
    name: "Aashirvaad Atta",
    description: "Whole wheat flour for soft rotis and everyday family cooking.",
    price: 315,
    discount: 3,
    images: [
      "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1615485500834-bc10199bc727?auto=format&fit=crop&w=900&q=80"
    ],
    stock: 31,
    categoryId: "grocery",
    subcategoryId: "daily-needs",
    tags: ["atta", "flour", "daily"]
  },
  {
    id: "90000000-0000-4000-8000-000000000007",
    slug: "surf-excel-detergent",
    name: "Surf Excel Detergent",
    description: "Powerful detergent powder for bright, clean daily laundry.",
    price: 210,
    discount: 0,
    images: [
      "https://images.unsplash.com/photo-1626806819282-2c1dc01a5e0c?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1585421514284-efb74c2b69ba?auto=format&fit=crop&w=900&q=80"
    ],
    stock: 4,
    categoryId: "grocery",
    subcategoryId: "home-care",
    tags: ["detergent", "laundry", "home"]
  },
  {
    id: "90000000-0000-4000-8000-000000000008",
    slug: "parle-g-family-pack",
    name: "Parle-G Family Pack",
    description: "Classic glucose biscuits for tea time, school tiffins, and snacks.",
    price: 90,
    discount: 0,
    images: [
      "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=900&q=80"
    ],
    stock: 0,
    categoryId: "grocery",
    subcategoryId: "snacks",
    tags: ["biscuits", "snacks", "family"]
  },
  {
    id: "90000000-0000-4000-8000-000000000009",
    slug: "johnsons-baby-lotion",
    name: "Johnson's Baby Lotion",
    description: "Gentle baby lotion for soft moisturised skin.",
    price: 220,
    discount: 6,
    images: [
      "https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1583947215259-38e31be8751f?auto=format&fit=crop&w=900&q=80"
    ],
    stock: 11,
    categoryId: "baby-family",
    subcategoryId: "baby-care",
    tags: ["baby", "lotion", "family"]
  },
  {
    id: "90000000-0000-4000-8000-000000000010",
    slug: "stayfree-secure-pads",
    name: "Stayfree Secure Pads",
    description: "Comfortable sanitary pads for dependable daily protection.",
    price: 135,
    discount: 0,
    images: [
      "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=900&q=80"
    ],
    stock: 16,
    categoryId: "baby-family",
    subcategoryId: "hygiene",
    tags: ["hygiene", "pads", "wellness"]
  }
];

export const subcategories = categories.flatMap((category) => category.subcategories);

export function getCategoryName(categoryId: string) {
  return categories.find((category) => category.id === categoryId)?.name ?? "Other";
}

export function getSubcategoryName(subcategoryId: string) {
  return subcategories.find((subcategory) => subcategory.id === subcategoryId)?.name ?? "General";
}

export function getProductBySlug(slug: string) {
  return products.find((product) => product.slug === slug);
}
