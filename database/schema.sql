create extension if not exists "pgcrypto";

create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text not null default '',
  image_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists subcategories (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references categories(id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(category_id, name)
);

create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references categories(id),
  subcategory_id uuid not null references subcategories(id),
  name text not null,
  slug text not null unique,
  description text not null default '',
  price numeric(10, 2) not null check (price >= 0),
  discount numeric(5, 2) not null default 0 check (discount >= 0 and discount <= 100),
  images text[] not null default '{}',
  stock integer not null default 0 check (stock >= 0),
  is_popular boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_search_idx on products using gin (
  to_tsvector('english', coalesce(name, '') || ' ' || coalesce(description, ''))
);

create index if not exists products_category_idx on products(category_id);
create index if not exists products_subcategory_idx on products(subcategory_id);
create index if not exists products_stock_idx on products(stock);

create table if not exists customers (
  id uuid primary key default gen_random_uuid(),
  full_name text,
  phone text unique,
  email text unique,
  password_hash text,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  address text,
  landmark text,
  pincode text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references customers(id) on delete set null,
  customer_name text not null,
  phone text not null,
  address text not null,
  landmark text,
  pincode text not null,
  maps_location text,
  whatsapp_message text not null,
  total numeric(10, 2) not null check (total >= 0),
  status text not null default 'WhatsApp Drafted' check (status in ('WhatsApp Drafted', 'Confirmed', 'Delivered', 'Cancelled')),
  payment_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists orders_phone_idx on orders(phone);
create index if not exists orders_created_at_idx on orders(created_at desc);

create table if not exists order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  product_id uuid references products(id) on delete set null,
  product_name text not null,
  quantity integer not null check (quantity > 0),
  price numeric(10, 2) not null check (price >= 0),
  line_total numeric(10, 2) not null check (line_total >= 0),
  created_at timestamptz not null default now()
);

create table if not exists inventory_events (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  change integer not null,
  reason text not null,
  created_at timestamptz not null default now()
);
