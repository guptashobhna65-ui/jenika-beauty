# JENIKA BEAUTY

Premium WhatsApp ordering commerce website for grocery and cosmetics customers in Raxaul.

## What is included

- Mobile-first Next.js storefront with search, categories, product details, cart, checkout, login, profile, and admin pages.
- WhatsApp checkout that builds a complete order message with customer details, delivery address, landmark, pincode, optional Google Maps location, cart items, and total.
- Express API scaffold for products, categories, orders, customers, auth, analytics, Cloudinary uploads, and JWT protection.
- PostgreSQL schema and seed data for production persistence.
- SEO metadata, structured data, sitemap, and robots support.

## Quick start

1. Install dependencies:

   ```bash
   npm install
   npm --prefix frontend install
   npm --prefix backend install
   ```

2. Copy environment files:

   ```bash
   Copy-Item frontend/.env.example frontend/.env.local
   Copy-Item backend/.env.example backend/.env
   ```

3. Update the WhatsApp owner number in `frontend/.env.local`:

   ```env
   NEXT_PUBLIC_WHATSAPP_PHONE=91XXXXXXXXXX
   ```

4. Start PostgreSQL and run:

   ```bash
   psql "$env:DATABASE_URL" -f database/schema.sql
   psql "$env:DATABASE_URL" -f database/seed.sql
   ```

5. Run the app:

   ```bash
   npm run dev
   ```

Frontend: `http://localhost:3000`

Backend: `http://localhost:4000/api/health`

## Notes for production

- Replace the demo WhatsApp number before launch.
- Configure Cloudinary for real product uploads.
- Configure Google Maps API if you want address autocomplete or embedded maps. The storefront already supports customer-shared browser location without an API key.
- Replace the demo OTP sender with your SMS provider.
- Add a real admin authentication policy before exposing the admin area publicly.
