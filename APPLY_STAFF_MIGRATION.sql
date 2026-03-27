-- ============================================================
-- COMPLETE MIGRATIONS - STAFF & PROFILES
-- Copy and paste this into Supabase SQL Editor
-- URL: https://supabase.com/dashboard/project/hlhxruvgngdrucqbovvc/sql/new
-- ============================================================

-- ==================== PROFILES TABLE ====================

-- Create profiles table for user profile information
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text,
  phone text,
  address text,
  bio text,
  avatar_url text,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- RLS Policies for profiles
CREATE POLICY "Users can view their own profile"
  ON public.profiles
  FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile"
  ON public.profiles
  FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON public.profiles
  FOR UPDATE
  USING (auth.uid() = id);

-- Create trigger to update updated_at timestamp
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create function to automatically create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$;

-- Create trigger to automatically create profile on signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_profiles_id ON public.profiles(id);

-- ==================== STAFF TABLE ====================

-- Create restaurant_staff table for managing restaurant employees
CREATE TABLE IF NOT EXISTS public.restaurant_staff (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id uuid NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
  name text NOT NULL,
  email text NOT NULL,
  phone text,
  role text NOT NULL CHECK (role IN ('manager', 'chef', 'waiter', 'cashier', 'kitchen_helper')),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  join_date date NOT NULL DEFAULT CURRENT_DATE,
  last_active timestamp with time zone,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(restaurant_id, email)
);

-- Enable RLS
ALTER TABLE public.restaurant_staff ENABLE ROW LEVEL SECURITY;

-- RLS Policies for restaurant_staff
CREATE POLICY "Restaurant owners can view their staff"
  ON public.restaurant_staff
  FOR SELECT
  USING (
    restaurant_id IN (
      SELECT restaurant_id FROM public.restaurant_owners WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Restaurant owners can insert staff"
  ON public.restaurant_staff
  FOR INSERT
  WITH CHECK (
    restaurant_id IN (
      SELECT restaurant_id FROM public.restaurant_owners WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Restaurant owners can update their staff"
  ON public.restaurant_staff
  FOR UPDATE
  USING (
    restaurant_id IN (
      SELECT restaurant_id FROM public.restaurant_owners WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Restaurant owners can delete their staff"
  ON public.restaurant_staff
  FOR DELETE
  USING (
    restaurant_id IN (
      SELECT restaurant_id FROM public.restaurant_owners WHERE user_id = auth.uid()
    )
  );

-- Create trigger to update updated_at timestamp
CREATE TRIGGER update_restaurant_staff_updated_at
  BEFORE UPDATE ON public.restaurant_staff
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create indexes for better performance
CREATE INDEX idx_restaurant_staff_restaurant_id ON public.restaurant_staff(restaurant_id);
CREATE INDEX idx_restaurant_staff_status ON public.restaurant_staff(status);
CREATE INDEX idx_restaurant_staff_role ON public.restaurant_staff(role);
