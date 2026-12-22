import process from 'node:process'
import { resolveSupabaseConfig } from './shared/supabase-config'

const supabase = resolveSupabaseConfig(
  process.env.NUXT_PUBLIC_SUPABASE_URL,
  process.env.NUXT_PUBLIC_SUPABASE_KEY,
)

export default defineNuxtConfig({
  modules: [
    '@nuxt/ui',
    '@nuxt/eslint',
    supabase && ['@nuxtjs/supabase', {
      ...supabase,
      redirect: false,
      useSsrCookies: false,
      types: false,
      secretKey: '',
      serviceKey: '',
      clientOptions: {
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      },
    }],
  ],
  devtools: { enabled: false },
  app: {
    head: {
      htmlAttrs: { lang: 'de' },
      link: [{ rel: 'icon', href: '/favicon.ico', type: 'image/x-icon' }],
    },
  },
  css: [
    '@fontsource-variable/inter',
    '@fontsource-variable/manrope',
    '~/assets/css/main.css',
  ],
  ui: { fonts: false, colorMode: false },
  runtimeConfig: {
    appOrigin: '',
    formsDatabaseUrl: '',
    formRateSecret: '',
    trustFormProxy: false,
    public: {
      privacyNoticeVersion: '',
      supabase: supabase ?? { url: '', key: '' },
    },
  },
  compatibilityDate: '2026-12-14',
  eslint: { config: { stylistic: true } },
  icon: {
    mode: 'svg',
    serverBundle: { collections: ['lucide'], remote: false },
    clientBundle: { scan: true },
    fallbackToApi: false,
  },
})
