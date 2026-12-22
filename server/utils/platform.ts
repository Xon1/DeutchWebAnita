import { createServerClient } from '@supabase/ssr'
import type { H3Event } from 'h3'
import type { SupabaseClient } from '@supabase/supabase-js'
import type { z } from 'zod'
import type { Json } from '#shared/database.types'
import { resolveSupabaseConfig } from '#shared/supabase-config'

import type { PlatformRpcName, PlatformRpcResults } from '#shared/platform-results'

export type { PlatformRpcName } from '#shared/platform-results'

const clients = new WeakMap<H3Event, SupabaseClient>()

export function noStore(event: H3Event) {
  setResponseHeader(event, 'Cache-Control', 'private, no-store')
  appendResponseHeader(event, 'Vary', 'Cookie')
}

export function platformOrigin(event: H3Event) {
  const configured = useRuntimeConfig(event).appOrigin.trim()
  const origin = URL.parse(configured || getRequestURL(event).origin)
  const loopback = origin && ['localhost', '127.0.0.1', '[::1]'].includes(origin.hostname)
  const supported = origin && ((configured && origin.protocol === 'https:')
    || (loopback && ['https:', 'http:'].includes(origin.protocol)))
  if (!origin || origin.username || origin.password || origin.pathname !== '/' || origin.search || origin.hash
    || !supported) {
    throw createError({ statusCode: 503, statusMessage: 'Valid application origin required' })
  }
  return origin.origin
}

export function sameOrigin(event: H3Event) {
  if (getHeader(event, 'origin') !== platformOrigin(event)) {
    throw createError({ statusCode: 403, statusMessage: 'Origin not allowed' })
  }
}

export function platformConnection(event: H3Event) {
  const { url, key } = useRuntimeConfig(event).public.supabase
  try {
    const config = resolveSupabaseConfig(url, key)
    if (config) return config
  }
  catch {
    throw createError({ statusCode: 503, statusMessage: 'Supabase configuration is invalid' })
  }
  throw createError({ statusCode: 503, statusMessage: 'Supabase unavailable' })
}

export function platformClient(event: H3Event) {
  const existing = clients.get(event)
  if (existing) return existing
  const { url, key } = platformConnection(event)
  const client = createServerClient(url, key, {
    cookieOptions: {
      name: 'anita-session',
      path: '/',
      httpOnly: true,
      sameSite: 'lax',
      secure: platformOrigin(event).startsWith('https:'),
    },
    cookies: {
      getAll: () => Object.entries(parseCookies(event)).map(([name, value]) => ({ name, value })),
      setAll: (cookies) => {
        noStore(event)
        for (const { name, value, options } of cookies) setCookie(event, name, value, options)
      },
    },
  })
  clients.set(event, client)
  return client
}

export async function adminAccess(event: H3Event) {
  noStore(event)
  const client = platformClient(event)
  const { data, error } = await client.auth.getUser()
  if (error || !data.user) return { client, status: 401 as const }
  const permission = await client.schema('api').rpc('is_admin')
  if (permission.error) throw createError({ statusCode: 503, statusMessage: 'Authorization unavailable' })
  if (permission.data !== true) return { client, status: 403 as const }
  return { client, status: 200 as const }
}

export async function requirePlatformAdmin(event: H3Event) {
  const access = await adminAccess(event)
  if (access.status !== 200) throw createError({
    statusCode: access.status,
    statusMessage: access.status === 401 ? 'Session required' : 'Administrator required',
  })
  return access.client
}

export async function validatedBody<T>(event: H3Event, schema: z.ZodType<T>, limit = 64 * 1024) {
  if (!(getHeader(event, 'content-type') ?? '').toLowerCase().startsWith('application/json')) {
    throw createError({ statusCode: 415, statusMessage: 'JSON required' })
  }
  const body = await limitedBody(event, limit)
  let parsed: unknown
  try {
    parsed = JSON.parse(body.toString('utf8'))
  }
  catch {
    throw createError({ statusCode: 400, statusMessage: 'Malformed JSON' })
  }
  return validatePlatform(schema, parsed)
}

export async function limitedBody(event: H3Event, limit: number) {
  const tooLarge = () => createError({ statusCode: 413, statusMessage: 'Request body too large' })
  if (Number(getHeader(event, 'content-length')) > limit) throw tooLarge()
  const chunks: Buffer[] = []
  let bytes = 0
  for await (const chunk of event.node.req.iterator({ destroyOnReturn: false })) {
    const part = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
    bytes += part.length
    if (bytes > limit) {
      if (event.node.req.httpVersionMajor === 1) setResponseHeader(event, 'Connection', 'close')
      throw tooLarge()
    }
    chunks.push(part)
  }
  return Buffer.concat(chunks, bytes)
}

export function validatePlatform<T>(schema: z.ZodType<T>, input: unknown) {
  const result = schema.safeParse(input)
  if (!result.success) {
    const fields = result.error.issues.map(issue => issue.path.join('.'))
    throw createError({ statusCode: 422, statusMessage: 'Invalid input', data: { fields } })
  }
  return result.data
}

export function platformError(error: { code?: string } | null): never {
  const mappings: Record<string, [number, string]> = {
    '42501': [403, 'Operation forbidden'],
    '23503': [409, 'Related records exist'],
    '23505': [409, 'A record already exists'],
    '23514': [422, 'Business rule rejected the change'],
    '22023': [422, 'Invalid input'],
    'PT404': [404, 'Record not found'],
    'PT409': [409, 'State conflict'],
    '40001': [409, 'Concurrent change, reload and retry'],
    '40P01': [409, 'Concurrent change, reload and retry'],
  }
  const [statusCode, statusMessage] = mappings[error?.code ?? ''] ?? [503, 'Database operation unavailable']
  throw createError({ statusCode, statusMessage })
}

export async function platformRpc<Name extends PlatformRpcName>(
  client: SupabaseClient,
  name: Name,
  args: Record<string, Json | undefined> = {},
): Promise<PlatformRpcResults[Name]> {
  const result = await client.schema('api').rpc(name, args)
  if (result.error) platformError(result.error)
  return result.data as PlatformRpcResults[Name]
}
