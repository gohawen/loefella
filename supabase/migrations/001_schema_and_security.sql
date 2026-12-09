-- ============================================================================
-- Loefella Bakery — Supabase Schema, Hardened RLS & Server-Verified RPCs
-- Safe for public live demos on Vercel:
--   1. Public catalog tables are strictly read-only for visitors.
--   2. Every visitor gets an isolated Anonymous Auth session (auth.uid()).
--   3. Direct writes to orders & catering_bookings are blocked by RLS.
--   4. Checkout & catering bookings run through SECURITY DEFINER RPCs that
--      recompute prices on the server, validate inputs, and rate-limit spam.
-- ============================================================================

-- ── 1. Shop settings & delivery fee ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.shop_settings (
  id text PRIMARY KEY DEFAULT 'default' CHECK (id = 'default'),
  name text NOT NULL,
  tagline text NOT NULL,
  address text NOT NULL,
  instagram text NOT NULL,
  facebook text NOT NULL,
  tiktok text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  hours jsonb NOT NULL DEFAULT '[]'::jsonb,
  delivery_fee integer NOT NULL DEFAULT 35000 CHECK (delivery_fee >= 0),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- ── 2. Categories ───────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.categories (
  id text PRIMARY KEY,
  label text NOT NULL,
  blurb text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0
);

-- ── 3. Menu items ───────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.menu_items (
  id text PRIMARY KEY,
  category_id text NOT NULL REFERENCES public.categories(id) ON DELETE RESTRICT,
  name text NOT NULL,
  price integer NOT NULL CHECK (price > 0),
  discount integer NOT NULL DEFAULT 0 CHECK (discount >= 0 AND discount <= 90),
  size text NOT NULL,
  blurb text NOT NULL,
  ingredients text[] NOT NULL DEFAULT '{}',
  allergens text[] NOT NULL DEFAULT '{}',
  tip text NOT NULL DEFAULT '',
  is_available boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_menu_items_category_sort
  ON public.menu_items (category_id, sort_order);

-- ── 4. Catering packages ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.catering_packages (
  id text PRIMARY KEY,
  name text NOT NULL,
  price integer NOT NULL CHECK (price > 0),
  pieces integer NOT NULL CHECK (pieces > 0),
  serves text NOT NULL,
  items jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_available boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0
);

-- ── 5. Orders & Order Items (per-visitor isolated via auth.uid()) ───────────
CREATE SEQUENCE IF NOT EXISTS public.order_code_seq START 10500;

CREATE TABLE IF NOT EXISTS public.orders (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_code text UNIQUE NOT NULL,
  user_id uuid NOT NULL DEFAULT auth.uid(),
  payment_method text NOT NULL CHECK (payment_method IN ('pickup', 'transfer')),
  subtotal integer NOT NULL CHECK (subtotal >= 0),
  total integer NOT NULL CHECK (total >= 0),
  status text NOT NULL DEFAULT 'received' CHECK (status IN ('received', 'confirmed', 'ready', 'completed', 'cancelled')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_orders_user_created
  ON public.orders (user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.order_items (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_id bigint NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  menu_item_id text NOT NULL REFERENCES public.menu_items(id) ON DELETE RESTRICT,
  item_name text NOT NULL,
  unit_price integer NOT NULL CHECK (unit_price >= 0),
  qty integer NOT NULL CHECK (qty >= 1 AND qty <= 50)
);

CREATE INDEX IF NOT EXISTS idx_order_items_order_id
  ON public.order_items (order_id);

-- ── 6. Catering Bookings (per-visitor isolated via auth.uid()) ──────────────
CREATE SEQUENCE IF NOT EXISTS public.catering_code_seq START 20500;

CREATE TABLE IF NOT EXISTS public.catering_bookings (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  booking_code text UNIQUE NOT NULL,
  user_id uuid NOT NULL DEFAULT auth.uid(),
  package_id text NOT NULL REFERENCES public.catering_packages(id) ON DELETE RESTRICT,
  customer_name text NOT NULL CHECK (char_length(customer_name) BETWEEN 1 AND 100),
  customer_phone text NOT NULL CHECK (char_length(customer_phone) BETWEEN 9 AND 25),
  event_date date NOT NULL,
  is_pickup boolean NOT NULL DEFAULT false,
  delivery_address text NOT NULL DEFAULT '' CHECK (char_length(delivery_address) <= 400),
  payment_method text NOT NULL CHECK (payment_method IN ('pickup', 'transfer')),
  package_price integer NOT NULL CHECK (package_price >= 0),
  delivery_fee integer NOT NULL CHECK (delivery_fee >= 0),
  total integer NOT NULL CHECK (total >= 0),
  status text NOT NULL DEFAULT 'received' CHECK (status IN ('received', 'confirmed', 'completed', 'cancelled')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_catering_bookings_user_created
  ON public.catering_bookings (user_id, created_at DESC);

-- ── 7. Row Level Security (RLS) ─────────────────────────────────────────────
ALTER TABLE public.shop_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.catering_packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.catering_bookings ENABLE ROW LEVEL SECURITY;

-- Strip default privileges, then grant minimal read-only access
REVOKE ALL ON TABLE public.shop_settings FROM anon, authenticated;
REVOKE ALL ON TABLE public.categories FROM anon, authenticated;
REVOKE ALL ON TABLE public.menu_items FROM anon, authenticated;
REVOKE ALL ON TABLE public.catering_packages FROM anon, authenticated;
REVOKE ALL ON TABLE public.orders FROM anon, authenticated;
REVOKE ALL ON TABLE public.order_items FROM anon, authenticated;
REVOKE ALL ON TABLE public.catering_bookings FROM anon, authenticated;

GRANT SELECT ON TABLE public.shop_settings TO anon, authenticated;
GRANT SELECT ON TABLE public.categories TO anon, authenticated;
GRANT SELECT ON TABLE public.menu_items TO anon, authenticated;
GRANT SELECT ON TABLE public.catering_packages TO anon, authenticated;

-- Orders & bookings are only readable by the authenticated (including anonymous) owner
GRANT SELECT ON TABLE public.orders TO authenticated;
GRANT SELECT ON TABLE public.order_items TO authenticated;
GRANT SELECT ON TABLE public.catering_bookings TO authenticated;

-- Drop & recreate policies idempotently
DROP POLICY IF EXISTS "Public read shop settings" ON public.shop_settings;
CREATE POLICY "Public read shop settings"
  ON public.shop_settings FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Public read categories" ON public.categories;
CREATE POLICY "Public read categories"
  ON public.categories FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Public read available menu items" ON public.menu_items;
CREATE POLICY "Public read available menu items"
  ON public.menu_items FOR SELECT
  TO anon, authenticated
  USING (is_available = true);

DROP POLICY IF EXISTS "Public read available catering packages" ON public.catering_packages;
CREATE POLICY "Public read available catering packages"
  ON public.catering_packages FOR SELECT
  TO anon, authenticated
  USING (is_available = true);

DROP POLICY IF EXISTS "Users read own orders" ON public.orders;
CREATE POLICY "Users read own orders"
  ON public.orders FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users read own order items" ON public.order_items;
CREATE POLICY "Users read own order items"
  ON public.order_items FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_items.order_id AND o.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Users read own catering bookings" ON public.catering_bookings;
CREATE POLICY "Users read own catering bookings"
  ON public.catering_bookings FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- ── 8. Price helper (mirrors src/data/helpers.js finalPrice) ────────────────
CREATE OR REPLACE FUNCTION public.compute_final_price(p_price integer, p_discount integer)
RETURNS integer
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT CASE
    WHEN p_discount > 0 THEN (ROUND((p_price * (100 - p_discount)) / 100.0 / 100.0) * 100)::integer
    ELSE p_price
  END;
$$;

-- ── 9. Server-verified Basket Checkout RPC ──────────────────────────────────
CREATE OR REPLACE FUNCTION public.create_order(
  p_items jsonb,
  p_expected_total integer,
  p_method text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid uuid;
  v_recent_count integer;
  v_item record;
  v_menu public.menu_items%ROWTYPE;
  v_unit_price integer;
  v_subtotal integer := 0;
  v_order_id bigint;
  v_order_code text;
  v_line_count integer := 0;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'auth_required';
  END IF;

  IF p_method NOT IN ('pickup', 'transfer') THEN
    RAISE EXCEPTION 'bad_items';
  END IF;

  IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) = 0 OR jsonb_array_length(p_items) > 50 THEN
    RAISE EXCEPTION 'bad_items';
  END IF;

  -- Demo abuse guard: max 15 orders per 10 minutes per visitor session
  SELECT count(*) INTO v_recent_count
  FROM public.orders
  WHERE user_id = v_uid
    AND created_at > now() - interval '10 minutes';

  IF v_recent_count >= 15 THEN
    RAISE EXCEPTION 'rate_limited';
  END IF;

  -- Aggregate duplicate item IDs and validate quantities
  FOR v_item IN
    SELECT
      elem->>'id' AS item_id,
      SUM((elem->>'qty')::integer) AS qty
    FROM jsonb_array_elements(p_items) AS elem
    GROUP BY elem->>'id'
  LOOP
    v_line_count := v_line_count + 1;

    IF v_item.item_id IS NULL OR v_item.qty IS NULL OR v_item.qty < 1 OR v_item.qty > 50 THEN
      RAISE EXCEPTION 'bad_items';
    END IF;

    SELECT * INTO v_menu
    FROM public.menu_items
    WHERE id = v_item.item_id AND is_available = true;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'unavailable_item';
    END IF;

    v_unit_price := public.compute_final_price(v_menu.price, v_menu.discount);
    v_subtotal := v_subtotal + (v_unit_price * v_item.qty);
  END LOOP;

  IF v_line_count = 0 OR v_subtotal <= 0 THEN
    RAISE EXCEPTION 'bad_items';
  END IF;

  IF p_expected_total IS NULL OR v_subtotal <> p_expected_total THEN
    RAISE EXCEPTION 'price_changed';
  END IF;

  v_order_code := 'LF-' || nextval('public.order_code_seq');

  INSERT INTO public.orders (order_code, user_id, payment_method, subtotal, total, status)
  VALUES (v_order_code, v_uid, p_method, v_subtotal, v_subtotal, 'received')
  RETURNING id INTO v_order_id;

  INSERT INTO public.order_items (order_id, menu_item_id, item_name, unit_price, qty)
  SELECT
    v_order_id,
    m.id,
    m.name,
    public.compute_final_price(m.price, m.discount),
    agg.qty
  FROM (
    SELECT elem->>'id' AS item_id, SUM((elem->>'qty')::integer) AS qty
    FROM jsonb_array_elements(p_items) AS elem
    GROUP BY elem->>'id'
  ) AS agg
  JOIN public.menu_items m ON m.id = agg.item_id;

  RETURN jsonb_build_object(
    'id', v_order_id,
    'code', v_order_code,
    'total', v_subtotal
  );
END;
$$;

-- ── 10. Server-verified Catering Booking RPC ────────────────────────────────
CREATE OR REPLACE FUNCTION public.create_catering_booking(
  p_package_id text,
  p_name text,
  p_phone text,
  p_event_date date,
  p_pickup boolean,
  p_address text,
  p_expected_total integer,
  p_method text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid uuid;
  v_recent_count integer;
  v_name text;
  v_phone text;
  v_phone_digits text;
  v_address text;
  v_min_date date;
  v_pkg public.catering_packages%ROWTYPE;
  v_delivery_fee integer;
  v_fee integer;
  v_total integer;
  v_booking_id bigint;
  v_booking_code text;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'auth_required';
  END IF;

  IF p_method NOT IN ('pickup', 'transfer') THEN
    RAISE EXCEPTION 'bad_items';
  END IF;

  -- Demo abuse guard: max 10 catering bookings per 10 minutes per visitor session
  SELECT count(*) INTO v_recent_count
  FROM public.catering_bookings
  WHERE user_id = v_uid
    AND created_at > now() - interval '10 minutes';

  IF v_recent_count >= 10 THEN
    RAISE EXCEPTION 'rate_limited';
  END IF;

  v_name := trim(coalesce(p_name, ''));
  IF char_length(v_name) < 1 OR char_length(v_name) > 100 THEN
    RAISE EXCEPTION 'bad_name';
  END IF;

  v_phone := trim(coalesce(p_phone, ''));
  v_phone_digits := regexp_replace(v_phone, '\D', '', 'g');
  IF char_length(v_phone_digits) < 9 OR char_length(v_phone_digits) > 14 OR char_length(v_phone) > 25 THEN
    RAISE EXCEPTION 'bad_phone';
  END IF;

  v_min_date := (now() AT TIME ZONE 'Asia/Jakarta')::date + 2;
  IF p_event_date IS NULL OR p_event_date < v_min_date THEN
    RAISE EXCEPTION 'too_soon';
  END IF;

  v_address := CASE WHEN coalesce(p_pickup, false) THEN '' ELSE trim(coalesce(p_address, '')) END;
  IF NOT coalesce(p_pickup, false) AND (char_length(v_address) < 8 OR char_length(v_address) > 400) THEN
    RAISE EXCEPTION 'bad_address';
  END IF;

  SELECT * INTO v_pkg
  FROM public.catering_packages
  WHERE id = p_package_id AND is_available = true;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'unavailable_item';
  END IF;

  SELECT delivery_fee INTO v_delivery_fee
  FROM public.shop_settings
  WHERE id = 'default';

  v_delivery_fee := coalesce(v_delivery_fee, 35000);
  v_fee := CASE WHEN coalesce(p_pickup, false) THEN 0 ELSE v_delivery_fee END;
  v_total := v_pkg.price + v_fee;

  IF p_expected_total IS NULL OR v_total <> p_expected_total THEN
    RAISE EXCEPTION 'price_changed';
  END IF;

  v_booking_code := 'CT-' || nextval('public.catering_code_seq');

  INSERT INTO public.catering_bookings (
    booking_code,
    user_id,
    package_id,
    customer_name,
    customer_phone,
    event_date,
    is_pickup,
    delivery_address,
    payment_method,
    package_price,
    delivery_fee,
    total,
    status
  )
  VALUES (
    v_booking_code,
    v_uid,
    v_pkg.id,
    v_name,
    v_phone,
    p_event_date,
    coalesce(p_pickup, false),
    v_address,
    p_method,
    v_pkg.price,
    v_fee,
    v_total,
    'received'
  )
  RETURNING id INTO v_booking_id;

  RETURN jsonb_build_object(
    'id', v_booking_id,
    'code', v_booking_code,
    'total', v_total
  );
END;
$$;

-- Restrict RPC execution strictly to authenticated (including anonymous) sessions
REVOKE ALL ON FUNCTION public.compute_final_price(integer, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.compute_final_price(integer, integer) TO anon, authenticated;

REVOKE ALL ON FUNCTION public.create_order(jsonb, integer, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_order(jsonb, integer, text) TO authenticated;

REVOKE ALL ON FUNCTION public.create_catering_booking(text, text, text, date, boolean, text, integer, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_catering_booking(text, text, text, date, boolean, text, integer, text) TO authenticated;
