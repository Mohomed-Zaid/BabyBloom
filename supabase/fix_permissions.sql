-- ====================================================================
-- BABY BLOOM: QUICK FIX FOR 401 (PERMISSION DENIED) ERROR
-- Run this in Supabase Dashboard > SQL Editor > New query > Run
-- ====================================================================

-- 1. Grant schema usage to public roles
GRANT USAGE ON SCHEMA public TO anon, authenticated;

-- 2. Grant SELECT privileges on storefront tables
GRANT SELECT ON public.categories TO anon, authenticated;
GRANT SELECT ON public.products TO anon, authenticated;
GRANT SELECT ON public.product_images TO anon, authenticated;
GRANT SELECT ON public.admin_users TO authenticated;

-- 3. Grant full privileges to backend roles
GRANT ALL ON ALL TABLES IN SCHEMA public TO postgres, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO postgres, service_role;
GRANT ALL ON ALL ROUTINES IN SCHEMA public TO postgres, service_role;

-- 4. Set default privileges so future tables are automatically accessible
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT ON TABLES TO anon, authenticated;

-- 5. Notify PostgREST to reload schema cache immediately
NOTIFY pgrst, 'reload schema';
