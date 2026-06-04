insert into categories (id, name, description, image_url) values
('11111111-1111-1111-1111-111111111111', 'Beauty', 'Skincare, makeup, fragrance, and personal care essentials.', 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=1200&q=80'),
('22222222-2222-2222-2222-222222222222', 'Grocery', 'Daily grocery, pantry staples, snacks, and home needs.', 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=80'),
('33333333-3333-3333-3333-333333333333', 'Family Care', 'Baby care, hygiene, wellness, and family products.', 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=1200&q=80')
on conflict (id) do update set
name = excluded.name,
description = excluded.description,
image_url = excluded.image_url,
updated_at = now();

insert into subcategories (id, category_id, name) values
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', '11111111-1111-1111-1111-111111111111', 'Skin Care'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2', '11111111-1111-1111-1111-111111111111', 'Hair Care'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3', '11111111-1111-1111-1111-111111111111', 'Makeup'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa4', '11111111-1111-1111-1111-111111111111', 'Fragrance'),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1', '22222222-2222-2222-2222-222222222222', 'Daily Needs'),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb2', '22222222-2222-2222-2222-222222222222', 'Pantry'),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb3', '22222222-2222-2222-2222-222222222222', 'Snacks'),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb4', '22222222-2222-2222-2222-222222222222', 'Home Care'),
('cccccccc-cccc-cccc-cccc-ccccccccccc1', '33333333-3333-3333-3333-333333333333', 'Baby Care'),
('cccccccc-cccc-cccc-cccc-ccccccccccc2', '33333333-3333-3333-3333-333333333333', 'Wellness'),
('cccccccc-cccc-cccc-cccc-ccccccccccc3', '33333333-3333-3333-3333-333333333333', 'Hygiene')
on conflict (id) do update set
name = excluded.name,
category_id = excluded.category_id,
updated_at = now();

insert into products (id, category_id, subcategory_id, name, slug, description, price, discount, images, stock, is_popular) values
('90000000-0000-4000-8000-000000000001', '11111111-1111-1111-1111-111111111111', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', 'Dove Cream Beauty Bathing Bar', 'dove-cream-beauty-bathing-bar', 'Moisturising beauty bar for soft, smooth skin. Suitable for daily use.', 50, 0, array['https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?auto=format&fit=crop&w=900&q=80'], 28, true),
('90000000-0000-4000-8000-000000000002', '11111111-1111-1111-1111-111111111111', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2', 'L''Oreal Smooth Shampoo', 'loreal-smooth-shampoo', 'Smoothing shampoo for manageable hair with a polished finish.', 249, 10, array['https://images.unsplash.com/photo-1522338242992-e1a54906a8da?auto=format&fit=crop&w=900&q=80'], 14, true),
('90000000-0000-4000-8000-000000000003', '11111111-1111-1111-1111-111111111111', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3', 'Lakme Rose Lipstick', 'lakme-rose-lipstick', 'Soft rose tone lipstick with a creamy finish for everyday wear.', 299, 15, array['https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=900&q=80'], 9, true),
('90000000-0000-4000-8000-000000000004', '11111111-1111-1111-1111-111111111111', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', 'Pond''s Bright Beauty Face Cream', 'ponds-bright-beauty-face-cream', 'Lightweight face cream for a fresh and even-looking glow.', 165, 5, array['https://images.unsplash.com/photo-1571781926291-c477ebfd024b?auto=format&fit=crop&w=900&q=80'], 7, false),
('90000000-0000-4000-8000-000000000005', '22222222-2222-2222-2222-222222222222', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb2', 'Premium Basmati Rice', 'basmati-rice-premium', 'Long grain basmati rice for daily meals, biryani, and festive cooking.', 640, 8, array['https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=900&q=80'], 22, true),
('90000000-0000-4000-8000-000000000006', '22222222-2222-2222-2222-222222222222', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1', 'Aashirvaad Atta', 'aashirvaad-atta', 'Whole wheat flour for soft rotis and everyday family cooking.', 315, 3, array['https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=900&q=80'], 31, false),
('90000000-0000-4000-8000-000000000007', '22222222-2222-2222-2222-222222222222', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb4', 'Surf Excel Detergent', 'surf-excel-detergent', 'Powerful detergent powder for bright, clean daily laundry.', 210, 0, array['https://images.unsplash.com/photo-1626806819282-2c1dc01a5e0c?auto=format&fit=crop&w=900&q=80'], 4, false),
('90000000-0000-4000-8000-000000000008', '22222222-2222-2222-2222-222222222222', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb3', 'Parle-G Family Pack', 'parle-g-family-pack', 'Classic glucose biscuits for tea time, school tiffins, and snacks.', 90, 0, array['https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=900&q=80'], 0, false),
('90000000-0000-4000-8000-000000000009', '33333333-3333-3333-3333-333333333333', 'cccccccc-cccc-cccc-cccc-ccccccccccc1', 'Johnson''s Baby Lotion', 'johnsons-baby-lotion', 'Gentle baby lotion for soft moisturised skin.', 220, 6, array['https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=900&q=80'], 11, false),
('90000000-0000-4000-8000-000000000010', '33333333-3333-3333-3333-333333333333', 'cccccccc-cccc-cccc-cccc-ccccccccccc3', 'Stayfree Secure Pads', 'stayfree-secure-pads', 'Comfortable sanitary pads for dependable daily protection.', 135, 0, array['https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=900&q=80'], 16, false)
on conflict (id) do update set
name = excluded.name,
slug = excluded.slug,
description = excluded.description,
price = excluded.price,
discount = excluded.discount,
images = excluded.images,
stock = excluded.stock,
category_id = excluded.category_id,
subcategory_id = excluded.subcategory_id,
is_popular = excluded.is_popular,
updated_at = now();
