import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';

export default auth((req) => {
  const { nextUrl } = req;
  const isLoggedIn = !!req.auth;
  const userRole = (req.auth?.user as any)?.role;

  const isAuthRoute = nextUrl.pathname === '/login';
  const isAdminRoute = nextUrl.pathname.startsWith('/admin');
  const isEditorRoute = nextUrl.pathname.startsWith('/editor');

  if (isAuthRoute) {
    if (isLoggedIn) {
      return NextResponse.redirect(
        new URL(userRole === 'admin' ? '/admin' : '/editor', nextUrl)
      );
    }
    return NextResponse.next();
  }

  if (!isLoggedIn && (isAdminRoute || isEditorRoute)) {
    return NextResponse.redirect(new URL('/login', nextUrl));
  }

  if (isLoggedIn) {
    if (isAdminRoute && userRole !== 'admin') {
      return NextResponse.redirect(new URL('/editor', nextUrl));
    }
    // Admin can access both admin and editor routes as per the prompt instructions.
  }

  return NextResponse.next();
});

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|uploads).*)'],
};
