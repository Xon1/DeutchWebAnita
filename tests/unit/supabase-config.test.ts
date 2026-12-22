import { expect, it } from 'vitest'
import { resolveSupabaseConfig } from '../../shared/supabase-config'

it('supports starting without Supabase configuration', () => {
  expect(resolveSupabaseConfig('', ' ')).toBeUndefined()
})

it('accepts the project URL with a publishable key', () => {
  expect(resolveSupabaseConfig('https://example.supabase.co', 'sb_publishable_test')).toEqual({
    url: 'https://example.supabase.co',
    key: 'sb_publishable_test',
  })
})

it('rejects missing and non-publishable keys without echoing their values', () => {
  expect(() => resolveSupabaseConfig('https://example.supabase.co')).toThrow('NUXT_PUBLIC_SUPABASE_KEY')
  expect(() => resolveSupabaseConfig('https://example.supabase.co', 'sb_secret_test')).toThrow('NUXT_PUBLIC_SUPABASE_KEY')
})
