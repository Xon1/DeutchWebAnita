export default defineEventHandler(async (event) => {
  const pathname = getRequestURL(event).pathname.replace(/\/+$/, '') || '/'
  if (pathname !== '/admin' && !pathname.startsWith('/admin/')) return
  noStore(event)
  setResponseHeader(event, 'Referrer-Policy', 'no-referrer')
  if (pathname === '/admin/login' || pathname === '/admin/callback') return
  let access
  try {
    access = await adminAccess(event)
  }
  catch {
    return sendRedirect(event, '/admin/login?state=unavailable', 302)
  }
  if (access.status === 401) return sendRedirect(event, '/admin/login?state=expired', 302)
  if (access.status === 403) return sendRedirect(event, '/admin/login?state=forbidden', 302)
})
