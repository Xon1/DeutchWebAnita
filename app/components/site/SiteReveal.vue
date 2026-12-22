<script setup lang="ts">
withDefaults(defineProps<{
  as?: 'div' | 'li'
  delay?: number
}>(), { as: 'div', delay: 0 })

const element = useTemplateRef<HTMLElement>('element')
const visible = ref(true)
let observer: IntersectionObserver | undefined

onMounted(() => {
  if (!element.value || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  // Keep server-rendered content and keyboard navigation visible before hydration.
  if (element.value.getBoundingClientRect().top < window.innerHeight) return
  visible.value = false
  observer = new IntersectionObserver(([entry]) => {
    if (entry?.isIntersecting) {
      visible.value = true
      observer?.disconnect()
    }
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 })
  observer.observe(element.value)
})

onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <component
    :is="as"
    ref="element"
    class="reveal"
    :data-visible="visible"
    :style="{ transitionDelay: `${delay}ms` }"
    @focusin="visible = true"
  >
    <slot />
  </component>
</template>
