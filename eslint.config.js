import js from '@eslint/js';
import globals from 'globals';

export default [
  {
    // Only the Xalveriq site is linted. Other projects in this folder are not part of the site.
    ignores: [
      'dist/**', 'node_modules/**', 'assets/pharmacy/vendor/**',
      'sbsr-notes/**', 'download/**', 'shreya-birthday/**', 'whatsapp-posters/**', '.vercel/**', '.claude/**',
    ],
  },
  js.configs.recommended,
  {
    files: ['assets/**/*.js'],
    languageOptions: { ecmaVersion: 2022, sourceType: 'module', globals: { ...globals.browser } },
    rules: {
      'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      eqeqeq: ['error', 'smart'],
      'no-implied-eval': 'error',
      'no-new-func': 'error',
      'no-script-url': 'error',
    },
  },
  {
    files: ['scripts/**/*.mjs', 'tests/**/*.mjs', 'eslint.config.js'],
    languageOptions: { ecmaVersion: 2022, sourceType: 'module', globals: { ...globals.node } },
  },
];
