export interface CourseSession {
  id?: string
  weekday: number
  start: string
  end?: string | null
}

export interface CourseGroup {
  id: string
  name: string
  startDate: string
  endDate?: string | null
  capacity?: number | null
  confirmed?: number | null
  sessions: CourseSession[]
}

export interface CoursePreview {
  slug: string
  title: string
  level: string
  type: 'gruppe' | 'einzel'
  shortDescription: string
  duration?: string | null
  lessonsPerWeek?: number | null
  lessonMinutes?: number | null
  groups: CourseGroup[]
}

export interface PublicCourse extends CoursePreview {
  description: string
  maxParticipants?: number | null
  flexNote?: string | null
  price?: string | null
}

const levels = ['A1', 'A2', 'B1', 'B2', 'C1', 'Grammatik']
const weekdays = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag']

export const weekdayLabel = (day: number) => weekdays[day - 1] ?? ''
export const timeRange = (session: CourseSession) => session.end ? `${session.start}–${session.end}` : session.start
export const sortSessions = (sessions: CourseSession[]) => sessions.toSorted((a, b) => a.weekday - b.weekday || a.start.localeCompare(b.start))

export function courseFilters(courses: CoursePreview[]) {
  const filters = [
    { id: 'alle', label: 'Alle Kurse', matches: () => true },
    ...levels.map(level => ({ id: level, label: level, matches: (course: CoursePreview) => course.level === level })),
    { id: 'gruppe', label: 'Gruppenkurse', matches: (course: CoursePreview) => course.type === 'gruppe' },
    { id: 'einzel', label: 'Einzelunterricht', matches: (course: CoursePreview) => course.type === 'einzel' },
  ]
  return filters.map(filter => ({ ...filter, count: courses.filter(filter.matches).length }))
    .filter(filter => filter.id === 'alle' || filter.count > 0)
}

export function groupAvailability(group?: CourseGroup | null) {
  if (!group?.capacity) return null
  const remaining = group.capacity - (group.confirmed ?? 0)
  if (remaining <= 0) return { label: 'Warteliste', tone: 'muted' } as const
  if (remaining === 1) return { label: 'Noch 1 Platz frei', tone: 'gold' } as const
  if (remaining === 2) return { label: 'Noch 2 Plätze frei', tone: 'gold' } as const
  return { label: 'Plätze frei', tone: 'success' } as const
}

export function scheduleSummary(sessions: CourseSession[]) {
  const sorted = sortSessions(sessions)
  const first = sorted[0]
  if (!first) return 'Noch keine Unterrichtszeiten'

  if (sorted.every(session => timeRange(session) === timeRange(first))) {
    return `${sorted.map(session => weekdayLabel(session.weekday).slice(0, 2)).join(', ')} · ${timeRange(first)}`
  }
  return sorted.map(session => `${weekdayLabel(session.weekday).slice(0, 2)} ${timeRange(session)}`).join(' · ')
}

export function upcomingGroups(course: CoursePreview, from: string) {
  return course.groups.filter(group => group.startDate && group.startDate >= from)
    .sort((a, b) => a.startDate.localeCompare(b.startDate))
}

export function sortCourses<T extends CoursePreview>(courses: T[], from: string) {
  return courses.map(course => ({ course, upcoming: upcomingGroups(course, from) }))
    .sort((a, b) => (a.upcoming[0]?.startDate ?? '9999').localeCompare(b.upcoming[0]?.startDate ?? '9999'))
}

export function featuredCourses<T extends CoursePreview>(courses: T[], from: string) {
  return sortCourses(courses, from).slice(0, 3)
}

export function formatCourseDate(value: string) {
  return value.split('-').reverse().join('.')
}
