import type { MaybeRefOrGetter } from 'vue'
import type { Page, PlatformRpcResults } from '#shared/platform-results'

type Query = Record<string, string | number | undefined>

export function useAdminData<T>(path: MaybeRefOrGetter<string>, query?: MaybeRefOrGetter<Query>, enabled: MaybeRefOrGetter<boolean> = true) {
  const api = useAdminApi()
  const key = computed(() => 'admin:' + toValue(path) + ':' + JSON.stringify(toValue(query) ?? {}))
  return useAsyncData<T | null>(key, (_app, { signal }) => toValue(enabled)
    ? api<T>(toValue(path), { query: toValue(query), signal })
    : Promise.resolve(null), { server: false, lazy: true, deep: false, watch: [() => toValue(enabled)] })
}

export function useAdminApi() {
  const router = useRouter()
  return async function request<T>(path: string, options?: { method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE', body?: object, query?: Query, signal?: AbortSignal }) {
    try {
      return await $fetch<T>('/api/v1/admin/' + path, options)
    }
    catch (error) {
      const status = (error as { statusCode?: number }).statusCode
      if (status === 401 || status === 403) {
        clearNuxtData(key => key.startsWith('admin:'))
        await router.replace({ path: '/admin/login', query: { state: status === 401 ? 'expired' : 'forbidden' } })
      }
      throw error
    }
  }
}

export function useAdminList<T>(path: MaybeRefOrGetter<string>, filters: MaybeRefOrGetter<Query> = {}, limit = 20, enabled: MaybeRefOrGetter<boolean> = true) {
  const page = ref(1)
  watch(() => [toValue(path), toValue(filters)], () => {
    page.value = 1
  }, { flush: 'sync' })
  const result = useAdminData<Page<T>>(path, () => ({ ...toValue(filters), limit, offset: (page.value - 1) * limit }), enabled)
  const items = computed(() => result.data.value?.items ?? [])
  const total = computed(() => result.data.value?.total ?? 0)
  watch(total, (count) => {
    if (result.status.value === 'success') page.value = Math.min(page.value, Math.max(1, Math.ceil(count / limit)))
  })
  return { ...result, items, total, page, limit }
}

export function useAdminCommand() {
  const api = useAdminApi()
  const busy = ref(false)
  const failure = ref('')
  function errorText(error: unknown) {
    const status = (error as { statusCode?: number }).statusCode
    return status === 409
      ? 'Der Eintrag wurde geändert oder die Gruppe ist voll. Lade die aktuellen Daten und prüfe deine Änderungen.'
      : status === 422
        ? 'Bitte prüfe die Angaben. Offene Gruppen brauchen einen Beginn, Kapazität und gültige Unterrichtszeiten.'
        : 'Die Änderung konnte nicht gespeichert werden. Bitte versuche es erneut.'
  }
  async function command<T>(path: string, method: 'POST' | 'PUT' | 'PATCH' | 'DELETE', body?: object) {
    if (busy.value) return undefined
    busy.value = true
    failure.value = ''
    try {
      const result = await api<T>(path, { method, body })
      await refreshNuxtData(['admin:overview:{}', 'public-platform'])
      return { result }
    }
    catch (error) {
      failure.value = errorText(error)
      return undefined
    }
    finally { busy.value = false }
  }
  return { busy, failure, command }
}

export function useAdminOverview() {
  return useAdminData<PlatformRpcResults['admin_overview']>('overview')
}
