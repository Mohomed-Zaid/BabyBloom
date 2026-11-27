# Baby Bloom E-Commerce: Database Security & Admin Authorization Guide

## 1. Security Architecture Principles

In accordance with strict security standards for e-commerce platforms:
1. **No User-Editable Admin Roles**: We never rely on `raw_user_meta_data` on `auth.users` for administrative permission, because client users could potentially tamper with user metadata if permitted by client auth endpoints.
2. **Dedicated Authorization Table**: We maintain a dedicated table: `public.admin_users` linked directly via foreign key to `auth.users(id) ON DELETE CASCADE`.
3. **Security Definer Function**: Administrative access checks are performed through `public.is_admin()`, a Postgres `SECURITY DEFINER` function executing with the schema privileges of the database owner.
4. **Never Expose Service Role Keys**: The frontend React client only ever uses the `anon` public key (`VITE_SUPABASE_ANON_KEY`). The `service_role` key is strictly prohibited in frontend code.

---

## 2. Row Level Security (RLS) Policy Matrix

| Table | Operation | Role | Policy Condition | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| `categories` | `SELECT` | `anon`, `authenticated` | `is_active = true OR public.is_admin()` | Public can only browse active categories; admins view all. |
| `categories` | `INSERT/UPDATE/DELETE`| `authenticated` | `public.is_admin()` | Only authorized administrators can manage categories. |
| `products` | `SELECT` | `anon`, `authenticated` | `is_active = true OR public.is_admin()` | Public can only view active catalog items; admins view all. |
| `products` | `INSERT/UPDATE/DELETE`| `authenticated` | `public.is_admin()` | Only authorized administrators can create or edit products, stock, and prices. |
| `product_images`| `SELECT` | `anon`, `authenticated` | `EXISTS(SELECT 1 FROM products WHERE ... AND (is_active = true OR is_admin()))` | Images only accessible if parent product is active or user is admin. |
| `product_images`| `INSERT/UPDATE/DELETE`| `authenticated` | `public.is_admin()` | Only authorized administrators can manage product gallery media. |
| `admin_users` | `SELECT` | `authenticated` | `user_id = auth.uid() OR public.is_admin()` | Users can check their own admin status; admins can view list. |
| `admin_users` | `ALL` | `authenticated` | `public.is_admin()` | Only existing administrators can add/remove managers. |

---

## 3. How to Assign the Initial Administrator Securely

To prevent unauthorized public escalation, new signups **never** automatically receive administrative rights.

### Step 1: Sign up an Admin account in Supabase
1. Go to **Supabase Dashboard** > **Authentication** > **Users**.
2. Click **Add user** > **Create user**.
3. Enter your administrative email (e.g. `admin@babybloom.lk`) and a secure password.
4. Note the generated **User UID** (e.g. `9f8e7d6c-5b4a-3210-fedc-ba9876543210`).

### Step 2: Grant Admin Rights in SQL Editor
Run the following query in **Supabase Dashboard** > **SQL Editor**:

```sql
-- Replace with the User UID copied from Step 1
INSERT INTO public.admin_users (user_id, role)
VALUES ('YOUR_USER_UID_HERE', 'super_admin')
ON CONFLICT (user_id) DO NOTHING;
```

Once inserted, any login with this account immediately grants full management privileges via `public.is_admin()`.

---

## 4. Integrity Constraints & Business Logic Safeguards

The database enforces these integrity rules at the PostgreSQL level:
- `price >= 0` (Prices can never be negative).
- `stock_quantity >= 0` (Stock can never drop below zero).
- `discount_price < price` (When a discount is provided, it must strictly be lower than the standard retail price).
- `updated_at` timestamps are automatically maintained on every update through the `handle_updated_at` trigger.
- Slugs are constrained with `UNIQUE NOT NULL` across products and categories.
