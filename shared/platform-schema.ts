import { z } from 'zod'

export const id = z.uuid()
export const slug = z.string().max(60).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/)
const version = z.iso.datetime({ offset: true })
const text = (max: number) => z.string().trim().max(max)
const requiredText = (max: number) => text(max).min(1)
const capacity = z.number().int().positive().max(2147483647)
const small = z.number().int().positive().max(32767)
const optionalText = (max: number) => text(max).nullish()
export const requestStatus = z.enum(['neu', 'in_bearbeitung', 'kontaktiert', 'bestaetigt', 'abgesagt'])
export const adminQuery = z.strictObject({
  limit: z.coerce.number().int().min(1).max(100).optional(),
  offset: z.coerce.number().int().min(0).max(100000).optional(),
  search: text(150).optional(),
  status: z.enum(['entwurf', 'veroeffentlicht', 'archiviert', 'offen', ...requestStatus.options]).optional(),
  course: id.optional(),
  group: id.optional(),
  waitlist: z.enum(['true', 'false']).optional(),
})
export const courseInput = z.strictObject({
  slug, title: requiredText(160),
  level: z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'Grammatik', 'Sonstiges']),
  type: z.enum(['gruppe', 'einzel']),
  status: z.enum(['entwurf', 'veroeffentlicht', 'archiviert']).default('entwurf'),
  shortDescription: text(600).default(''),
  description: text(12000).default(''),
  duration: optionalText(80),
  lessonsPerWeek: small.nullish(),
  lessonMinutes: small.nullish(),
  defaultGroupCapacity: capacity.nullish(),
  price: optionalText(120),
  flexNote: optionalText(1000),
  expectedUpdatedAt: version.optional(),
})
export const groupInput = z.strictObject({
  name: requiredText(160),
  status: z.enum(['entwurf', 'offen', 'archiviert']).default('entwurf'),
  startsOn: z.iso.date().nullish(),
  endsOn: z.iso.date().nullish(),
  capacity: capacity.nullish(),
  sessions: z.array(z.strictObject({ weekday: z.number().int().min(1).max(7), start: time, end: time.nullish() })).max(84),
  expectedUpdatedAt: version.optional(),
})
export const requestChange = z.strictObject({
  expectedUpdatedAt: version,
  status: requestStatus.optional(),
  internalNote: optionalText(4000),
}).refine(value => value.status !== undefined || value.internalNote !== undefined)
export const expectedVersion = z.strictObject({ expectedUpdatedAt: version })
export const teacherInput = z.strictObject({
  expectedUpdatedAt: version,
  teacherName: requiredText(160),
  brandName: requiredText(160),
  publicEmail: z.email().max(254),
  intro: text(2000),
  showPrices: z.boolean(),
  showAvailability: z.boolean(),
})
const email = z.string().trim().pipe(z.email().max(254))
export const contactInput = z.strictObject({
  name: requiredText(200),
  email,
  subject: text(300).default(''),
  message: requiredText(10000),
  submissionKey: id,
  website: text(0).optional(),
})
export const registrationInput = z.strictObject({
  courseSlug: slug,
  groupId: id.nullish(),
  firstName: requiredText(100),
  lastName: requiredText(100),
  email,
  phone: requiredText(40).refine(value => value.replace(/[^0-9]/g, '').length >= 6),
  message: optionalText(4000),
  privacyAccepted: z.literal(true),
  privacyNoticeVersion: requiredText(80),
  submissionKey: id,
  website: text(0).optional(),
})
export const loginInput = z.strictObject({ email, password: z.string().min(1).max(128) })
export const forgotInput = loginInput.pick({ email: true })
export const resetInput = z.strictObject({ password: z.string().min(12).max(128) })
