<script setup lang="ts">
const teacherProfile = await usePublicTeacher()
useSeoMeta({
  title: 'Impressum | Deutsch mit Anita',
  description: 'Impressum und Angaben gemäß Offenlegungspflicht für Deutsch mit Anita.',
  ogTitle: 'Impressum | Deutsch mit Anita',
  ogDescription: 'Rechtliche Angaben zu Deutsch mit Anita.',
  ogType: 'website',
  twitterCard: 'summary',
})
</script>

<template>
  <SiteLegalPage title="Impressum">
    <div>
      <h2>Angaben zur Anbieterin</h2>
      <p>Deutsch mit Anita<br>[Vollständiger Name]<br>[Straße und Hausnummer]<br>[PLZ Ort], Österreich</p>
    </div>
    <div>
      <h2>Kontakt</h2>
      <p>E-Mail: {{ teacherProfile.email }}</p>
    </div>
    <div>
      <h2>Unternehmensgegenstand</h2>
      <p>Sprachunterricht – Deutsch als Fremd- und Zweitsprache.</p>
    </div>
    <div>
      <h2>Weitere Angaben</h2>
      <p>[Gewerbebehörde, Kammerzugehörigkeit, UID-Nummer – falls zutreffend]</p>
    </div>
  </SiteLegalPage>
</template>
