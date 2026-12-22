export const teacherProfile = {
  teacherName: 'Anita',
  brandName: 'Deutsch mit Anita',
  email: 'deutschmitanita@outlook.com',
  intro: 'Ich helfe dir, Deutsch zu lernen – persönlich und Schritt für Schritt.',
}

export const siteNavigation = [
  { to: '/', label: 'Startseite' },
  { to: '/kurse', label: 'Kurse' },
  { to: '/ueber-mich', label: 'Über mich' },
  { to: '/faq', label: 'FAQ' },
  { to: '/kontakt', label: 'Kontakt' },
] as const

export const FAQ = [
  {
    q: 'Muss ich schon Deutsch können, um mit dem Kurs zu starten?',
    a: 'Das hängt vom Kurs ab. Ein A1-Anfängerkurs ist für den Einstieg geeignet. Mein Grammatikkurs richtet sich besonders an Lernende, die Grundlagen wiederholen oder vertiefen möchten.',
  },
  {
    q: 'Wie lange dauert der Einzelunterricht für Frauen?',
    a: 'Der Einzelunterricht ist flexibel. Eine Unterrichtseinheit dauert 60 Minuten, und wir können den Unterricht an deine Bedürfnisse anpassen.',
  },
  {
    q: 'Muss ich ein spezielles Buch kaufen?',
    a: 'Nein, ich stelle dir die benötigten Lernmaterialien zur Verfügung. Ein Notizbuch für deine eigenen Notizen kann hilfreich sein.',
  },
  {
    q: 'Wie kann ich den Kurs bezahlen?',
    a: 'Die Bezahlung ist per Überweisung möglich. Die Zahlungsinformationen erhältst du nach der Anmeldung.',
  },
  {
    q: 'Wie lange dauert der Grammatikkurs?',
    a: 'Der Grammatikkurs dauert in der Regel fünf bis sechs Wochen und findet zweimal pro Woche statt.',
  },
]
