-- ====================================================================
-- BABY BLOOM E-COMMERCE: PHASE 5 CHECKOUT & ORDERS SYSTEM MIGRATION
-- Project: Baby Bloom (Little Moments Bloom)
-- Phase: Phase 5 - Checkout & WhatsApp Ordering System
-- ====================================================================

-- 1. SEQUENCE FOR READABLE, ATOMIC ORDER REFERENCES
-- Generates references like BB-2026-000001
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
-- NEVER trusts prices, stock, or discounts from client!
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
-- Guarantees customers can only view their own order with valid reference AND access token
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
