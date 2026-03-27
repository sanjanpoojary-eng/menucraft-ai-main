
-- Run this SQL in your Supabase SQL Editor

DO $$
DECLARE
  target_email TEXT := 'srujanmoolya21@gmail.com';
  target_user_id UUID;
BEGIN
  -- 1. Get user ID from auth.users
  SELECT id INTO target_user_id FROM auth.users WHERE email = target_email;

  IF target_user_id IS NOT NULL THEN
    RAISE NOTICE 'Found user ID: %', target_user_id;

    -- 2. Check if profile exists, if not insert it
    IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = target_user_id) THEN
        INSERT INTO public.profiles (id, full_name, user_type, created_at, updated_at)
        VALUES (
            target_user_id, 
            'Super Admin', 
            'admin', 
            NOW(), 
            NOW()
        );
        RAISE NOTICE 'Created new admin profile for %', target_email;
    ELSE
        -- 3. If exists, update to admin
        UPDATE public.profiles
        SET user_type = 'admin'
        WHERE id = target_user_id;
        RAISE NOTICE 'Updated existing profile to admin for %', target_email;
    END IF;

  ELSE
    RAISE NOTICE 'User % not found in auth.users. Please sign up first.', target_email;
  END IF;
END $$;
