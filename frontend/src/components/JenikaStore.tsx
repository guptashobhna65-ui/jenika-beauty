"use client";

import {
  Boxes,
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  LayoutDashboard,
  LocateFixed,
  LogIn,
  Menu,
  Minus,
  PackagePlus,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  Trash2,
  UserRound,
  X
} from "lucide-react";
import Image from "next/image";
import { FormEvent, useMemo, useState } from "react";
import { calculateCartTotal, createWhatsAppOrderMessage, createWhatsAppUrl, currency, discountedPrice } from "@/lib/cart";
import { saveOrderDraft } from "@/lib/api";
import { categories, getCategoryName, getSubcategoryName, products, subcategories } from "@/lib/catalog";
import { useLocalStorage } from "@/lib/storage";
import type { AppView, CartItem, CheckoutCustomer, Product, SavedOrder } from "@/types";

const ownerPhone = process.env.NEXT_PUBLIC_WHATSAPP_PHONE ?? "91XXXXXXXXXX";

type FilterState = {
  query: string;
  categoryId: string;
  subcategoryId: string;
};

const emptyCustomer: CheckoutCustomer = {
  fullName: "",
  mobile: "",
  address: "",
  landmark: "",
  pincode: "",
  mapsLocation: ""
};

export function JenikaStore({ initialView = "home", initialSlug }: { initialView?: AppView; initialSlug?: string }) {
  const [view, setView] = useState<AppView>(initialView);
  const [selectedSlug, setSelectedSlug] = useState(initialSlug ?? products[0].slug);
  const [menuOpen, setMenuOpen] = useState(false);
  const [filters, setFilters] = useState<FilterState>({ query: "", categoryId: "all", subcategoryId: "all" });
  const [cart, setCart] = useLocalStorage<CartItem[]>("jenika-cart", []);
  const [orders, setOrders] = useLocalStorage<SavedOrder[]>("jenika-orders", []);
  const [customer, setCustomer] = useLocalStorage<CheckoutCustomer>("jenika-customer", emptyCustomer);
  const [loginMode, setLoginMode] = useState<"otp" | "email">("otp");
  const [authMessage, setAuthMessage] = useState("");
  const [checkoutMessage, setCheckoutMessage] = useState("");

  const selectedProduct = products.find((product) => product.slug === selectedSlug) ?? products[0];
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  const cartTotal = calculateCartTotal(cart, products);
  const lowStockProducts = products.filter((product) => product.stock > 0 && product.stock <= 5);
  const outOfStockProducts = products.filter((product) => product.stock === 0);

  const filteredProducts = useMemo(() => {
    const query = filters.query.trim().toLowerCase();
    return products.filter((product) => {
      const matchesQuery =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query) ||
        product.tags.some((tag) => tag.toLowerCase().includes(query));
      const matchesCategory = filters.categoryId === "all" || product.categoryId === filters.categoryId;
      const matchesSubcategory = filters.subcategoryId === "all" || product.subcategoryId === filters.subcategoryId;

      return matchesQuery && matchesCategory && matchesSubcategory;
    });
  }, [filters]);

  const filteredSubcategories =
    filters.categoryId === "all"
      ? subcategories
      : subcategories.filter((subcategory) => subcategory.categoryId === filters.categoryId);

  function navigate(nextView: AppView) {
    setView(nextView);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openProduct(product: Product) {
    setSelectedSlug(product.slug);
    navigate("product-detail");
  }

  function setCategory(categoryId: string) {
    setFilters((current) => ({ ...current, categoryId, subcategoryId: "all" }));
    navigate("products");
  }

  function addToCart(product: Product, quantity = 1) {
    if (product.stock === 0) {
      return;
    }

    setCart((current) => {
      const existing = current.find((item) => item.productId === product.id);
      if (!existing) {
        return [...current, { productId: product.id, quantity }];
      }

      return current.map((item) =>
        item.productId === product.id
          ? { ...item, quantity: Math.min(item.quantity + quantity, product.stock) }
          : item
      );
    });
  }

  function updateQuantity(productId: string, quantity: number) {
    const product = products.find((entry) => entry.id === productId);
    if (!product) {
      return;
    }

    if (quantity <= 0) {
      setCart((current) => current.filter((item) => item.productId !== productId));
      return;
    }

    setCart((current) =>
      current.map((item) =>
        item.productId === productId ? { ...item, quantity: Math.min(quantity, product.stock) } : item
      )
    );
  }

  function removeFromCart(productId: string) {
    setCart((current) => current.filter((item) => item.productId !== productId));
  }

  function requestLocation() {
    if (!navigator.geolocation) {
      setCheckoutMessage("Location sharing is not supported on this device.");
      return;
    }

    setCheckoutMessage("Getting your location...");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const locationUrl = `https://www.google.com/maps?q=${latitude},${longitude}`;
        setCustomer((current) => ({ ...current, mapsLocation: locationUrl }));
        setCheckoutMessage("Google Maps location added.");
      },
      () => setCheckoutMessage("Location permission was not granted.")
    );
  }

  function submitCheckout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!cart.length) {
      setCheckoutMessage("Your cart is empty.");
      return;
    }

    const order: SavedOrder = {
      id: `JB-${Date.now().toString().slice(-6)}`,
      createdAt: new Date().toISOString(),
      customer,
      items: cart,
      total: cartTotal,
      status: "WhatsApp Drafted"
    };
    const message = createWhatsAppOrderMessage(customer, cart, products);
    const url = createWhatsAppUrl(ownerPhone, message);

    void saveOrderDraft(customer, cart, products, message).catch(() => undefined);
    setOrders((current) => [order, ...current].slice(0, 20));
    setCheckoutMessage("Opening WhatsApp with your order summary.");
    window.open(url, "_blank", "noopener,noreferrer");
  }

  function handleAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAuthMessage(
      loginMode === "otp"
        ? "OTP request prepared. Connect an SMS gateway in the backend to send real codes."
        : "Email login prepared. Connect the backend auth endpoint for production sign in."
    );
  }

  const navItems: Array<{ label: string; view: AppView }> = [
    { label: "Home", view: "home" },
    { label: "Categories", view: "categories" },
    { label: "Products", view: "products" },
    { label: "Cart", view: "cart" },
    { label: "Profile", view: "profile" },
    { label: "Admin", view: "admin" }
  ];

  return (
    <div className="min-h-screen bg-pearl text-ink">
      <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <button className="flex items-center gap-3 text-left" onClick={() => navigate("home")} aria-label="Go home">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-ink text-sm font-black text-white">
              JB
            </span>
            <span>
              <span className="block text-base font-black tracking-wide">JENIKA BEAUTY</span>
              <span className="block text-xs text-neutral-500">Raxaul grocery & cosmetics</span>
            </span>
          </button>

          <nav className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => (
              <button
                key={item.view}
                onClick={() => navigate(item.view)}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                  view === item.view ? "bg-ink text-white" : "text-neutral-700 hover:bg-petal"
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate("login")}
              className="hidden rounded-full border border-line p-2.5 text-ink transition hover:bg-petal sm:inline-flex"
              aria-label="Login"
              title="Login"
            >
              <LogIn size={18} />
            </button>
            <button
              onClick={() => navigate("cart")}
              className="relative rounded-full bg-rose p-2.5 text-white transition hover:bg-ink"
              aria-label="Cart"
              title="Cart"
            >
              <ShoppingBag size={18} />
              {cartCount > 0 ? (
                <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-ink px-1 text-[11px] font-bold text-white">
                  {cartCount}
                </span>
              ) : null}
            </button>
            <button
              onClick={() => setMenuOpen((current) => !current)}
              className="rounded-full border border-line p-2.5 md:hidden"
              aria-label="Open menu"
            >
              {menuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {menuOpen ? (
          <div className="border-t border-line bg-white px-4 py-3 md:hidden">
            <div className="grid gap-2">
              {navItems.map((item) => (
                <button
                  key={item.view}
                  onClick={() => navigate(item.view)}
                  className="rounded-lg px-3 py-3 text-left text-sm font-semibold hover:bg-petal"
                >
                  {item.label}
                </button>
              ))}
              <button onClick={() => navigate("login")} className="rounded-lg px-3 py-3 text-left text-sm font-semibold hover:bg-petal">
                Login / Register
              </button>
            </div>
          </div>
        ) : null}
      </header>

      <main>
        {view === "home" ? (
          <HomeView
            onShop={() => navigate("products")}
            onCategory={setCategory}
            onProduct={openProduct}
            onAdd={addToCart}
          />
        ) : null}
        {view === "categories" ? <CategoriesView onCategory={setCategory} /> : null}
        {view === "products" ? (
          <ProductsView
            filters={filters}
            setFilters={setFilters}
            filteredProducts={filteredProducts}
            filteredSubcategories={filteredSubcategories}
            onProduct={openProduct}
            onAdd={addToCart}
          />
        ) : null}
        {view === "product-detail" ? (
          <ProductDetailView product={selectedProduct} onBack={() => navigate("products")} onAdd={addToCart} />
        ) : null}
        {view === "cart" ? (
          <CartView
            cart={cart}
            total={cartTotal}
            onQuantity={updateQuantity}
            onRemove={removeFromCart}
            onCheckout={() => navigate("checkout")}
            onShop={() => navigate("products")}
          />
        ) : null}
        {view === "checkout" ? (
          <CheckoutView
            customer={customer}
            setCustomer={setCustomer}
            cart={cart}
            total={cartTotal}
            checkoutMessage={checkoutMessage}
            onLocation={requestLocation}
            onSubmit={submitCheckout}
          />
        ) : null}
        {view === "login" || view === "register" ? (
          <AuthView
            mode={loginMode}
            setMode={setLoginMode}
            authMessage={authMessage}
            onSubmit={handleAuth}
            onRegister={() => navigate("register")}
            isRegister={view === "register"}
          />
        ) : null}
        {view === "profile" ? <ProfileView customer={customer} orders={orders} /> : null}
        {view === "admin" ? (
          <AdminDashboardView
            orders={orders}
            lowStockProducts={lowStockProducts}
            outOfStockProducts={outOfStockProducts}
            onProducts={() => navigate("admin-products")}
            onInventory={() => navigate("admin-inventory")}
            onCustomers={() => navigate("admin-customers")}
          />
        ) : null}
        {view === "admin-products" ? <AdminProductsView onInventory={() => navigate("admin-inventory")} /> : null}
        {view === "admin-inventory" ? (
          <AdminInventoryView lowStockProducts={lowStockProducts} outOfStockProducts={outOfStockProducts} />
        ) : null}
        {view === "admin-customers" ? <AdminCustomersView orders={orders} /> : null}
      </main>

      <Footer onProducts={() => navigate("products")} onAdmin={() => navigate("admin")} />
    </div>
  );
}

