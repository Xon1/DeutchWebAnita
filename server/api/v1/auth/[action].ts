export default defineEventHandler(async (event) => {
  noStore(event)
  setResponseHeader(event, 'Referrer-Policy', 'no-referrer')
  const action = getRouterParam(event, 'action')
  if (getMethod(event) === 'GET' && action === 'session') {
    await requirePlatformAdmin(event)
    return { administrator: true as const }
  }
  if (getMethod(event) !== 'POST') throw createError({ statusCode: 405, statusMessage: 'Method not allowed' })
  sameOrigin(event)
  const client = platformClient(event)

  if (action === 'login') {
    const { email, password } = await validatedBody(event, loginInput, 2048)
    const { error } = await client.auth.signInWithPassword({ email, password })
    if (error) {
      if (error.status === 429) throw createError({ statusCode: 429, statusMessage: 'Too many attempts' })
      throw createError({ statusCode: 401, statusMessage: 'Login unsuccessful' })
    }
    try {
      await requirePlatformAdmin(event)
    }
    catch (error) {
      await client.auth.signOut({ scope: 'local' })
      throw error
    }
    return { administrator: true as const }
  }

  if (action === 'forgot') {
    const { email } = await validatedBody(event, forgotInput, 2048)
    const { error } = await client.auth.resetPasswordForEmail(email, { redirectTo: `${platformOrigin(event)}/admin/callback` })
    if (error?.status === 429) throw createError({ statusCode: 429, statusMessage: 'Too many attempts' })
    if (error?.status && error.status >= 500) throw createError({ statusCode: 503, statusMessage: 'Password recovery unavailable' })
    return { accepted: true as const }
  }

  if (action === 'logout') {
    const { error } = await client.auth.signOut({ scope: 'local' })
    if (error && error.name !== 'AuthSessionMissingError') throw createError({ statusCode: 503, statusMessage: 'Logout unavailable' })
    return sendNoContent(event, 204)
  }

  if (action === 'reset') {
    await requirePlatformAdmin(event)
    const { password } = await validatedBody(event, resetInput, 2048)
    const { error } = await client.auth.updateUser({ password })
    if (error) throw createError({ statusCode: error.status === 429 ? 429 : 422, statusMessage: 'Password could not be changed' })
    const logout = await client.auth.signOut({ scope: 'global' })
    if (logout.error) await client.auth.signOut({ scope: 'local' })
    return { updated: true as const }
  }

  throw createError({ statusCode: 404, statusMessage: 'Endpoint not found' })
})
