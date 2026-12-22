import { z } from 'zod'

const verification = z.union([
  z.object({ token_hash: z.string().min(1).max(512), type: z.enum(['recovery', 'invite']) }),
  z.object({ code: z.string().min(1).max(512) }),
])

export default defineEventHandler(async (event) => {
  noStore(event)
  setResponseHeader(event, 'Referrer-Policy', 'no-referrer')
  const callback = verification.safeParse(getQuery(event))
  if (!callback.success) return sendRedirect(event, '/admin/login?state=expired', 303)
  const client = platformClient(event)
  const { error } = 'token_hash' in callback.data
    ? await client.auth.verifyOtp(callback.data)
    : await client.auth.exchangeCodeForSession(callback.data.code)
  if (error) return sendRedirect(event, '/admin/login?state=expired', 303)
  const access = await adminAccess(event)
  if (access.status !== 200) {
    await client.auth.signOut({ scope: 'local' })
    return sendRedirect(event, '/admin/login?state=forbidden', 303)
  }
  return sendRedirect(event, '/admin/passwort', 303)
})