function Section({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 ${className}`}>{children}</section>;
}

function Button({
  children,
  onClick,
  type = "button",
  variant = "primary",
  disabled = false
}: {
  children: React.ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
  variant?: "primary" | "secondary" | "ghost";
  disabled?: boolean;
}) {
  const styles = {
    primary: "bg-ink text-white hover:bg-rose",
    secondary: "border border-ink bg-white text-ink hover:bg-ink hover:text-white",
    ghost: "bg-petal text-ink hover:bg-blush"
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${styles[variant]}`}
    >
      {children}
    </button>
  );
}

function HomeView({
  onShop,
  onCategory,
  onProduct,
  onAdd
}: {
  onShop: () => void;
  onCategory: (categoryId: string) => void;
  onProduct: (product: Product) => void;
  onAdd: (product: Product) => void;
}) {
  const popular = products.filter((product) => product.isPopular);

  return (
    <>
      <section className="relative overflow-hidden bg-ink text-white">
        <div className="absolute inset-0">
          <Image
            src="https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=1800&q=80"
            alt="Beauty products arranged on a clean counter"
            fill
            sizes="100vw"
            className="object-cover opacity-45"
            priority
          />
        </div>
        <div className="relative mx-auto grid min-h-[78vh] max-w-7xl content-end px-4 pb-10 pt-20 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="mb-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-black uppercase tracking-wide text-ink">
              <Sparkles size={15} /> No delivery charges in Raxaul
            </span>
            <h1 className="text-5xl font-black leading-none sm:text-6xl lg:text-7xl">JENIKA BEAUTY</h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-white/90 sm:text-lg">
              Grocery, beauty, skincare, hair care, makeup, and family essentials ordered through WhatsApp with a clear cart summary.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button onClick={onShop}>
                <ShoppingBag size={18} /> Shop Products
              </Button>
              <Button onClick={() => onCategory("beauty")} variant="secondary">
                <Heart size={18} /> Beauty Picks
              </Button>
            </div>
          </div>
        </div>
      </section>

      <Section>
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-rose">Shop by category</p>
            <h2 className="mt-2 text-3xl font-black">Everything customers ask for most</h2>
          </div>
          <button onClick={onShop} className="hidden items-center gap-2 text-sm font-black text-rose sm:inline-flex">
            View all <ChevronRight size={17} />
          </button>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => onCategory(category.id)}
              className="group overflow-hidden rounded-lg border border-line bg-white text-left shadow-soft"
            >
              <div className="relative aspect-[4/3]">
                <Image src={category.image} alt={category.name} fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover transition duration-500 group-hover:scale-105" />
              </div>
              <div className="p-5">
                <h3 className="text-xl font-black">{category.name}</h3>
                <p className="mt-2 text-sm leading-6 text-neutral-600">{category.description}</p>
              </div>
            </button>
          ))}
        </div>
      </Section>

      <Section className="pt-0">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-rose">Popular now</p>
            <h2 className="mt-2 text-3xl font-black">Fast-moving products</h2>
          </div>
        </div>
        <ProductGrid products={popular} onProduct={onProduct} onAdd={onAdd} />
      </Section>
    </>
  );
}

