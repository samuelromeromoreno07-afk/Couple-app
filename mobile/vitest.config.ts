import { defineConfig } from 'vitest/config';

// Vitest: lógica pura del juego. Las pantallas se prueban con Jest (jest-expo).
export default defineConfig({
  test: { include: ['src/game/**/*.test.ts', 'src/data/__tests__/*.test.ts'] },
});
