'use strict';

const js = require('@eslint/js');
const vitest = require('@vitest/eslint-plugin');
const prettier = require('eslint-config-prettier');
const globals = require('globals');

module.exports = [
  {
    ignores: ['coverage/**', 'docs/**', 'build/**', 'node_modules/**', 'vitest.config.mjs'],
  },
  {
    // ESLint 8 did not report unused disable comments; keep that behaviour.
    linterOptions: { reportUnusedDisableDirectives: 'off' },
  },
  js.configs.recommended,
  {
    files: ['**/*.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'script',
      globals: { ...globals.node, ...globals.es2021 },
    },
  },
  {
    files: ['tests/**/*.js'],
    plugins: { vitest },
    rules: vitest.configs.recommended.rules,
    languageOptions: { globals: vitest.environments.env.globals },
  },
  {
    // The tests loop over data tables and use a shared title style on purpose.
    files: ['tests/**/*.js'],
    rules: {
      'vitest/no-conditional-expect': 'off',
      'vitest/valid-title': 'off',
      // Async assertions (.resolves/.rejects) must be awaited or returned.
      'vitest/valid-expect': 'error',
    },
  },
  {
    // The compat runner is not a test file; it implements test/expect itself.
    files: ['tests/compat/**/*.js'],
    rules: Object.fromEntries(Object.keys(vitest.configs.recommended.rules).map((rule) => [rule, 'off'])),
  },
  prettier,
];
