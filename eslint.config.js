import js from '@eslint/js';
import globals from 'globals';

export default [
  {
    ignores: [
      'extension/sidepanel/chunks/**',
      'extension/sidepanel/app.js',
      'extension/flow/pdf-export.bundled.js',
      'extension/content/axe.min.js',
      'node_modules/**'
    ]
  },
  js.configs.recommended,
  {
    files: ['src/**/*.js', 'extension/**/*.js'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.browser,
        ...globals.webextensions,
        chrome: 'readonly'
      }
    },
    rules: {
      'no-unused-vars': ['warn', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
      'no-empty': ['warn', { allowEmptyCatch: true }],
      'no-console': 'off'
    }
  },
  {
    files: ['*.js', '*.mjs'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.node
      }
    }
  }
];
