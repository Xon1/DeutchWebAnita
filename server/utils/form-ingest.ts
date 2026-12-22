import { createHmac } from 'node:crypto'
import postgres from 'postgres'
import type { H3Event } from 'h3'
import type { z } from 'zod'
import type { contactInput, registrationInput } from './platform-schema'

let connection: ReturnType<typeof postgres> | undefined
const trustForwarded = (value: boolean | string) => value === true || value === 'true'

export async function ingestForm(event: H3Event, kind: 'contact' | 'registration',
  input: z.infer<typeof contactInput> | z.infer<typeof registrationInput>) {
  const config = useRuntimeConfig(event)
  if (!config.formsDatabaseUrl || config.formRateSecret.length < 32) {
    throw createError({ statusCode: 503, statusMessage: 'Forms are unavailable' })
  }
  if ('privacyNoticeVersion' in input
    && (!config.public.privacyNoticeVersion || input.privacyNoticeVersion !== config.public.privacyNoticeVersion)) {
    throw createError({ statusCode: 422, statusMessage: 'Privacy notice must be acknowledged again' })
  }
  const ip = getRequestIP(event, { xForwardedFor: trustForwarded(config.trustFormProxy) }) ?? 'unknown'
  const token = (namespace: string, value: string) =>
    createHmac('sha256', config.formRateSecret).update(`${kind}:${namespace}:${value}`).digest('hex')
  const sql = connection ??= postgres(config.formsDatabaseUrl, { max: 3, prepare: false, idle_timeout: 20, connect_timeout: 5 })
  try {
    const [rate] = await sql<{ allowed: boolean }[]>`select app_private.consume_form_limit(
      ${token('ip', ip)}, ${token('email', input.email.toLowerCase())}) as allowed`
    if (!rate?.allowed) {
      setResponseHeader(event, 'Retry-After', 900)
      return false
    }
    if (kind === 'contact') await sql`select app_private.submit_contact(${sql.json(input)})`
    else await sql`select app_private.submit_registration(${sql.json(input)})`
    return true
  }
  catch (error) {
    platformError(error instanceof postgres.PostgresError ? error : null)
  }
}
