export default defineEventHandler(async (event) => {
  const selected = slug.safeParse(getRouterParam(event, 'slug'))
  if (!selected.success) throw createError({ statusCode: 404, statusMessage: 'Course not found' })
  const { courses: [course] } = await loadPlatformCatalog(event, selected.data)
  if (!course) throw createError({ statusCode: 404, statusMessage: 'Course not found' })
  return { course }
})
