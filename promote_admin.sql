
-- Run this SQL in your Supabase SQL Editor
-- This will manually promote the user to admin role, bypassing RLS restrictions.

-- 1. Find the user ID based on email (requires access to auth.users which is restricted in client)
--    Ideally, run this directly in SQL editor.

DO $$
DECLARE
  target_user_id UUID;
BEGIN
  -- Get user ID from auth.users (works in SQL Editor)
  SELECT id INTO target_user_id FROM auth.users WHERE email = 'srujanmoolya21@gmail.com';

  IF target_user_id IS NOT NULL THEN
    -- Update public.profiles
    UPDATE public.profiles
    SET user_type = 'admin'
    WHERE id = target_user_id;
    
    RAISE NOTICE 'User % promoted to admin.', target_user_id;
  ELSE
    RAISE NOTICE 'User srujanmoolya21@gmail.com not found.';
  END IF;
END $$;
