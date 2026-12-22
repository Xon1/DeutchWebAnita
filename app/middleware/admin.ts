export default defineNuxtRouteMiddleware(async () => {
  if (import.meta.server) return
  try {
    await $fetch('/api/v1/auth/session')
  }
  catch {
    return navigateTo('/admin/login?state=expired')
  }
})
