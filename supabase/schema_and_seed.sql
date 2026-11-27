-- ====================================================================
-- BABY BLOOM E-COMMERCE: COMPLETE MIGRATION & SEED SCRIPT
-- Project: Baby Bloom (Little Moments Bloom)
-- Instructions: Run this entire script in Supabase Dashboard > SQL Editor > New query > Run.
-- ====================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. ADMIN USERS TABLE
CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('super_admin', 'admin', 'manager')),
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_admin_users_user_id ON public.admin_users(user_id);

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.admin_users
    WHERE user_id = auth.uid()
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- 3. CATEGORIES TABLE
CREATE TABLE IF NOT EXISTS public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  image_url TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

DROP TRIGGER IF EXISTS set_categories_updated_at ON public.categories;
CREATE TRIGGER set_categories_updated_at
  BEFORE UPDATE ON public.categories
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

CREATE INDEX IF NOT EXISTS idx_categories_slug ON public.categories(slug);
CREATE INDEX IF NOT EXISTS idx_categories_is_active ON public.categories(is_active);
CREATE INDEX IF NOT EXISTS idx_categories_display_order ON public.categories(display_order);

-- 4. PRODUCTS TABLE
CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  sku TEXT UNIQUE,
  description TEXT,
  price NUMERIC NOT NULL CHECK (price >= 0),
  discount_price NUMERIC CHECK (
    discount_price IS NULL OR (discount_price >= 0 AND discount_price < price)
  ),
  stock_quantity INTEGER NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
  low_stock_threshold INTEGER NOT NULL DEFAULT 5 CHECK (low_stock_threshold >= 0),
  category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  is_new_arrival BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

DROP TRIGGER IF EXISTS set_products_updated_at ON public.products;
CREATE TRIGGER set_products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

CREATE INDEX IF NOT EXISTS idx_products_slug ON public.products(slug);
CREATE INDEX IF NOT EXISTS idx_products_category_id ON public.products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_is_active ON public.products(is_active);
CREATE INDEX IF NOT EXISTS idx_products_is_featured ON public.products(is_featured);
CREATE INDEX IF NOT EXISTS idx_products_is_new_arrival ON public.products(is_new_arrival);
CREATE INDEX IF NOT EXISTS idx_products_price ON public.products(price);
CREATE INDEX IF NOT EXISTS idx_products_stock ON public.products(stock_quantity);

CREATE INDEX IF NOT EXISTS idx_products_search ON public.products
  USING gin (to_tsvector('english', coalesce(name, '') || ' ' || coalesce(description, '')));

-- 5. PRODUCT IMAGES TABLE
CREATE TABLE IF NOT EXISTS public.product_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID REFERENCES public.products(id) ON DELETE CASCADE NOT NULL,
  image_url TEXT NOT NULL,
  storage_path TEXT,
  alt_text TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_product_images_product_id ON public.product_images(product_id);
CREATE INDEX IF NOT EXISTS idx_product_images_display_order ON public.product_images(product_id, display_order);

-- 6. ROW LEVEL SECURITY (RLS) POLICIES
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can view admin_users list" ON public.admin_users;
CREATE POLICY "Admins can view admin_users list"
  ON public.admin_users FOR SELECT
  TO authenticated
  USING (user_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "Super admins can manage admin_users" ON public.admin_users;
CREATE POLICY "Super admins can manage admin_users"
  ON public.admin_users FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view active categories" ON public.categories;
CREATE POLICY "Public can view active categories"
  ON public.categories FOR SELECT
  TO anon, authenticated
  USING (is_active = true OR public.is_admin());

DROP POLICY IF EXISTS "Admins can insert categories" ON public.categories;
CREATE POLICY "Admins can insert categories"
  ON public.categories FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update categories" ON public.categories;
CREATE POLICY "Admins can update categories"
  ON public.categories FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete categories" ON public.categories;
CREATE POLICY "Admins can delete categories"
  ON public.categories FOR DELETE
  TO authenticated
  USING (public.is_admin());

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view active products" ON public.products;
CREATE POLICY "Public can view active products"
  ON public.products FOR SELECT
  TO anon, authenticated
  USING (is_active = true OR public.is_admin());

DROP POLICY IF EXISTS "Admins can insert products" ON public.products;
CREATE POLICY "Admins can insert products"
  ON public.products FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update products" ON public.products;
CREATE POLICY "Admins can update products"
  ON public.products FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete products" ON public.products;
CREATE POLICY "Admins can delete products"
  ON public.products FOR DELETE
  TO authenticated
  USING (public.is_admin());

ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view active product images" ON public.product_images;
CREATE POLICY "Public can view active product images"
  ON public.product_images FOR SELECT
  TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.products
      WHERE products.id = product_images.product_id
        AND (products.is_active = true OR public.is_admin())
    )
  );

