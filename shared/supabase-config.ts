import { z } from 'zod'

const config = z.object({
  url: z.url().refine((value) => {
    const url = new URL(value)
    if (url.username || url.password || url.search || url.hash || url.pathname !== '/') return false
    return url.protocol === 'https:'
      || (url.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname))
  }),
  key: z.string().regex(/^sb_publishable_[A-Za-z0-9_-]+$/),
})

export function resolveSupabaseConfig(url?: string, key?: string) {
  const values = { url: url?.trim(), key: key?.trim() }
  if (!values.url && !values.key) return undefined
  const result = config.safeParse(values)
  if (!result.success) {
    throw new Error('Set NUXT_PUBLIC_SUPABASE_URL to the project URL and NUXT_PUBLIC_SUPABASE_KEY to its sb_publishable_ key, or leave both empty.')
  }
  return result.data
}
