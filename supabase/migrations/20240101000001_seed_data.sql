-- ====================================================================
-- BABY BLOOM E-COMMERCE: SEED DATA MIGRATION
-- Project: Baby Bloom (Little Moments Bloom)
-- Populates the 6 boutique categories, 12 initial products & product images
-- ====================================================================

-- 1. INSERT CATEGORIES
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

-- 2. INSERT PRODUCTS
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

-- 3. INSERT PRODUCT IMAGES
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
