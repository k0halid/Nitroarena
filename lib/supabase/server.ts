import { createServerComponentClient, createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';

// Use inside Server Components (app/**/page.tsx without 'use client')
export function supabaseServer() {
  return createServerComponentClient({ cookies });
}

// Use inside app/api/**/route.ts handlers
export function supabaseRoute() {
  return createRouteHandlerClient({ cookies });
}
