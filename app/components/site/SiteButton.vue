<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'

withDefaults(defineProps<{
  to?: RouteLocationRaw
  size?: 'default' | 'lg' | 'xl' | 'icon'
  variant?: 'solid' | 'outline' | 'gold'
}>(), { size: 'default', variant: 'solid' })

const sizes = {
  default: 'h-9 px-4 py-2',
  lg: 'h-11 px-6 text-[0.9375rem]',
  xl: 'h-12 px-7 text-[0.9375rem]',
  icon: 'size-9',
}
const variants = {
  solid: 'bg-primary text-primary-foreground shadow-soft hover:bg-primary-deep hover:shadow-lift hover:-translate-y-px',
  outline: 'border border-input bg-card text-foreground shadow-soft hover:border-primary/30 hover:text-primary',
  gold: 'bg-gold text-gold-foreground shadow-soft hover:brightness-[1.04] hover:shadow-lift hover:-translate-y-px',
}
</script>

<template>
  <ULink
    :to="to"
    :class="[
      'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-medium cursor-pointer transition-all duration-200 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
      sizes[size],
      variants[variant],
    ]"
  >
    <slot />
  </ULink>
</template>
