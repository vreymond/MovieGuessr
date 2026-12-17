import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    include: ['tests/**/*.test.ts'],
    // Temporary: the first tests come with the TMDB service.
    passWithNoTests: true,
  },
})
