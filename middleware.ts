import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function middleware(req: NextRequest) {
  const res = NextResponse.next();
  const supabase = createMiddlewareClient({ req, res });
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (req.nextUrl.pathname.startsWith('/admin/dashboard')) {
    if (!session) {
      return NextResponse.redirect(new URL('/admin/login', req.url));
    }
    // Confirm the logged-in user is actually an admin, not just any authenticated user.
    const { data: adminRow } = await supabase
      .from('admin_users')
      .select('id')
      .eq('id', session.user.id)
      .maybeSingle();
    if (!adminRow) {
      return NextResponse.redirect(new URL('/admin/login?error=not_admin', req.url));
    }
  }

  return res;
}

export const config = {
  matcher: ['/admin/dashboard/:path*'],
};
