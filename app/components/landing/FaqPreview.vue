<template>
  <section class="py-20 md:py-28">
    <div class="container-page grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
      <SiteReveal>
        <SiteSectionHeading
          eyebrow="Häufige Fragen"
          title="Gut zu wissen."
          description="Hier findest du Antworten auf die wichtigsten Fragen rund um meine Kurse."
        />
        <SiteButton
          to="/faq"
          variant="outline"
          size="lg"
          class="mt-8"
        >
          Alle Fragen ansehen <UIcon
            name="i-lucide-arrow-right"
            class="size-4"
          />
        </SiteButton>
      </SiteReveal>
      <SiteReveal :delay="100">
        <SiteFaqList :limit="3" />
      </SiteReveal>
    </div>
  </section>
</template>
