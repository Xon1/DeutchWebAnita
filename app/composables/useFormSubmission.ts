export function useFormSubmission() {
  const busy = ref(false)
  const submitted = ref(false)
  const error = ref('')
  let previous = ''
  let submissionKey = ''

  async function send(path: '/api/v1/contact' | '/api/v1/registration', values: object) {
    if (busy.value || submitted.value) return
    const fingerprint = JSON.stringify(values)
    if (fingerprint !== previous) {
      submissionKey = crypto.randomUUID()
      previous = fingerprint
    }
    busy.value = true
    error.value = ''
    try {
      await $fetch(path, { method: 'POST', body: { ...values, submissionKey } })
      submitted.value = true
    }
    catch (failure) {
      const status = (failure as { statusCode?: number }).statusCode
      error.value = status === 429
        ? 'Zu viele Anfragen. Bitte versuche es später erneut.'
        : status === 409
          ? 'Dieses Angebot ist nicht mehr verfügbar. Bitte prüfe die aktuellen Kurse.'
          : 'Deine Nachricht konnte nicht gesendet werden. Bitte versuche es erneut.'
    }
    finally {
      busy.value = false
    }
  }

  return { busy, submitted, error, send }
}
