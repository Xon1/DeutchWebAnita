import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt({
  ignores: ['**/.verification/**', '**/playwright-report/**', '**/test-results/**', 'shared/database.types.ts'],
})
