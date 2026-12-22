export default defineEventHandler(async (event) => {
  noStore(event)
  sameOrigin(event)
  const input = await validatedBody(event, registrationInput)
  if (!await ingestForm(event, 'registration', input)) throw createError({ statusCode: 429, statusMessage: 'Too many requests' })
  setResponseStatus(event, 202)
  return { accepted: true as const }
})
