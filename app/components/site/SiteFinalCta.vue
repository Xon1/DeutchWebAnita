<template>
  <section class="pb-20 md:pb-28">
    <div class="container-page">
      <SiteReveal>
        <div class="relative overflow-hidden rounded-[2rem] border bg-gold-soft px-6 py-16 text-center sm:px-12 md:py-20">
          <div class="dotted-grid pointer-events-none absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" />
          <div class="relative mx-auto max-w-2xl">
            <p class="font-display text-sm font-bold uppercase tracking-[0.18em] text-gold-foreground">
              Los geht's
            </p>
            <h2 class="mt-4 text-balance text-3xl font-bold leading-tight text-foreground sm:text-5xl">
              Bereit, dein Deutsch zu verbessern?
            </h2>
            <p class="mt-5 text-lg text-muted-foreground">
              Starte jetzt und finde den Deutschkurs, der zu dir passt.
            </p>
            <div class="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
              <SiteButton
                to="/kurse"
                size="xl"
              >
                Kurse entdecken <UIcon
                  name="i-lucide-arrow-right"
                  class="size-4"
                />
              </SiteButton>
              <SiteButton
                to="/kontakt"
                size="xl"
                variant="outline"
              >
                Kontakt aufnehmen
              </SiteButton>
            </div>
          </div>
        </div>
      </SiteReveal>
    </div>
  </section>
</template>