function CategoriesView({ onCategory }: { onCategory: (categoryId: string) => void }) {
  return (
    <Section>
      <PageTitle eyebrow="Categories" title="Browse grocery and beauty sections" />
      <div className="grid gap-5 md:grid-cols-3">
        {categories.map((category) => (
          <div key={category.id} className="rounded-lg border border-line bg-white p-5 shadow-soft">
            <div className="relative mb-5 aspect-[4/3] overflow-hidden rounded-lg">
              <Image src={category.image} alt={category.name} fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover" />
            </div>
            <h2 className="text-2xl font-black">{category.name}</h2>
            <p className="mt-2 text-sm leading-6 text-neutral-600">{category.description}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {category.subcategories.map((subcategory) => (
                <span key={subcategory.id} className="rounded-full bg-petal px-3 py-1.5 text-xs font-bold">
                  {subcategory.name}
                </span>
              ))}
            </div>
            <div className="mt-5">
              <Button onClick={() => onCategory(category.id)}>Open Category</Button>
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}

function ProductsView({
  filters,
  setFilters,
  filteredProducts,
  filteredSubcategories,
  onProduct,
  onAdd
}: {
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  filteredProducts: Product[];
  filteredSubcategories: typeof subcategories;
  onProduct: (product: Product) => void;
  onAdd: (product: Product) => void;
}) {
  return (
    <Section>
      <PageTitle eyebrow="Products" title="Search and order through WhatsApp" />
      <div className="mb-7 grid gap-3 rounded-lg border border-line bg-petal p-3 md:grid-cols-[1fr_220px_220px]">
        <label className="relative block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" size={18} />
          <input
            value={filters.query}
            onChange={(event) => setFilters((current) => ({ ...current, query: event.target.value }))}
            placeholder="Search soap, shampoo, rice..."
            className="focus-ring h-12 w-full rounded-lg border border-line bg-white pl-10 pr-3 text-sm"
          />
        </label>
        <select
          value={filters.categoryId}
          onChange={(event) => setFilters((current) => ({ ...current, categoryId: event.target.value, subcategoryId: "all" }))}
          className="focus-ring h-12 rounded-lg border border-line bg-white px-3 text-sm font-semibold"
        >
          <option value="all">All categories</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
        <select
          value={filters.subcategoryId}
          onChange={(event) => setFilters((current) => ({ ...current, subcategoryId: event.target.value }))}
          className="focus-ring h-12 rounded-lg border border-line bg-white px-3 text-sm font-semibold"
        >
          <option value="all">All subcategories</option>
          {filteredSubcategories.map((subcategory) => (
            <option key={subcategory.id} value={subcategory.id}>
              {subcategory.name}
            </option>
          ))}
        </select>
      </div>
      <ProductGrid products={filteredProducts} onProduct={onProduct} onAdd={onAdd} />
    </Section>
  );
}

function ProductGrid({
  products: entries,
  onProduct,
  onAdd
}: {
  products: Product[];
  onProduct: (product: Product) => void;
  onAdd: (product: Product) => void;
}) {
  if (!entries.length) {
    return (
      <div className="rounded-lg border border-line bg-petal p-8 text-center">
        <p className="font-bold">No products found.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {entries.map((product) => (
        <article key={product.id} className="overflow-hidden rounded-lg border border-line bg-white shadow-soft">
          <button onClick={() => onProduct(product)} className="relative block aspect-square w-full overflow-hidden bg-petal">
            <Image src={product.images[0]} alt={product.name} fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="object-cover transition duration-500 hover:scale-105" />
            {product.discount ? (
              <span className="absolute left-3 top-3 rounded-full bg-ink px-3 py-1 text-xs font-black text-white">
                {product.discount}% off
              </span>
            ) : null}
            {product.stock === 0 ? (
              <span className="absolute inset-x-3 bottom-3 rounded-full bg-white px-3 py-2 text-center text-xs font-black text-rose">
                Out of stock
              </span>
            ) : null}
          </button>
          <div className="p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-rose">{getSubcategoryName(product.subcategoryId)}</p>
            <button onClick={() => onProduct(product)} className="mt-1 min-h-12 text-left text-base font-black leading-6 hover:text-rose">
              {product.name}
            </button>
            <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-neutral-600">{product.description}</p>
            <div className="mt-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-lg font-black">{currency(discountedPrice(product))}</p>
                {product.discount ? <p className="text-xs text-neutral-500 line-through">{currency(product.price)}</p> : null}
              </div>
              <button
                onClick={() => onAdd(product)}
                disabled={product.stock === 0}
                className="grid h-11 w-11 place-items-center rounded-full bg-rose text-white transition hover:bg-ink disabled:bg-neutral-300"
                aria-label={`Add ${product.name} to cart`}
                title="Add to cart"
              >
                <Plus size={19} />
              </button>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

function ProductDetailView({
  product,
  onBack,
  onAdd
}: {
  product: Product;
  onBack: () => void;
  onAdd: (product: Product, quantity?: number) => void;
}) {
  const [imageIndex, setImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);

  return (
    <Section>
      <button onClick={onBack} className="mb-5 inline-flex items-center gap-2 text-sm font-black text-rose">
        <ChevronLeft size={17} /> Back to products
      </button>
      <div className="grid gap-8 lg:grid-cols-2">
        <div>
          <div className="relative aspect-square overflow-hidden rounded-lg bg-petal">
            <Image src={product.images[imageIndex]} alt={product.name} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" priority />
          </div>
          <div className="mt-3 grid grid-cols-4 gap-3">
            {product.images.map((image, index) => (
              <button
                key={image}
                onClick={() => setImageIndex(index)}
                className={`relative aspect-square overflow-hidden rounded-lg border ${index === imageIndex ? "border-ink" : "border-line"}`}
              >
                <Image src={image} alt={`${product.name} ${index + 1}`} fill sizes="120px" className="object-cover" />
              </button>
            ))}
          </div>
        </div>
        <div className="lg:pt-8">
          <p className="text-sm font-bold uppercase tracking-wide text-rose">{getCategoryName(product.categoryId)} / {getSubcategoryName(product.subcategoryId)}</p>
          <h1 className="mt-3 text-4xl font-black leading-tight">{product.name}</h1>
          <p className="mt-4 text-base leading-7 text-neutral-700">{product.description}</p>
          <div className="mt-6 flex items-end gap-3">
            <p className="text-4xl font-black">{currency(discountedPrice(product))}</p>
            {product.discount ? <p className="pb-1 text-base text-neutral-500 line-through">{currency(product.price)}</p> : null}
          </div>
          <p className={`mt-4 inline-flex rounded-full px-3 py-1.5 text-sm font-bold ${product.stock > 0 ? "bg-petal text-ink" : "bg-neutral-100 text-neutral-500"}`}>
            {product.stock > 0 ? `${product.stock} in stock` : "Currently unavailable"}
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <div className="inline-flex h-12 items-center rounded-full border border-line bg-white">
              <button onClick={() => setQuantity((current) => Math.max(1, current - 1))} className="grid h-12 w-12 place-items-center" aria-label="Decrease quantity">
                <Minus size={16} />
              </button>
              <span className="grid h-12 min-w-12 place-items-center font-black">{quantity}</span>
              <button onClick={() => setQuantity((current) => Math.min(product.stock || 1, current + 1))} className="grid h-12 w-12 place-items-center" aria-label="Increase quantity">
                <Plus size={16} />
              </button>
            </div>
            <Button onClick={() => onAdd(product, quantity)} disabled={product.stock === 0}>
              <ShoppingBag size={18} /> Add to Cart
            </Button>
          </div>
          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {["No delivery charges", "WhatsApp confirmation", "Owner confirms payment"].map((item) => (
              <div key={item} className="rounded-lg border border-line bg-petal p-4 text-sm font-bold">
                <Check className="mb-2 text-rose" size={18} /> {item}
              </div>
            ))}
          </div>
        </div>
      </div>
    </Section>
  );
}

function CartView({
  cart,
  total,
  onQuantity,
  onRemove,
  onCheckout,
  onShop
}: {
  cart: CartItem[];
  total: number;
  onQuantity: (productId: string, quantity: number) => void;
  onRemove: (productId: string) => void;
  onCheckout: () => void;
  onShop: () => void;
}) {
  const entries = cart
    .map((item) => ({ ...item, product: products.find((product) => product.id === item.productId) }))
    .filter((item): item is CartItem & { product: Product } => Boolean(item.product));

  return (
    <Section>
      <PageTitle eyebrow="Cart" title="Review your WhatsApp order" />
      {entries.length ? (
        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="grid gap-3">
            {entries.map((item) => (
              <div key={item.productId} className="grid grid-cols-[92px_1fr] gap-4 rounded-lg border border-line bg-white p-3 shadow-soft sm:grid-cols-[112px_1fr_auto]">
                <div className="relative aspect-square overflow-hidden rounded-lg bg-petal">
                  <Image src={item.product.images[0]} alt={item.product.name} fill sizes="120px" className="object-cover" />
                </div>
                <div>
                  <h3 className="font-black">{item.product.name}</h3>
                  <p className="mt-1 text-sm text-neutral-600">{currency(discountedPrice(item.product))} each</p>
                  <div className="mt-4 inline-flex h-10 items-center rounded-full border border-line">
                    <button onClick={() => onQuantity(item.productId, item.quantity - 1)} className="grid h-10 w-10 place-items-center" aria-label="Decrease quantity">
                      <Minus size={15} />
                    </button>
                    <span className="grid h-10 min-w-10 place-items-center text-sm font-black">{item.quantity}</span>
                    <button onClick={() => onQuantity(item.productId, item.quantity + 1)} className="grid h-10 w-10 place-items-center" aria-label="Increase quantity">
                      <Plus size={15} />
                    </button>
                  </div>
                </div>
                <div className="col-span-2 flex items-center justify-between border-t border-line pt-3 sm:col-span-1 sm:block sm:border-0 sm:pt-0 sm:text-right">
                  <p className="text-lg font-black">{currency(discountedPrice(item.product) * item.quantity)}</p>
                  <button onClick={() => onRemove(item.productId)} className="mt-0 inline-grid h-10 w-10 place-items-center rounded-full bg-petal text-rose sm:mt-4" aria-label="Remove item">
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>
            ))}
          </div>
          <aside className="h-fit rounded-lg border border-line bg-petal p-5">
            <h2 className="text-xl font-black">Order Summary</h2>
            <div className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between">
                <span>Items</span>
                <span className="font-bold">{entries.reduce((sum, item) => sum + item.quantity, 0)}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery</span>
                <span className="font-bold">Free</span>
              </div>
              <div className="flex justify-between border-t border-line pt-3 text-lg font-black">
                <span>Total</span>
                <span>{currency(total)}</span>
              </div>
            </div>
            <div className="mt-5 grid gap-3">
              <Button onClick={onCheckout}>
                <ShoppingBag size={18} /> Checkout
              </Button>
              <Button onClick={onShop} variant="secondary">Continue Shopping</Button>
            </div>
          </aside>
        </div>
      ) : (
        <div className="rounded-lg border border-line bg-petal p-8 text-center">
          <ShoppingBag className="mx-auto text-rose" size={38} />
          <h2 className="mt-4 text-2xl font-black">Your cart is empty</h2>
          <p className="mt-2 text-neutral-600">Add products and your cart will be saved on this device.</p>
          <div className="mt-5">
            <Button onClick={onShop}>Start Shopping</Button>
          </div>
        </div>
      )}
    </Section>
  );
}

function CheckoutView({
  customer,
  setCustomer,
  cart,
  total,
  checkoutMessage,
  onLocation,
  onSubmit
}: {
  customer: CheckoutCustomer;
  setCustomer: React.Dispatch<React.SetStateAction<CheckoutCustomer>>;
  cart: CartItem[];
  total: number;
  checkoutMessage: string;
  onLocation: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  const entries = cart
    .map((item) => ({ ...item, product: products.find((product) => product.id === item.productId) }))
    .filter((item): item is CartItem & { product: Product } => Boolean(item.product));

  return (
    <Section>
      <PageTitle eyebrow="Checkout" title="Send your order on WhatsApp" />
      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <form onSubmit={onSubmit} className="rounded-lg border border-line bg-white p-5 shadow-soft">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full Name" required value={customer.fullName} onChange={(value) => setCustomer((current) => ({ ...current, fullName: value }))} />
            <Field label="Mobile Number" required value={customer.mobile} onChange={(value) => setCustomer((current) => ({ ...current, mobile: value }))} inputMode="tel" />
            <Field label="Delivery Address" required value={customer.address} onChange={(value) => setCustomer((current) => ({ ...current, address: value }))} className="sm:col-span-2" multiline />
            <Field label="Landmark" value={customer.landmark} onChange={(value) => setCustomer((current) => ({ ...current, landmark: value }))} />
            <Field label="Pincode" required value={customer.pincode} onChange={(value) => setCustomer((current) => ({ ...current, pincode: value }))} inputMode="numeric" />
          </div>
          <div className="mt-5 rounded-lg border border-line bg-petal p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-black">Google Maps Location</h2>
                <p className="mt-1 text-sm text-neutral-600">{customer.mapsLocation || "Optional location sharing for easier delivery."}</p>
              </div>
              <Button onClick={onLocation} variant="secondary">
                <LocateFixed size={17} /> Share Location
              </Button>
            </div>
          </div>
          {checkoutMessage ? <p className="mt-4 rounded-lg bg-ink px-4 py-3 text-sm font-bold text-white">{checkoutMessage}</p> : null}
          <div className="mt-6">
            <Button type="submit" disabled={!entries.length}>
              <ShoppingBag size={18} /> Open WhatsApp Order
            </Button>
          </div>
        </form>
        <aside className="h-fit rounded-lg border border-line bg-petal p-5">
          <h2 className="text-xl font-black">WhatsApp Summary</h2>
          <div className="mt-4 grid gap-3">
            {entries.map((item) => (
              <div key={item.productId} className="flex justify-between gap-3 text-sm">
                <span>{item.product.name} x {item.quantity}</span>
                <span className="font-bold">{currency(discountedPrice(item.product) * item.quantity)}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 flex justify-between border-t border-line pt-4 text-lg font-black">
            <span>Total</span>
            <span>{currency(total)}</span>
          </div>
          <p className="mt-4 text-sm leading-6 text-neutral-600">
            Payment method is confirmed by the owner on WhatsApp: COD, online payment, advance payment, or payment later.
          </p>
        </aside>
      </div>
    </Section>
  );
}

function AuthView({
  mode,
  setMode,
  authMessage,
  onSubmit,
  onRegister,
  isRegister
}: {
  mode: "otp" | "email";
  setMode: (mode: "otp" | "email") => void;
  authMessage: string;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onRegister: () => void;
  isRegister: boolean;
}) {
  const [authForm, setAuthForm] = useState({
    fullName: "",
    mobile: "",
    email: "",
    password: ""
  });

  return (
    <Section>
      <div className="mx-auto max-w-xl rounded-lg border border-line bg-white p-6 shadow-soft">
        <PageTitle eyebrow={isRegister ? "Register" : "Login"} title={isRegister ? "Create customer profile" : "Continue to JENIKA BEAUTY"} compact />
        <div className="mb-5 grid grid-cols-2 rounded-full bg-petal p-1">
          <button onClick={() => setMode("otp")} className={`rounded-full py-2 text-sm font-black ${mode === "otp" ? "bg-white shadow" : ""}`}>
            Phone OTP
          </button>
          <button onClick={() => setMode("email")} className={`rounded-full py-2 text-sm font-black ${mode === "email" ? "bg-white shadow" : ""}`}>
            Email
          </button>
        </div>
        <form onSubmit={onSubmit} className="grid gap-4">
          {isRegister ? (
            <Field
              label="Full Name"
              required
              value={authForm.fullName}
              onChange={(value) => setAuthForm((current) => ({ ...current, fullName: value }))}
            />
          ) : null}
          {mode === "otp" ? (
            <Field
              label="Mobile Number"
              required
              value={authForm.mobile}
              onChange={(value) => setAuthForm((current) => ({ ...current, mobile: value }))}
              inputMode="tel"
            />
          ) : (
            <>
              <Field
                label="Email Address"
                required
                value={authForm.email}
                onChange={(value) => setAuthForm((current) => ({ ...current, email: value }))}
                inputMode="email"
              />
              <Field
                label="Password"
                required
                value={authForm.password}
                onChange={(value) => setAuthForm((current) => ({ ...current, password: value }))}
                type="password"
              />
            </>
          )}
          <Button type="submit">{mode === "otp" ? "Request OTP" : isRegister ? "Create Account" : "Login"}</Button>
        </form>
        {authMessage ? <p className="mt-4 rounded-lg bg-petal px-4 py-3 text-sm font-bold">{authMessage}</p> : null}
        {!isRegister ? (
          <button onClick={onRegister} className="mt-5 text-sm font-black text-rose">
            New customer? Register
          </button>
        ) : null}
        <p className="mt-4 text-sm text-neutral-600">Guest browsing is always available. Login is only needed for saved customer profiles and order history.</p>
      </div>
    </Section>
  );
}

function ProfileView({ customer, orders }: { customer: CheckoutCustomer; orders: SavedOrder[] }) {
  return (
    <Section>
      <PageTitle eyebrow="Profile" title="Customer details and order history" />
      <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
        <div className="rounded-lg border border-line bg-petal p-5">
          <UserRound className="text-rose" size={32} />
          <h2 className="mt-4 text-xl font-black">{customer.fullName || "Guest Customer"}</h2>
          <p className="mt-2 text-sm text-neutral-600">{customer.mobile || "No mobile saved yet"}</p>
          <p className="mt-4 text-sm leading-6 text-neutral-700">{customer.address || "Checkout details will appear here after the customer fills them."}</p>
        </div>
        <div className="rounded-lg border border-line bg-white p-5 shadow-soft">
          <h2 className="text-xl font-black">Order History</h2>
          <div className="mt-4 grid gap-3">
            {orders.length ? (
              orders.map((order) => (
                <div key={order.id} className="rounded-lg border border-line p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-black">{order.id}</h3>
                    <span className="rounded-full bg-petal px-3 py-1 text-xs font-bold">{order.status}</span>
                  </div>
                  <p className="mt-2 text-sm text-neutral-600">{new Date(order.createdAt).toLocaleString("en-IN")}</p>
                  <p className="mt-2 font-black">{currency(order.total)}</p>
                </div>
              ))
            ) : (
              <p className="rounded-lg bg-petal p-4 text-sm text-neutral-600">No WhatsApp orders drafted on this device yet.</p>
            )}
          </div>
        </div>
      </div>
    </Section>
  );
}

function AdminDashboardView({
  orders,
  lowStockProducts,
  outOfStockProducts,
  onProducts,
  onInventory,
  onCustomers
}: {
  orders: SavedOrder[];
  lowStockProducts: Product[];
  outOfStockProducts: Product[];
  onProducts: () => void;
  onInventory: () => void;
  onCustomers: () => void;
}) {
  const popular = products.filter((product) => product.isPopular);
  const totalCustomers = new Set(orders.map((order) => order.customer.mobile).filter(Boolean)).size;

  return (
    <Section>
      <PageTitle eyebrow="Admin Dashboard" title="Store management overview" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={<ShoppingBag size={22} />} label="Total Orders" value={orders.length.toString()} />
        <StatCard icon={<Boxes size={22} />} label="Total Products" value={products.length.toString()} />
        <StatCard icon={<UserRound size={22} />} label="Customers" value={totalCustomers.toString()} />
        <StatCard icon={<PackagePlus size={22} />} label="Inventory Alerts" value={(lowStockProducts.length + outOfStockProducts.length).toString()} />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-lg border border-line bg-white p-5 shadow-soft">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-black">Inventory Summary</h2>
            <Button onClick={onInventory} variant="ghost">Manage</Button>
          </div>
          <div className="mt-4 grid gap-3">
            {[...lowStockProducts, ...outOfStockProducts].slice(0, 6).map((product) => (
              <div key={product.id} className="flex items-center justify-between rounded-lg bg-petal p-3 text-sm">
                <span className="font-bold">{product.name}</span>
                <span className="font-black text-rose">{product.stock} left</span>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-lg border border-line bg-white p-5 shadow-soft">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-black">Website Analytics</h2>
            <LayoutDashboard className="text-rose" size={24} />
          </div>
          <div className="mt-4 grid gap-3">
            {["Mobile traffic ready", "SEO metadata configured", "Structured data added", "WhatsApp conversion tracked locally"].map((item) => (
              <div key={item} className="flex items-center gap-3 rounded-lg bg-petal p-3 text-sm font-bold">
                <Check size={17} className="text-rose" /> {item}
              </div>
            ))}
          </div>
          <div className="mt-5">
            <div className="flex flex-wrap gap-3">
              <Button onClick={onProducts} variant="secondary">Products</Button>
              <Button onClick={onCustomers} variant="ghost">Customers</Button>
            </div>
          </div>
        </div>
      </div>
      <div className="mt-6 rounded-lg border border-line bg-white p-5 shadow-soft">
        <h2 className="text-xl font-black">Popular Products</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {popular.map((product) => (
            <div key={product.id} className="rounded-lg bg-petal p-4">
              <p className="font-black">{product.name}</p>
              <p className="mt-1 text-sm text-neutral-600">{getSubcategoryName(product.subcategoryId)}</p>
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}

function AdminProductsView({ onInventory }: { onInventory: () => void }) {
  return (
    <Section>
      <PageTitle eyebrow="Admin" title="Product, category, and subcategory management" />
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="rounded-lg border border-line bg-white p-5 shadow-soft">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-black">Products</h2>
            <Button variant="ghost">
              <Plus size={17} /> Add Product
            </Button>
          </div>
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-line text-xs uppercase tracking-wide text-neutral-500">
                  <th className="py-3 pr-3">Product</th>
                  <th className="py-3 pr-3">Category</th>
                  <th className="py-3 pr-3">Price</th>
                  <th className="py-3 pr-3">Discount</th>
                  <th className="py-3 pr-3">Stock</th>
                  <th className="py-3 pr-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id} className="border-b border-line">
                    <td className="py-3 pr-3 font-bold">{product.name}</td>
                    <td className="py-3 pr-3">{getCategoryName(product.categoryId)}</td>
                    <td className="py-3 pr-3">{currency(product.price)}</td>
                    <td className="py-3 pr-3">{product.discount}%</td>
                    <td className="py-3 pr-3">{product.stock}</td>
                    <td className="py-3 pr-3">
                      <div className="flex gap-2">
                        <button className="rounded-full bg-petal px-3 py-1.5 font-bold text-rose">Edit</button>
                        <button className="rounded-full bg-neutral-100 px-3 py-1.5 font-bold">Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <aside className="grid h-fit gap-4">
          <ProductEditorPanel />
          <ManagementPanel title="Category Management" items={categories.map((category) => category.name)} />
          <ManagementPanel title="Subcategory Management" items={subcategories.slice(0, 8).map((subcategory) => subcategory.name)} />
          <Button onClick={onInventory} variant="secondary">Open Inventory</Button>
        </aside>
      </div>
    </Section>
  );
}

function AdminCustomersView({ orders }: { orders: SavedOrder[] }) {
  const customers = Array.from(
    orders
      .reduce((map, order) => {
        const key = order.customer.mobile || order.customer.fullName || order.id;
        const current = map.get(key);
        map.set(key, {
          name: order.customer.fullName || "Guest Customer",
          phone: order.customer.mobile || "Not provided",
          address: order.customer.address || "Not provided",
          orderCount: (current?.orderCount ?? 0) + 1,
          totalSpent: (current?.totalSpent ?? 0) + order.total,
          lastOrder: order.createdAt
        });
        return map;
      }, new Map<string, { name: string; phone: string; address: string; orderCount: number; totalSpent: number; lastOrder: string }>())
      .values()
  );

  return (
    <Section>
      <PageTitle eyebrow="Admin" title="Customer management" />
      <div className="rounded-lg border border-line bg-white p-5 shadow-soft">
        <h2 className="text-xl font-black">Customer List</h2>
        <div className="mt-5 grid gap-3">
          {customers.length ? (
            customers.map((customer) => (
              <div key={`${customer.phone}-${customer.name}`} className="grid gap-3 rounded-lg border border-line p-4 md:grid-cols-[1fr_auto]">
                <div>
                  <h3 className="font-black">{customer.name}</h3>
                  <p className="mt-1 text-sm text-neutral-600">{customer.phone}</p>
                  <p className="mt-2 text-sm leading-6 text-neutral-700">{customer.address}</p>
                </div>
                <div className="grid gap-2 text-sm md:text-right">
                  <span className="font-bold">{customer.orderCount} orders</span>
                  <span className="font-black text-rose">{currency(customer.totalSpent)}</span>
                  <span className="text-neutral-500">{new Date(customer.lastOrder).toLocaleDateString("en-IN")}</span>
                </div>
              </div>
            ))
          ) : (
            <p className="rounded-lg bg-petal p-4 text-sm text-neutral-600">Customer details appear here after WhatsApp checkout drafts are created.</p>
          )}
        </div>
      </div>
    </Section>
  );
}

function AdminInventoryView({
  lowStockProducts,
  outOfStockProducts
}: {
  lowStockProducts: Product[];
  outOfStockProducts: Product[];
}) {
  return (
    <Section>
      <PageTitle eyebrow="Admin" title="Inventory management" />
      <div className="grid gap-6 lg:grid-cols-2">
        <AlertList title="Low Stock Alerts" products={lowStockProducts} empty="No low stock products." />
        <AlertList title="Out of Stock Alerts" products={outOfStockProducts} empty="No out of stock products." />
      </div>
      <div className="mt-6 rounded-lg border border-line bg-white p-5 shadow-soft">
        <h2 className="text-xl font-black">Full Inventory</h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <div key={product.id} className="rounded-lg border border-line p-4">
              <p className="font-black">{product.name}</p>
              <p className="mt-1 text-sm text-neutral-600">{getSubcategoryName(product.subcategoryId)}</p>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-petal">
                <div className="h-full bg-rose" style={{ width: `${Math.min(100, (product.stock / 35) * 100)}%` }} />
              </div>
              <p className="mt-2 text-sm font-bold">{product.stock} in stock</p>
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}

function Field({
  label,
  value,
  onChange,
  required = false,
  className = "",
  multiline = false,
  type = "text",
  inputMode
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  className?: string;
  multiline?: boolean;
  type?: string;
  inputMode?: React.InputHTMLAttributes<HTMLInputElement>["inputMode"];
}) {
  return (
    <label className={`grid gap-2 ${className}`}>
      <span className="text-sm font-black">{label}{required ? " *" : ""}</span>
      {multiline ? (
        <textarea
          required={required}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          rows={4}
          className="focus-ring rounded-lg border border-line bg-white px-3 py-3 text-sm"
        />
      ) : (
        <input
          required={required}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          type={type}
          inputMode={inputMode}
          className="focus-ring h-12 rounded-lg border border-line bg-white px-3 text-sm"
        />
      )}
    </label>
  );
}

function PageTitle({ eyebrow, title, compact = false }: { eyebrow: string; title: string; compact?: boolean }) {
  return (
    <div className={compact ? "mb-5" : "mb-8"}>
      <p className="text-sm font-bold uppercase tracking-wide text-rose">{eyebrow}</p>
      <h1 className="mt-2 text-3xl font-black leading-tight sm:text-4xl">{title}</h1>
    </div>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-lg border border-line bg-white p-5 shadow-soft">
      <div className="mb-5 grid h-11 w-11 place-items-center rounded-full bg-petal text-rose">{icon}</div>
      <p className="text-sm font-bold text-neutral-500">{label}</p>
      <p className="mt-1 text-3xl font-black">{value}</p>
    </div>
  );
}

function ManagementPanel({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="rounded-lg border border-line bg-petal p-5">
      <div className="flex items-center justify-between">
        <h2 className="font-black">{title}</h2>
        <button className="grid h-9 w-9 place-items-center rounded-full bg-white text-rose" aria-label={`Add ${title}`}>
          <Plus size={17} />
        </button>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {items.map((item) => (
          <span key={item} className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-bold">
            {item}
            <button className="text-rose" aria-label={`Edit ${item}`}>Edit</button>
            <button className="text-neutral-500" aria-label={`Delete ${item}`}>Delete</button>
          </span>
        ))}
      </div>
    </div>
  );
}

function ProductEditorPanel() {
  return (
    <div className="rounded-lg border border-line bg-petal p-5">
      <h2 className="font-black">Add Product</h2>
      <div className="mt-4 grid gap-3">
        {["Name", "Price", "Discount", "Stock"].map((label) => (
          <input key={label} placeholder={label} className="focus-ring h-11 rounded-lg border border-line bg-white px-3 text-sm" />
        ))}
        <textarea placeholder="Description" rows={3} className="focus-ring rounded-lg border border-line bg-white px-3 py-3 text-sm" />
        <input type="file" multiple accept="image/*" className="text-sm" />
        <Button variant="secondary">
          <PackagePlus size={17} /> Save Product
        </Button>
      </div>
    </div>
  );
}

function AlertList({ title, products, empty }: { title: string; products: Product[]; empty: string }) {
  return (
    <div className="rounded-lg border border-line bg-white p-5 shadow-soft">
      <h2 className="text-xl font-black">{title}</h2>
      <div className="mt-4 grid gap-3">
        {products.length ? (
          products.map((product) => (
            <div key={product.id} className="flex items-center justify-between rounded-lg bg-petal p-3">
              <div>
                <p className="font-bold">{product.name}</p>
                <p className="text-sm text-neutral-600">{getCategoryName(product.categoryId)}</p>
              </div>
              <span className="rounded-full bg-white px-3 py-1 text-sm font-black text-rose">{product.stock}</span>
            </div>
          ))
        ) : (
          <p className="rounded-lg bg-petal p-4 text-sm text-neutral-600">{empty}</p>
        )}
      </div>
    </div>
  );
}

function Footer({ onProducts, onAdmin }: { onProducts: () => void; onAdmin: () => void }) {
  return (
    <footer className="border-t border-line bg-ink text-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1fr_auto] lg:px-8">
        <div>
          <h2 className="text-2xl font-black">JENIKA BEAUTY</h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-white/70">
            Grocery and cosmetics ordering for Raxaul. Customers build a cart, share delivery details, and confirm everything on WhatsApp.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button onClick={onProducts}>Shop</Button>
          <Button onClick={onAdmin} variant="secondary">Admin</Button>
        </div>
      </div>
    </footer>
  );
}
