import { createClient } from '@supabase/supabase-js';

// Public client — used on the storefront and in the admin UI after login.
// Safe to expose: protected by Row Level Security policies in schema.sql.
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);
