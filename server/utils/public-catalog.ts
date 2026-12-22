import { createClient } from '@supabase/supabase-js'
import type { H3Event } from 'h3'
import { z } from 'zod'
import { platformConnection, platformRpc } from './platform'

const nullableText = z.string().nullable()
const nullableNumber = z.number().nullable()
const session = z.object({ id, weekday: z.number(), start: z.string(), end: nullableText })
const group = z.object({
  id, name: z.string(), startDate: z.string(), endDate: nullableText,
  capacity: nullableNumber, confirmed: nullableNumber, sessions: z.array(session),
})
const course = z.object({
  id, slug, title: z.string(), level: z.string(), type: z.enum(['gruppe', 'einzel']),
  shortDescription: z.string(), description: z.string(), duration: nullableText,
  lessonsPerWeek: nullableNumber, lessonMinutes: nullableNumber, flexNote: nullableText,
  maxParticipants: nullableNumber, price: nullableText, groups: z.array(group),
})
const profile = z.object({
  teacher_name: z.string(), brand_name: z.string(), public_email: z.email(), intro: z.string(),
  photo_path: nullableText, show_prices: z.boolean(), show_availability: z.boolean(),
})
const catalog = z.object({ courses: z.array(course), profile })

export async function loadPlatformCatalog(event: H3Event, selected?: string) {
  const { url, key } = platformConnection(event)
  const client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } })
  const raw = await platformRpc(client, 'public_catalog', { p_slug: selected ?? null })
  const result = catalog.safeParse(raw)
  if (!result.success) throw createError({ statusCode: 502, statusMessage: 'Invalid catalog response' })
  const { photo_path, ...settings } = result.data.profile
  return {
    courses: result.data.courses,
    profile: {
      ...settings,
      photoUrl: photo_path ? client.storage.from('teacher-media').getPublicUrl(photo_path).data.publicUrl : null,
    },
  }
}
