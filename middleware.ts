export { default } from 'next-auth/middleware'

export const config = {
  matcher: ['/dashboard/:path*', '/leagues/:path*', '/profile/:path*'],
}
