# Baby Bloom E-Commerce: Supabase Storage Configuration

## Overview
Storefront product media in Baby Bloom is hosted using Supabase Storage inside a dedicated bucket named `product-images`.

## Bucket Specification
- **Bucket ID**: `product-images`
- **Bucket Name**: `product-images`
- **Access Level**: **Public Read** (Storefront visitors can view images without authentication)
- **File Size Limit**: `5 MB` (5,242,880 bytes)
- **Allowed MIME Types**:
  - `image/jpeg`
  - `image/png`
  - `image/webp`
  - `image/svg+xml`
  - `image/avif`
- **Recommended File Organization**:
  ```text
  product-images/
  └── products/
      └── {product_id}/
          ├── primary.webp
          ├── gallery-1.webp
          └── gallery-2.webp
  ```

---

## Automatic Setup (Via SQL Migration)
Running the migration script located at `supabase/migrations/20240101000000_initial_schema.sql` automatically registers the bucket and its Row Level Security policies:

```sql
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
```

---

## Storage Security Policies (RLS)

Storage objects inherit Row Level Security:

1. **Public Read Policy**:
   - Allows anonymous and authenticated users to download/view all images in `product-images`.
   - SQL:
     ```sql
     CREATE POLICY "Public can view product-images storage"
       ON storage.objects FOR SELECT
       TO anon, authenticated
       USING (bucket_id = 'product-images');
     ```

2. **Admin Upload Policy**:
   - Only users registered in the `public.admin_users` table can upload files.
   - SQL:
     ```sql
     CREATE POLICY "Admins can upload to product-images storage"
       ON storage.objects FOR INSERT
       TO authenticated
       WITH CHECK (
         bucket_id = 'product-images'
         AND public.is_admin()
       );
     ```

3. **Admin Update & Delete Policies**:
   - Only users in `public.admin_users` can replace or delete images.
   - SQL:
     ```sql
     CREATE POLICY "Admins can update product-images storage"
       ON storage.objects FOR UPDATE
       TO authenticated
       USING (bucket_id = 'product-images' AND public.is_admin());

     CREATE POLICY "Admins can delete from product-images storage"
       ON storage.objects FOR DELETE
       TO authenticated
       USING (bucket_id = 'product-images' AND public.is_admin());
     ```

---

## Manual Setup via Supabase Dashboard (Alternative)
If you prefer configuring via the web dashboard:
1. Navigate to **Supabase Dashboard** > **Storage**.
2. Click **New bucket**.
3. Name: `product-images`.
4. Toggle **Public bucket** to `ON`.
5. Under Additional configuration:
   - Restrict max file size to `5 MB`.
   - Restrict allowed MIME types: `image/jpeg, image/png, image/webp, image/svg+xml, image/avif`.
6. Click **Save bucket**.
