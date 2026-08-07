-- ============================================================
-- Migration: Add `full_name` and `updated_at` to customers; enable RLS and policies
-- This migration is idempotent and safe to run against existing schema.
-- ============================================================

-- Ensure pgcrypto is available (for gen_random_uuid)
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Create customers table if it doesn't exist with the required columns
CREATE TABLE IF NOT EXISTS public.customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT,
  full_name TEXT,
  email TEXT,
  phone TEXT,
  address TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- If `full_name` column was added newly, populate it from `name` where available
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'customers' AND column_name = 'full_name'
  ) THEN
    UPDATE public.customers SET full_name = name WHERE full_name IS NULL AND name IS NOT NULL;
  END IF;
END;
$$;


-- Create index for performance
CREATE INDEX IF NOT EXISTS idx_customers_user_id ON public.customers(user_id);
CREATE INDEX IF NOT EXISTS idx_customers_full_name ON public.customers(full_name);

-- Ensure updated_at trigger function exists (idempotent)
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Attach trigger to customers table
DROP TRIGGER IF EXISTS customers_updated_at ON public.customers;
CREATE TRIGGER customers_updated_at
  BEFORE UPDATE ON public.customers
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Enable Row Level Security on customers
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if present then re-create (idempotent)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_policy WHERE polname = 'users_can_view_own_customers') THEN
    EXECUTE 'DROP POLICY users_can_view_own_customers ON public.customers';
  END IF;
  IF EXISTS (SELECT 1 FROM pg_policy WHERE polname = 'users_can_insert_own_customers') THEN
    EXECUTE 'DROP POLICY users_can_insert_own_customers ON public.customers';
  END IF;
  IF EXISTS (SELECT 1 FROM pg_policy WHERE polname = 'users_can_update_own_customers') THEN
    EXECUTE 'DROP POLICY users_can_update_own_customers ON public.customers';
  END IF;
  IF EXISTS (SELECT 1 FROM pg_policy WHERE polname = 'users_can_delete_own_customers') THEN
    EXECUTE 'DROP POLICY users_can_delete_own_customers ON public.customers';
  END IF;
END;
$$;

-- Create policies allowing authenticated users to CRUD only their own customers
CREATE POLICY users_can_view_own_customers
  ON public.customers FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY users_can_insert_own_customers
  ON public.customers FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY users_can_update_own_customers
  ON public.customers FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY users_can_delete_own_customers
  ON public.customers FOR DELETE
  USING (auth.uid() = user_id);

-- Ensure default row-level security for the table is active
ALTER TABLE public.customers FORCE ROW LEVEL SECURITY;

-- End of migration
