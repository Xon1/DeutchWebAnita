<script setup lang="ts">
const teacherProfile = await usePublicTeacher()
useSeoMeta({
  title: 'Datenschutzerklärung | Deutsch mit Anita',
  description: 'Informationen zur Verarbeitung personenbezogener Daten bei Deutsch mit Anita.',
  ogTitle: 'Datenschutzerklärung | Deutsch mit Anita',
  ogDescription: 'Wie Deutsch mit Anita mit deinen Daten umgeht.',
  ogType: 'website',
  twitterCard: 'summary',
})
</script>

<template>
  <SiteLegalPage title="Datenschutzerklärung">
    <div>
      <h2>Verantwortliche</h2>
      <p>Deutsch mit Anita, [Vollständiger Name und Anschrift], {{ teacherProfile.email }}</p>
    </div>
    <div>
      <h2>Welche Daten werden verarbeitet?</h2>
      <p>Bei einer Kursanfrage werden Vorname, Nachname, E-Mail-Adresse, Telefonnummer, Kurs und gegebenenfalls Gruppe sowie eine optionale Nachricht verarbeitet. Beim Kontaktformular werden Name, E-Mail-Adresse, Betreff und Nachricht verarbeitet.</p>
    </div>
    <div>
      <h2>Zweck</h2>
      <p>Die Daten werden ausschließlich verwendet, um deine Anfrage zu bearbeiten und mit dir Kontakt aufzunehmen.</p>
    </div>
    <div>
      <h2>Speicherdauer</h2>
      <p>[Angaben zur Speicherdauer ergänzen]</p>
    </div>
    <div>
      <h2>Deine Rechte</h2>
      <p>Du hast das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit und Widerspruch. Außerdem kannst du dich bei der Datenschutzbehörde beschweren.</p>
    </div>
  </SiteLegalPage>
</template>