DROP POLICY IF EXISTS "Admins can insert product images" ON public.product_images;
CREATE POLICY "Admins can insert product images"
  ON public.product_images FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update product images" ON public.product_images;
CREATE POLICY "Admins can update product images"
  ON public.product_images FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete product images" ON public.product_images;
CREATE POLICY "Admins can delete product images"
  ON public.product_images FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- 6B. TABLE PRIVILEGES (PostgreSQL table-level grants required for anon/authenticated roles)
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON public.categories TO anon, authenticated;
GRANT SELECT ON public.products TO anon, authenticated;
GRANT SELECT ON public.product_images TO anon, authenticated;
GRANT SELECT ON public.admin_users TO authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO postgres, service_role;

-- 7. STORAGE BUCKET CONFIGURATION
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'product-images',
  'product-images',
  true,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml', 'image/avif']
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml', 'image/avif'];

DROP POLICY IF EXISTS "Public can view product-images storage" ON storage.objects;
CREATE POLICY "Public can view product-images storage"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'product-images');

DROP POLICY IF EXISTS "Admins can upload to product-images storage" ON storage.objects;
CREATE POLICY "Admins can upload to product-images storage"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'product-images'
    AND public.is_admin()
  );

DROP POLICY IF EXISTS "Admins can update product-images storage" ON storage.objects;
CREATE POLICY "Admins can update product-images storage"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'product-images'
    AND public.is_admin()
  );

DROP POLICY IF EXISTS "Admins can delete from product-images storage" ON storage.objects;
CREATE POLICY "Admins can delete from product-images storage"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'product-images'
    AND public.is_admin()
  );

-- 8. INITIAL SEED DATA

-- Categories
INSERT INTO public.categories (id, name, slug, description, image_url, display_order, is_active)
VALUES
  (
    'c1111111-1111-1111-1111-111111111111',
    'Baby Toys',
    'baby-toys',
    'Montessori wooden rattles, soft plushies, and sensory development toys for curious tiny hands.',
    'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=700&q=80',
    1,
    true
  ),
  (
    'c2222222-2222-2222-2222-222222222222',
    'Kids Toys',
    'kids-toys',
    'Creative building blocks, activity puzzles, and imaginative play sets for growing toddlers.',
    'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=700&q=80',
    2,
    true
  ),
  (
    'c3333333-3333-3333-3333-333333333333',
    'Baby Clothing',
    'baby-clothing',
    'Ultra-soft GOTS certified 100% organic cotton rompers, sleepers, and breathable knitwear.',
    'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=700&q=80',
    3,
    true
  ),
  (
    'c4444444-4444-4444-4444-444444444444',
    'Baby Care',
    'baby-care',
    'Gentle tear-free bath soothers, calming botanical balms, and hypoallergenic skincare.',
    'https://images.unsplash.com/photo-1555252333-9f8e92e65df9?auto=format&fit=crop&w=700&q=80',
    4,
    true
  ),
  (
    'c5555555-5555-5555-5555-555555555555',
    'Feeding Accessories',
    'feeding-accessories',
    'Food-grade silicone bibs, ergonomic weaning cutlery, and anti-colic glass bottles.',
    'https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?auto=format&fit=crop&w=700&q=80',
    5,
    true
  ),
  (
    'c6666666-6666-6666-6666-666666666666',
    'Baby Essentials',
    'baby-essentials',
    'Bamboo muslin swaddle wraps, pacifier clips, hooded towels, and nursery basics.',
    'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=700&q=80',
    6,
    true
  )
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  slug = EXCLUDED.slug,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order,
  is_active = EXCLUDED.is_active;

