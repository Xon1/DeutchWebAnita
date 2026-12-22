import { z } from 'zod'
import type { Json } from '#shared/database.types'
import type { PlatformRpcName } from '../../../utils/platform'

const listed = ['courses', 'groups', 'requests', 'contacts'] as const

export default defineEventHandler(async (event) => {
  noStore(event)
  const method = getMethod(event)
  if (method !== 'GET') sameOrigin(event)
  const client = await requirePlatformAdmin(event)
  const [resource, first, child, second, extra] = (getRouterParam(event, 'path') ?? '').split('/')
  if (extra) throw createError({ statusCode: 404, statusMessage: 'Endpoint not found' })
  const rpc = <Name extends PlatformRpcName>(name: Name, args?: Record<string, Json | undefined>) => platformRpc(client, name, args)

  if (method === 'GET' && resource === 'overview' && !first) return rpc('admin_overview')
  if (method === 'GET' && resource === 'schedule' && !first) {
    const query = validatePlatform(z.strictObject({
      week: z.iso.date(), course: id.optional(), scope: z.enum(['all', 'upcoming', 'ongoing', 'finished']).default('all'),
    }), getQuery(event))
    return rpc('admin_schedule', { p_week: query.week, p_course: query.course, p_scope: query.scope })
  }
  if (resource === 'teacher' && !child) {
    if (method === 'GET' && !first) return rpc('admin_teacher')
    if (method === 'PUT' && !first) return rpc('save_teacher', { p: await validatedBody(event, teacherInput) })
    if (first === 'photo' && (method === 'PUT' || method === 'DELETE')) return changeTeacherMedia(event, client, method === 'DELETE')
  }

  if (method === 'GET' && (
    (listed.some(candidate => candidate === resource) && !child)
    || (resource === 'courses' && child === 'groups')
    || (resource === 'groups' && !second && (child === 'participants' || child === 'waitlist'))
  )) {
    const query = validatePlatform(adminQuery, getQuery(event))
    const groupList = resource === 'courses' && child === 'groups'
    const people = resource === 'groups' && Boolean(child)
    const page = await rpc('admin_list', {
      p_resource: groupList ? 'groups' : people ? 'requests' : resource,
      p_id: groupList ? (second ? validatePlatform(id, second) : undefined) : first && !people ? validatePlatform(id, first) : undefined,
      p_course: groupList ? validatePlatform(id, first) : query.course,
      p_group: people ? validatePlatform(id, first) : query.group,
      p_limit: query.limit, p_offset: query.offset, p_search: query.search,
      p_status: child === 'participants' ? 'bestaetigt' : query.status,
      p_waitlist: child === 'waitlist' || query.waitlist === 'true',
    })
    if ((first && !child) || (groupList && second)) {
      if (!page.items[0]) throw createError({ statusCode: 404, statusMessage: 'Record not found' })
      return page.items[0]
    }
    return page
  }

  if (resource === 'courses' && !child && ((method === 'POST' && !first) || (method === 'PUT' && first))) {
    const p = await validatedBody(event, first ? courseInput.required({ expectedUpdatedAt: true }) : courseInput)
    return rpc('save_course', { p_id: first ? validatePlatform(id, first) : null, p })
  }
  if (resource === 'courses' && child === 'groups' && ((method === 'POST' && !second) || (method === 'PUT' && second))) {
    const p = await validatedBody(event, second ? groupInput.required({ expectedUpdatedAt: true }) : groupInput)
    return rpc('save_group', { p_course: validatePlatform(id, first), p_id: second ? validatePlatform(id, second) : null, p })
  }
  if (resource === 'courses' && method === 'DELETE' && first && (!child || (child === 'groups' && second))) {
    return rpc('remove_offer', { p_course: validatePlatform(id, first), p_group: second ? validatePlatform(id, second) : null })
  }
  if (resource === 'requests' && first && !second) {
    if (method === 'PATCH' && !child) return rpc('manage_request', { p_id: validatePlatform(id, first), p: await validatedBody(event, requestChange) })
    if (method === 'POST' && child === 'anonymize') {
      return rpc('manage_request', { p_id: validatePlatform(id, first), p: { ...await validatedBody(event, expectedVersion), anonymize: true } })
    }
  }
  if (resource === 'contacts' && method === 'DELETE' && first && !child) {
    await rpc('delete_contact', { p_id: validatePlatform(id, first) })
    return sendNoContent(event, 204)
  }
  throw createError({ statusCode: 404, statusMessage: 'Endpoint not found' })
})
