export default defineEventHandler(async event => (await loadPlatformCatalog(event)).profile)
