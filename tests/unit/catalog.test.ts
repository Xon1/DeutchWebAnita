import { describe, expect, it } from 'vitest'
import { featuredCourses, formatCourseDate, scheduleSummary, type CoursePreview } from '../../shared/catalog'

const exampleCourse = (level: string, startDate?: string): CoursePreview => ({
  slug: level.toLowerCase(),
  title: level,
  level,
  type: 'gruppe',
  shortDescription: '',
  groups: startDate ? [{ id: level, name: level, startDate, sessions: [] }] : [],
})

const coursesForSorting = [
  exampleCourse('A1', '2026-12-01'),
  exampleCourse('A2', '2026-12-07'),
  exampleCourse('Grammatik', '2027-01-12'),
  exampleCourse('Sonstiges'),
]

describe('landing catalog', () => {
  it('shows only the first three courses, earliest upcoming start first', () => {
    const courses = featuredCourses(coursesForSorting, '2026-12-14')
    expect(courses.map(({ course }) => course.level)).toEqual(['Grammatik', 'A1', 'A2'])
    expect(courses.map(({ upcoming }) => upcoming[0]?.startDate)).toEqual(['2027-01-12', undefined, undefined])
  })

  it('includes starts on the selected date', () => {
    const [first] = featuredCourses(coursesForSorting, '2026-12-01')
    expect(first?.upcoming[0]?.startDate).toBe('2026-12-01')
    expect(formatCourseDate('2026-12-01')).toBe('01.12.2026')
  })

  it('groups identical times and preserves weekday order', () => {
    expect(scheduleSummary([
      { weekday: 3, start: '18:00', end: '19:30' },
      { weekday: 1, start: '18:00', end: '19:30' },
    ])).toBe('Mo, Mi · 18:00–19:30')
  })
})
