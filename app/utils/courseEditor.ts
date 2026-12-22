import type { Course, PlatformRpcResults } from '#shared/platform-results'
import { courseInput, groupInput } from '#shared/platform-schema'

export function coursePayload(row?: Course) {
  return {
    slug: row?.slug ?? '', title: row?.title ?? '',
    level: courseInput.shape.level.catch('A1').parse(row?.level),
    type: courseInput.shape.type.catch('gruppe').parse(row?.type),
    status: courseInput.shape.status.catch('entwurf').parse(row?.status),
    shortDescription: row?.short_description ?? '', description: row?.description ?? '',
    duration: row?.duration_label ?? '', lessonsPerWeek: row?.lessons_per_week ?? null,
    lessonMinutes: row?.lesson_minutes ?? null, defaultGroupCapacity: row?.default_group_capacity ?? null,
    price: row?.price_label ?? '', flexNote: row?.flex_note ?? '',
    expectedUpdatedAt: row?.updated_at,
  }
}

export type AdminGroup = PlatformRpcResults['save_group']
export type AdminListedGroup = AdminGroup & { course_title: string, confirmed: number }

export function groupPayload(row?: AdminGroup) {
  return {
    name: row?.name ?? '',
    status: groupInput.shape.status.catch('entwurf').parse(row?.status),
    startsOn: row?.starts_on ?? '', endsOn: row?.ends_on ?? '',
    capacity: row?.capacity ?? null,
    expectedUpdatedAt: row?.updated_at,
    sessions: row?.sessions.map(item => ({ weekday: item.weekday, start: item.starts_at.slice(0, 5), end: item.ends_at?.slice(0, 5) ?? '' })) ?? [],
  }
}

export function urlSlug(title: string) {
  return title.toLowerCase().replaceAll('ä', 'ae').replaceAll('ö', 'oe').replaceAll('ü', 'ue').replaceAll('ß', 'ss')
    .normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60).replace(/-$/, '')
}
