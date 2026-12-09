import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // The test files are CommonJS and use test/expect as globals.
    globals: true,
    include: ['tests/**/*.test.js'],
    coverage: {
      enabled: true,
      provider: 'v8',
      include: ['src/**/*.js'],
      reporter: ['text-summary', 'lcov'],
      reportsDirectory: './coverage',
      thresholds: {
        statements: 100,
        branches: 100,
        functions: 100,
        lines: 100,
      },
    },
  },
});
