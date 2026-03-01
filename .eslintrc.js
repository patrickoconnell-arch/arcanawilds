/**
 * .eslintrc.js — ESLint configuration for Arcana Wilds
 *
 * Uses the TypeScript ESLint plugin for type-aware linting.
 * Rules are intentionally lenient for a beginner project — we want
 * to catch real bugs without drowning in style warnings.
 */
module.exports = {
  root: true,
  parser: '@typescript-eslint/parser',
  parserOptions: {
    ecmaVersion: 2020,
    sourceType: 'module',
  },
  plugins: ['@typescript-eslint'],
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended',
  ],
  rules: {
    /* Warn on unused vars (allow underscore-prefixed intentional ignores) */
    '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],

    /* No 'any' type — use 'unknown' and narrow instead */
    '@typescript-eslint/no-explicit-any': 'error',

    /* Allow empty functions (common in Phaser scene stubs) */
    '@typescript-eslint/no-empty-function': 'off',

    /* Prefer const over let when variable is never reassigned */
    'prefer-const': 'warn',
  },
  env: {
    browser: true,
    es2020: true,
  },
};