-- Products
INSERT INTO public.products (
  id,
  name,
  slug,
  sku,
  description,
  price,
  discount_price,
  stock_quantity,
  low_stock_threshold,
  category_id,
  is_active,
  is_featured,
  is_new_arrival
) VALUES
  (
    'd1111111-1111-1111-1111-111111111111',
    'Organic Bamboo Muslin Swaddle Duo',
    'organic-bamboo-muslin-swaddle-duo',
    'BB-ESS-001',
    'Feather-light, naturally breathable bamboo muslin wraps that grow softer with every gentle wash. Crafted from 70% sustainable bamboo viscose and 30% organic cotton for optimal Sri Lankan climate comfort.',
    5900,
    4850,
    35,
    5,
    'c6666666-6666-6666-6666-666666666666',
    true,
    true,
    false
  ),
  (
    'd2222222-2222-2222-2222-222222222222',
    'Montessori Natural Beechwood Pastel Rainbow',
    'montessori-beechwood-pastel-rainbow',
    'BB-TOY-002',
    'Hand-sanded solid beechwood rainbow stacking arches coated with non-toxic water-based mineral paints. Encourages limitless spatial balance and motor development.',
    7500,
    6400,
    18,
    5,
    'c1111111-1111-1111-1111-111111111111',
    true,
    true,
    true
  ),
  (
    'd3333333-3333-3333-3333-333333333333',
    'Hand-Knitted Cotton Cuddle Bunny Rattle',
    'hand-knitted-cotton-cuddle-bunny-rattle',
    'BB-TOY-003',
    'Charming crochet organic bunny rattle with soft soothing chime bell and untreated natural maple ring. Sized perfectly for tiny newborn grasping fingers.',
    3800,
    3200,
    42,
    8,
    'c1111111-1111-1111-1111-111111111111',
    true,
    true,
    false
  ),
  (
    'd4444444-4444-4444-4444-444444444444',
    'Blush Ribbed Organic Cotton Kimono Romper',
    'blush-ribbed-organic-cotton-kimono-romper',
    'BB-CLO-004',
    'Ultra-gentle wrap-style kimono romper with fold-over scratch mittens and nickel-free snaps. Side-tie front prevents tugging over sensitive newborn heads.',
    4800,
    3950,
    28,
    6,
    'c3333333-3333-3333-3333-333333333333',
    true,
    true,
    true
  ),
  (
    'd5555555-5555-5555-5555-555555555555',
    'Silicone Feeding Weaning Set (4-Piece)',
    'silicone-feeding-weaning-set-4-piece',
    'BB-FEE-005',
    'Suction plate, easy-grip spoon, spill-proof training cup, and deep-pocket catch bib in Dusty Rose. 100% platinum food-grade silicone free of BPA and PVC.',
    6500,
    5200,
    25,
    5,
    'c5555555-5555-5555-5555-555555555555',
    true,
    true,
    false
  ),
  (
    'd6666666-6666-6666-6666-666666666666',
    'Gentle Calming Chamomile Baby Bath Wash',
    'gentle-calming-chamomile-baby-bath-wash',
    'BB-CAR-006',
    'Tear-free, dermatologically tested bedtime wash infused with organic Sri Lankan chamomile & oat extract. Rinses clean and supports infant natural skin barrier.',
    3400,
    2900,
    50,
    10,
    'c4444444-4444-4444-4444-444444444444',
    true,
    false,
    true
  ),
  (
    'd7777777-7777-7777-7777-777777777777',
    'Toddler Wooden Activity Stacking Train',
    'toddler-wooden-activity-stacking-train',
    'BB-TOY-007',
    'Classic pull-along wooden train with 16 interchangeable pastel geometric shape blocks. Promotes motor dexterity and early logic for toddlers 18M+.',
    6900,
    5800,
    14,
    4,
    'c2222222-2222-2222-2222-222222222222',
    true,
    false,
    true
  ),
  (
    'd8888888-8888-8888-8888-888888888888',
    'Heirloom Pointelle Knit Baby Blanket',
    'heirloom-pointelle-knit-baby-blanket',
    'BB-ESS-008',
    'Timeless vintage pointelle openwork knit blanket made from combed Peruvian cotton in Ivory Cream. Generous 100cm x 80cm size ideal for christenings and cot naps.',
    8500,
    7200,
    20,
    4,
    'c6666666-6666-6666-6666-666666666666',
    true,
    true,
    true
  ),
  (
    'd9999999-9999-9999-9999-999999999999',
    'Pastel Silicone Teething Ring Bracelet',
    'pastel-silicone-teething-ring-bracelet',
    'BB-TOY-009',
    'Textured sensory bead bracelet with natural beechwood ring for gentle gum relief. Food-grade silicone with dual textures to soothe tender gums safely.',
    2800,
    2200,
    65,
    10,
    'c1111111-1111-1111-1111-111111111111',
    true,
    false,
    false
  ),
  (
    'daaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    'Organic Cotton Footed Sleepsuit (Buttercup)',
    'organic-cotton-footed-sleepsuit-buttercup',
    'BB-CLO-010',
    'Two-way diagonal zipper sleeper in warm buttery yellow with non-slip grippy soles. Keeps baby warm during midnight diaper changes without exposing the chest.',
    4900,
    4200,
    30,
    5,
    'c3333333-3333-3333-3333-333333333333',
    true,
    false,
    false
  ),
  (
    'dbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
    'Anti-Colic Borosilicate Glass Baby Bottle (240ml)',
    'anti-colic-borosilicate-glass-baby-bottle',
    'BB-FEE-011',
    'Pure thermal-shock resistant borosilicate glass with slow-flow breast-mimicking silicone nipple. Zero plastics for milk storage and anti-colic ventilation valve.',
    5500,
    4600,
    24,
    5,
    'c5555555-5555-5555-5555-555555555555',
    true,
    false,
    true
  ),
  (
    'dccccccc-cccc-cccc-cccc-cccccccccccc',
    'Nursery Musical Cot Mobile (Moon & Clouds)',
    'nursery-musical-cot-mobile-moon-clouds',
    'BB-TOY-012',
    'Handcrafted felt wool celestial mobile featuring sleeping moon, fluffy clouds, and twinkling stars. 100% natural New Zealand felt wool with solid beech hanging bar.',
    10500,
    8900,
    12,
    3,
    'c2222222-2222-2222-2222-222222222222',
    true,
    true,
    false
  )
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  slug = EXCLUDED.slug,
  sku = EXCLUDED.sku,
  description = EXCLUDED.description,
  price = EXCLUDED.price,
  discount_price = EXCLUDED.discount_price,
  stock_quantity = EXCLUDED.stock_quantity,
  low_stock_threshold = EXCLUDED.low_stock_threshold,
  category_id = EXCLUDED.category_id,
  is_active = EXCLUDED.is_active,
  is_featured = EXCLUDED.is_featured,
  is_new_arrival = EXCLUDED.is_new_arrival;

