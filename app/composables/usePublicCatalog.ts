import { teacherProfile } from '~/data/landing'

export function usePublicPlatform() {
  return useFetch('/api/v1/catalog', { key: 'public-platform', deep: false, lazy: true })
}

export async function usePublicCatalog() {
  const result = await usePublicPlatform()
  return { ...result, data: computed(() => result.data.value?.courses ?? []) }
}

export async function usePublicTeacher() {
  const { data } = await usePublicPlatform()
  return computed(() => {
    const profile = data.value?.profile
    return profile
      ? {
          teacherName: profile.teacher_name,
          brandName: profile.brand_name,
          email: profile.public_email,
          intro: profile.intro,
          photoUrl: profile.photoUrl,
        }
      : { ...teacherProfile, photoUrl: null }
  })
}

export function useCatalogDate() {
  return useState('catalog-date', () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Vienna' }).format(new Date()))
}
