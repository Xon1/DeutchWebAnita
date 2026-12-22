import type { H3Event } from 'h3'
import type { SupabaseClient } from '@supabase/supabase-js'
import { z } from 'zod'
import { randomUUID } from 'node:crypto'

const mediaType = {
  'image/jpeg': { extension: 'jpg', matches: (data: Buffer) => data.subarray(0, 3).equals(Buffer.from([255, 216, 255])) },
  'image/png': { extension: 'png', matches: (data: Buffer) => data.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) },
  'image/webp': { extension: 'webp', matches: (data: Buffer) => data.toString('ascii', 0, 4) === 'RIFF' && data.toString('ascii', 8, 12) === 'WEBP' },
} as const

export async function changeTeacherMedia(event: H3Event, client: SupabaseClient, remove: boolean) {
  const profile = z.object({ photo_path: z.string().nullable() }).parse(await platformRpc(client, 'admin_teacher'))
  const bucket = client.storage.from('teacher-media')
  let next: string | null = null
  let expectedUpdatedAt: string
  if (remove) {
    ({ expectedUpdatedAt } = await validatedBody(event, expectedVersion))
  }
  else {
    const contentType = getHeader(event, 'content-type')
    if (!contentType?.startsWith('multipart/form-data;')) throw createError({ statusCode: 415, statusMessage: 'Multipart data required' })
    const bytes = await limitedBody(event, 1_550_000)
    let parts: FormData
    try {
      parts = await new Response(new Uint8Array(bytes), { headers: { 'content-type': contentType } }).formData()
    }
    catch {
      throw createError({ statusCode: 400, statusMessage: 'Malformed multipart data' })
    }
    if ([...parts].length !== 2) throw createError({ statusCode: 422, statusMessage: 'Image and profile version required' })
    expectedUpdatedAt = validatePlatform(z.iso.datetime({ offset: true }), parts.get('expectedUpdatedAt'))
    const file = parts.get('photo')
    const format = file instanceof File && Object.hasOwn(mediaType, file.type) ? mediaType[file.type as keyof typeof mediaType] : null
    if (!(file instanceof File) || !format || file.size > 1_500_000) {
      throw createError({ statusCode: 422, statusMessage: 'Expected JPEG, PNG or WebP up to 1.5 MB' })
    }
    const image = Buffer.from(await file.arrayBuffer())
    if (!format.matches(image)) throw createError({ statusCode: 422, statusMessage: 'Image signature does not match file type' })
    next = `portraits/${randomUUID()}.${format.extension}`
    const upload = await bucket.upload(next, image, { contentType: file.type, upsert: false })
    if (upload.error) throw createError({ statusCode: 503, statusMessage: 'Image upload failed' })
  }
  let result: Awaited<ReturnType<typeof platformRpc<'save_teacher'>>>
  try {
    result = await platformRpc(client, 'save_teacher', { p: { expectedUpdatedAt, photoPath: next } })
  }
  catch (error) {
    if (next) await bucket.remove([next])
    throw error
  }
  const cleanupPending = Boolean(profile.photo_path && (await bucket.remove([profile.photo_path])).error)
  return { profile: result, cleanupPending }
}
