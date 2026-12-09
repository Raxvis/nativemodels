'use strict';

const js = require('@eslint/js');
const jest = require('eslint-plugin-jest');
const prettier = require('eslint-config-prettier');
const globals = require('globals');

module.exports = [
  {
    ignores: ['coverage/**', 'docs/**', 'build/**', 'node_modules/**'],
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
    ...jest.configs['flat/recommended'],
  },
  {
    // The tests loop over data tables and use a shared title style on purpose.
    files: ['tests/**/*.js'],
    rules: {
      'jest/no-conditional-expect': 'off',
      'jest/valid-title': 'off',
    },
  },
  prettier,
];
