import type { Database, Json } from './database.types'

export type PlatformRpcName = keyof Database['api']['Functions']

type PlatformRow<T extends keyof Database['app_private']['Tables']> = Database['app_private']['Tables'][T]['Row']
export type Course = PlatformRow<'courses'>
type Group = PlatformRow<'course_groups'>
type Session = PlatformRow<'group_sessions'>
export type Registration = Omit<PlatformRow<'registration_requests'>, 'submission_key'>
export type Contact = Omit<PlatformRow<'contact_messages'>, 'submission_key'>
export type Teacher = PlatformRow<'teacher_profile'>
export type Page<T> = { items: T[], total: number }

export type PlatformRpcResults = {
  admin_list: Page<Course | (Group & { course_title: string, confirmed: number, sessions: Session[] }) | Registration | Contact>
  admin_overview: {
    publishedCourses: number
    draftCourses: number
    upcomingGroups: number
    newRequests: number
    confirmed: number
    totalRequests: number
    contacts: number
    recentRequests: Registration[]
    nextStarts: (Pick<Group, 'id' | 'course_id' | 'name' | 'starts_on'> & { title: string })[]
    byCourse: (Pick<Course, 'id' | 'title'> & { requested: number, confirmed: number })[]
  }
  admin_schedule: {
    week: string
    items: (Pick<Session, 'id' | 'group_id' | 'starts_at' | 'ends_at'> & {
      day: string
      course_id: string
      title: string
      name: string
      overlap: boolean
    })[]
  }
  admin_teacher: Teacher
  delete_contact: undefined
  is_admin: boolean
  manage_request: Registration
  public_catalog: Json
  remove_offer: { archived: boolean }
  save_course: Course
  save_group: Group & { sessions: Session[] }
  save_teacher: Teacher
}
