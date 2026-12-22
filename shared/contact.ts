import type { z } from 'zod'
import { contactInput } from './platform-schema'

const fields = contactInput.omit({ submissionKey: true, website: true })
export type ContactFields = z.output<typeof fields>

const messages: Record<keyof ContactFields, string> = {
  name: 'Bitte gib deinen Namen ein.',
  email: 'Bitte gib eine gültige E-Mail-Adresse ein.',
  subject: 'Der Betreff darf höchstens 300 Zeichen enthalten.',
  message: 'Bitte schreib eine Nachricht.',
}

export function validateContact(values: ContactFields) {
  const result = fields.safeParse(values)
  if (result.success) return {}
  const errors: Partial<Record<keyof ContactFields, string[]>> = {}
  for (const issue of result.error.issues) {
    const key = issue.path[0] as keyof ContactFields
    const message = issue.code === 'too_big' && key === 'message'
      ? 'Die Nachricht darf höchstens 10.000 Zeichen enthalten.'
      : issue.code === 'too_big' && key === 'name' ? 'Der Name darf höchstens 200 Zeichen enthalten.' : messages[key]
    if (message) errors[key] = [message]
  }
  return errors
}
