import type { Registration } from '#shared/platform-results'

export const adminStatuses: Record<string, string> = {
  entwurf: 'Entwurf', veroeffentlicht: 'Veröffentlicht', archiviert: 'Archiviert', offen: 'Offen',
  neu: 'Neu', in_bearbeitung: 'In Bearbeitung', kontaktiert: 'Kontaktiert', bestaetigt: 'Bestätigt', abgesagt: 'Abgesagt',
}

export function registrationName(request: Registration) {
  return [request.first_name, request.last_name].filter(Boolean).join(' ') || 'Anonymisiert'
}

export function registrationOffer(request: Registration) {
  const snapshot = request.offer_snapshot
  const source = snapshot && typeof snapshot === 'object' && !Array.isArray(snapshot) ? snapshot : {}
  const group = source.group
  return {
    title: typeof source.title === 'string' ? source.title : 'Kurs',
    group: group && typeof group === 'object' && !Array.isArray(group) && typeof group.name === 'string' ? group.name : 'Einzelunterricht',
  }
}

const dateTime = new Intl.DateTimeFormat('de-AT', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Vienna' })
export const adminDate = (value: string) => dateTime.format(new Date(value))
