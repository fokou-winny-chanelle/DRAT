import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'

export function middleware(request: NextRequest) {
  const token = request.cookies.get('token')?.value // If using cookies
  // But we used localStorage for token in AuthContext. Middleware runs on server/edge.
  // It cannot access localStorage.
  // So for Middleware protection, we need cookies.
  // Or we rely on client-side protection in AuthContext (which we did with useRouter).
  
  // However, for better UX/Security, usually we store token in cookie too.
  // Since I implemented AuthContext using localStorage, I'll rely on Client-Side protection for now.
  // But I can add a simple middleware that checks for a cookie IF I had set it.
  
  // Strategy: AuthContext handles redirection if user is null.
  // But `user` state is null on first load until useEffect runs.
  // This causes a flash of protected content or a loading state.
  // `AuthContext` has `isLoading`. We should show a loader in `layout` or `template` if loading.
  
  // I will skip middleware for now as it requires switching to cookies (httpOnly best) 
  // which implies changing the backend to set cookies or using a Next.js API route proxy.
  // Given the constraints and the direct API usage in `axios.ts`, I'll stick to Client Side Protection.
  // The `AuthContext` logic `if (!user && !loading) router.push('/login')` is robust enough for this SPA.
  
  return NextResponse.next()
}

// See "Matching Paths" below to learn more
export const config = {
  matcher: '/dashboard/:path*',
}
