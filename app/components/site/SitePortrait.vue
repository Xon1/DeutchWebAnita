<script setup lang="ts">
const teacherProfile = await usePublicTeacher()
</script>

<template>
  <div
    :role="teacherProfile.photoUrl ? undefined : 'img'"
    :aria-label="teacherProfile.photoUrl ? undefined : `Platzhalter für das Porträt von ${teacherProfile.teacherName}`"
    class="relative overflow-hidden bg-portrait"
  >
    <img
      v-if="teacherProfile.photoUrl"
      :src="teacherProfile.photoUrl"
      :alt="teacherProfile.teacherName"
      class="absolute inset-0 size-full object-cover"
      loading="lazy"
    >
    <template v-else>
      <div class="dotted-grid absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />
      <svg
        viewBox="0 0 200 240"
        class="absolute inset-x-0 bottom-0 mx-auto h-[82%] w-auto text-primary/[0.09]"
        aria-hidden="true"
      >
        <circle
          cx="100"
          cy="78"
          r="44"
          fill="currentColor"
        />
        <path
          d="M18 240c0-52 37-88 82-88s82 36 82 88z"
          fill="currentColor"
        />
      </svg>
      <div class="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span class="font-display text-[5.5rem] font-bold leading-none text-primary/80">{{ teacherProfile.teacherName.charAt(0) }}</span>
        <span class="mt-4 inline-flex items-center gap-1.5 rounded-full border border-primary/10 bg-card/80 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur">
          <UIcon
            name="i-lucide-camera"
            class="size-3.5"
          /> Porträt folgt
        </span>
      </div>
    </template>
  </div>
</template>