-- Product Images
INSERT INTO public.product_images (product_id, image_url, alt_text, display_order)
VALUES
  -- Swaddle Duo
  ('d1111111-1111-1111-1111-111111111111', 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80', 'Organic Bamboo Muslin Swaddle Duo - Primary', 0),
  ('d1111111-1111-1111-1111-111111111111', 'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=800&q=80', 'Organic Bamboo Muslin Swaddle Duo - Close Up', 1),
  ('d1111111-1111-1111-1111-111111111111', 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=800&q=80', 'Organic Bamboo Muslin Swaddle Duo - Nursery Styling', 2),

  -- Pastel Rainbow
  ('d2222222-2222-2222-2222-222222222222', 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=800&q=80', 'Montessori Natural Beechwood Pastel Rainbow - Primary', 0),
  ('d2222222-2222-2222-2222-222222222222', 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=800&q=80', 'Montessori Natural Beechwood Pastel Rainbow - Nursery Set', 1),

  -- Bunny Rattle
  ('d3333333-3333-3333-3333-333333333333', 'https://images.unsplash.com/photo-1559715745-e1b33a271c8f?auto=format&fit=crop&w=800&q=80', 'Hand-Knitted Cotton Cuddle Bunny Rattle - Primary', 0),
  ('d3333333-3333-3333-3333-333333333333', 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=800&q=80', 'Hand-Knitted Cotton Cuddle Bunny Rattle - Detail', 1),

  -- Kimono Romper
  ('d4444444-4444-4444-4444-444444444444', 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80', 'Blush Ribbed Organic Cotton Kimono Romper - Primary', 0),
  ('d4444444-4444-4444-4444-444444444444', 'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=800&q=80', 'Blush Ribbed Organic Cotton Kimono Romper - Fabric', 1),

  -- Silicone Weaning Set
  ('d5555555-5555-5555-5555-555555555555', 'https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?auto=format&fit=crop&w=800&q=80', 'Silicone Feeding Weaning Set (4-Piece) - Primary', 0),
  ('d5555555-5555-5555-5555-555555555555', 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=800&q=80', 'Silicone Feeding Weaning Set - High Chair Setting', 1),

  -- Chamomile Bath Wash
  ('d6666666-6666-6666-6666-666666666666', 'https://images.unsplash.com/photo-1555252333-9f8e92e65df9?auto=format&fit=crop&w=800&q=80', 'Gentle Calming Chamomile Baby Bath Wash - Primary', 0),
  ('d6666666-6666-6666-6666-666666666666', 'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=800&q=80', 'Gentle Calming Chamomile Baby Bath Wash - Pump Bottle', 1),

  -- Stacking Train
  ('d7777777-7777-7777-7777-777777777777', 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=800&q=80', 'Toddler Wooden Activity Stacking Train - Primary', 0),
  ('d7777777-7777-7777-7777-777777777777', 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=800&q=80', 'Toddler Wooden Activity Stacking Train - Blocks Detail', 1),

  -- Heirloom Blanket
  ('d8888888-8888-8888-8888-888888888888', 'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=800&q=80', 'Heirloom Pointelle Knit Baby Blanket - Primary', 0),
  ('d8888888-8888-8888-8888-888888888888', 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80', 'Heirloom Pointelle Knit Baby Blanket - Scalloped Edge', 1),

  -- Teething Ring
  ('d9999999-9999-9999-9999-999999999999', 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=800&q=80', 'Pastel Silicone Teething Ring Bracelet - Primary', 0),
  ('d9999999-9999-9999-9999-999999999999', 'https://images.unsplash.com/photo-1559715745-e1b33a271c8f?auto=format&fit=crop&w=800&q=80', 'Pastel Silicone Teething Ring Bracelet - Beechwood Ring', 1),

  -- Sleepsuit
  ('daaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80', 'Organic Cotton Footed Sleepsuit (Buttercup) - Primary', 0),
  ('daaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=800&q=80', 'Organic Cotton Footed Sleepsuit - Zipper Detail', 1),

  -- Glass Bottle
  ('dbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?auto=format&fit=crop&w=800&q=80', 'Anti-Colic Borosilicate Glass Baby Bottle (240ml) - Primary', 0),
  ('dbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'https://images.unsplash.com/photo-1555252333-9f8e92e65df9?auto=format&fit=crop&w=800&q=80', 'Anti-Colic Borosilicate Glass Baby Bottle - Teat Detail', 1),

  -- Cot Mobile
  ('dccccccc-cccc-cccc-cccc-cccccccccccc', 'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?auto=format&fit=crop&w=800&q=80', 'Nursery Musical Cot Mobile (Moon & Clouds) - Primary', 0),
  ('dccccccc-cccc-cccc-cccc-cccccccccccc', 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80', 'Nursery Musical Cot Mobile - Felt Stars', 1);

-- ====================================================================
-- PHASE 5: CHECKOUT & ORDERS SYSTEM
-- ====================================================================

-- 1. SEQUENCE FOR READABLE, ATOMIC ORDER REFERENCES
CREATE SEQUENCE IF NOT EXISTS public.order_reference_seq START 1;

-- 2. ORDERS TABLE
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_reference TEXT UNIQUE NOT NULL,
  access_token UUID NOT NULL DEFAULT gen_random_uuid(),
  customer_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  whatsapp_number TEXT NOT NULL,
  delivery_address TEXT NOT NULL,
  city TEXT NOT NULL,
  delivery_instructions TEXT,
  order_notes TEXT,
  total_quantity INTEGER NOT NULL CHECK (total_quantity > 0),
  subtotal NUMERIC NOT NULL CHECK (subtotal >= 0),
  delivery_fee NUMERIC CHECK (delivery_fee IS NULL OR delivery_fee >= 0) DEFAULT NULL,
  total NUMERIC NOT NULL CHECK (total >= 0),
  status TEXT NOT NULL DEFAULT 'Pending WhatsApp Confirmation' CHECK (
    status IN (
      'Pending WhatsApp Confirmation',
      'Pending Store Confirmation',
      'Confirmed',
      'Processing',
      'Shipped',
      'Delivered',
      'Cancelled'
    )
  ),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes for orders
CREATE INDEX IF NOT EXISTS idx_orders_reference ON public.orders(order_reference);
CREATE INDEX IF NOT EXISTS idx_orders_access_token ON public.orders(access_token);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders(created_at DESC);

-- Trigger for orders.updated_at
DROP TRIGGER IF EXISTS set_orders_updated_at ON public.orders;
CREATE TRIGGER set_orders_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- 3. ORDER ITEMS TABLE
CREATE TABLE IF NOT EXISTS public.order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
  product_name TEXT NOT NULL,
  product_sku TEXT,
  selected_variant TEXT,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price NUMERIC NOT NULL CHECK (unit_price >= 0),
  discount_price NUMERIC CHECK (discount_price IS NULL OR discount_price >= 0),
  item_subtotal NUMERIC NOT NULL CHECK (item_subtotal >= 0),
  product_image TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes for order_items
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON public.order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_product_id ON public.order_items(product_id);

-- 4. ROW LEVEL SECURITY (RLS) FOR ORDERS & ORDER ITEMS
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

-- Admins have full access to all orders and items
DROP POLICY IF EXISTS "Admins can view all orders" ON public.orders;
CREATE POLICY "Admins can view all orders"
  ON public.orders FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "Admins can update orders" ON public.orders;
CREATE POLICY "Admins can update orders"
  ON public.orders FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete orders" ON public.orders;
CREATE POLICY "Admins can delete orders"
  ON public.orders FOR DELETE
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "Admins can view all order_items" ON public.order_items;
CREATE POLICY "Admins can view all order_items"
  ON public.order_items FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Customers can view their specific order only via the secure access token
DROP POLICY IF EXISTS "Customers can view order by access token" ON public.orders;
CREATE POLICY "Customers can view order by access token"
  ON public.orders FOR SELECT
  TO anon, authenticated
  USING (
    access_token IS NOT NULL AND (
      access_token::text = coalesce(nullif(current_setting('request.headers', true)::json->>'x-order-token', ''), '')
      OR public.is_admin()
    )
  );

-- 5. SERVER-SIDE PRICE AND STOCK SECURITY: ATOMIC ORDER CREATION RPC
CREATE OR REPLACE FUNCTION public.create_order(
  p_customer_name TEXT,
  p_phone TEXT,
  p_whatsapp_number TEXT,
  p_delivery_address TEXT,
  p_city TEXT,
  p_delivery_instructions TEXT DEFAULT NULL,
  p_order_notes TEXT DEFAULT NULL,
  p_items JSONB DEFAULT '[]'::jsonb
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_item JSONB;
  v_product_id UUID;
  v_requested_qty INT;
  v_variant TEXT;
  v_prod RECORD;
  v_primary_image TEXT;
  v_effective_price NUMERIC;
  v_item_subtotal NUMERIC;
  v_order_subtotal NUMERIC := 0;
  v_total_qty INT := 0;
  v_order_id UUID := gen_random_uuid();
  v_access_token UUID := gen_random_uuid();
  v_reference_num INT;
  v_order_reference TEXT;
  v_created_order RECORD;
  v_items_result JSONB := '[]'::jsonb;
BEGIN
  -- Input Validations
  IF trim(coalesce(p_customer_name, '')) = '' THEN
    RAISE EXCEPTION 'Customer full name is required.';
  END IF;

  IF trim(coalesce(p_phone, '')) = '' THEN
    RAISE EXCEPTION 'Valid phone number is required.';
  END IF;

  IF trim(coalesce(p_delivery_address, '')) = '' THEN
    RAISE EXCEPTION 'Delivery address is required.';
  END IF;

  IF trim(coalesce(p_city, '')) = '' THEN
    RAISE EXCEPTION 'City is required.';
  END IF;

  IF jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'Shopping cart is empty. Please add items to checkout.';
  END IF;

  -- Generate atomic reference: BB-YYYY-XXXXXX
  SELECT nextval('public.order_reference_seq') INTO v_reference_num;
  v_order_reference := 'BB-' || to_char(now(), 'YYYY') || '-' || lpad(v_reference_num::text, 6, '0');

  -- Process and validate each item against database (TRUSTED SOURCE OF TRUTH)
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    v_product_id := (v_item->>'product_id')::uuid;
    v_requested_qty := coalesce((v_item->>'quantity')::int, 1);
    v_variant := coalesce(v_item->>'selected_variant', 'Standard Edition');

    IF v_requested_qty <= 0 THEN
      RAISE EXCEPTION 'Quantity for all items must be at least 1.';
    END IF;

    -- Fetch and lock product for concurrency safety
    SELECT * INTO v_prod FROM public.products
    WHERE id = v_product_id
    FOR UPDATE;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Product with ID % does not exist in store.', v_product_id;
    END IF;

    IF NOT v_prod.is_active THEN
      RAISE EXCEPTION 'Product "%" is currently discontinued or inactive.', v_prod.name;
    END IF;

    IF v_prod.stock_quantity < v_requested_qty THEN
      RAISE EXCEPTION 'Insufficient stock for "%". Only % units available (requested %).',
        v_prod.name, v_prod.stock_quantity, v_requested_qty;
    END IF;

    -- Calculate trusted server-side price (discount_price if active, else regular price)
    IF v_prod.discount_price IS NOT NULL AND v_prod.discount_price < v_prod.price THEN
      v_effective_price := v_prod.discount_price;
    ELSE
      v_effective_price := v_prod.price;
    END IF;

    v_item_subtotal := v_effective_price * v_requested_qty;
    v_order_subtotal := v_order_subtotal + v_item_subtotal;
    v_total_qty := v_total_qty + v_requested_qty;

    -- Fetch product primary image if available
    SELECT image_url INTO v_primary_image FROM public.product_images
    WHERE product_id = v_prod.id
    ORDER BY display_order ASC
    LIMIT 1;

    -- Decrement stock in database atomically
    UPDATE public.products
    SET stock_quantity = stock_quantity - v_requested_qty
    WHERE id = v_prod.id;

    -- Insert into order_items
    INSERT INTO public.order_items (
      order_id,
      product_id,
      product_name,
      product_sku,
      selected_variant,
      quantity,
      unit_price,
      discount_price,
      item_subtotal,
      product_image
    ) VALUES (
      v_order_id,
      v_prod.id,
      v_prod.name,
      v_prod.sku,
      v_variant,
      v_requested_qty,
      v_effective_price,
      v_prod.discount_price,
      v_item_subtotal,
      v_primary_image
    );

    -- Append to items result
    v_items_result := v_items_result || jsonb_build_object(
      'product_id', v_prod.id,
      'product_name', v_prod.name,
      'product_sku', v_prod.sku,
      'selected_variant', v_variant,
      'quantity', v_requested_qty,
      'unit_price', v_effective_price,
      'item_subtotal', v_item_subtotal,
      'product_image', v_primary_image
    );
  END LOOP;

  -- Insert order record into database
  INSERT INTO public.orders (
    id,
    order_reference,
    access_token,
    customer_name,
    phone,
    whatsapp_number,
    delivery_address,
    city,
    delivery_instructions,
    order_notes,
    total_quantity,
    subtotal,
    delivery_fee,
    total,
    status
  ) VALUES (
    v_order_id,
    v_order_reference,
    v_access_token,
    trim(p_customer_name),
    trim(p_phone),
    trim(coalesce(p_whatsapp_number, p_phone)),
    trim(p_delivery_address),
    trim(p_city),
    nullif(trim(p_delivery_instructions), ''),
    nullif(trim(p_order_notes), ''),
    v_total_qty,
    v_order_subtotal,
    NULL, -- Delivery fee confirmed by store
    v_order_subtotal,
    'Pending WhatsApp Confirmation'
  ) RETURNING * INTO v_created_order;

  -- Return complete payload
  RETURN jsonb_build_object(
    'success', true,
    'order_id', v_created_order.id,
    'order_reference', v_created_order.order_reference,
    'access_token', v_created_order.access_token,
    'customer_name', v_created_order.customer_name,
    'phone', v_created_order.phone,
    'whatsapp_number', v_created_order.whatsapp_number,
    'delivery_address', v_created_order.delivery_address,
    'city', v_created_order.city,
    'delivery_instructions', v_created_order.delivery_instructions,
    'order_notes', v_created_order.order_notes,
    'total_quantity', v_created_order.total_quantity,
    'subtotal', v_created_order.subtotal,
    'delivery_fee', v_created_order.delivery_fee,
    'total', v_created_order.total,
    'status', v_created_order.status,
    'created_at', v_created_order.created_at,
    'items', v_items_result
  );
END;
$$;

-- 6. SECURE ORDER LOOKUP RPC FOR ORDER CONFIRMATION PAGE
CREATE OR REPLACE FUNCTION public.get_order_by_token(
  p_reference TEXT,
  p_token UUID
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order RECORD;
  v_items JSONB;
BEGIN
  SELECT * INTO v_order
  FROM public.orders
  WHERE order_reference = p_reference
    AND access_token = p_token;

  IF NOT FOUND THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'Order not found or invalid access token.'
    );
  END IF;

  SELECT coalesce(jsonb_agg(
    jsonb_build_object(
      'id', oi.id,
      'order_id', oi.order_id,
      'product_id', oi.product_id,
      'product_name', oi.product_name,
      'product_sku', oi.product_sku,
      'selected_variant', oi.selected_variant,
      'quantity', oi.quantity,
      'unit_price', oi.unit_price,
      'discount_price', oi.discount_price,
      'item_subtotal', oi.item_subtotal,
      'product_image', oi.product_image,
      'created_at', oi.created_at
    )
  ), '[]'::jsonb) INTO v_items
  FROM public.order_items oi
  WHERE oi.order_id = v_order.id;

  RETURN jsonb_build_object(
    'success', true,
    'order', jsonb_build_object(
      'id', v_order.id,
      'order_reference', v_order.order_reference,
      'access_token', v_order.access_token,
      'customer_name', v_order.customer_name,
      'phone', v_order.phone,
      'whatsapp_number', v_order.whatsapp_number,
      'delivery_address', v_order.delivery_address,
      'city', v_order.city,
      'delivery_instructions', v_order.delivery_instructions,
      'order_notes', v_order.order_notes,
      'total_quantity', v_order.total_quantity,
      'subtotal', v_order.subtotal,
      'delivery_fee', v_order.delivery_fee,
      'total', v_order.total,
      'status', v_order.status,
      'created_at', v_order.created_at
    ),
    'items', v_items
  );
END;
$$;

-- 7. GRANTS FOR ACCESS & RPC EXECUTION
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON public.orders TO anon, authenticated;
GRANT SELECT ON public.order_items TO anon, authenticated;
GRANT USAGE, SELECT ON SEQUENCE public.order_reference_seq TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_order TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_order_by_token TO anon, authenticated;
