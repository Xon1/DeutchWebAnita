<template>
  <main class="auth-workspace min-h-screen bg-background text-foreground">
    <slot />
  </main>
</template>

<style scoped>
.auth-workspace {
  --background: oklch(0.979 0.003 175);
  --foreground: oklch(0.27 0.015 175);
  --primary: oklch(0.4 0.065 177);
  --primary-deep: oklch(0.3 0.04 177);
  --border: oklch(0.915 0.008 175);
  --input: var(--border);
  --radius: 0.5rem;
}
</style>
