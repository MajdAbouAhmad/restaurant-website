import js from '@eslint/js';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import globals from 'globals';
import tseslint from 'typescript-eslint';

/*
 * react-hooks v7's `recommended` preset bundles the React Compiler rules
 * (set-state-in-effect, preserve-manual-memoization, refs, …). Those rules
 * assume the React Compiler is enabled at build time, which this project does
 * not use, so they report false positives on valid patterns such as opening a
 * dialog from a URL parameter. We keep the two rules that are always correct.
 */
const rulesOfHooks = reactHooks.configs.recommended.rules['react-hooks/rules-of-hooks'];
const exhaustiveDeps = reactHooks.configs.recommended.rules['react-hooks/exhaustive-deps'];

export default tseslint.config(
  { ignores: ['dist', 'node_modules', 'archive', 'coverage'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
      'jsx-a11y': jsxA11y,
    },
    languageOptions: {
      globals: { ...globals.browser },
    },
    rules: {
      'react-hooks/rules-of-hooks': rulesOfHooks,
      'react-hooks/exhaustive-deps': exhaustiveDeps,
      ...jsxA11y.configs.recommended.rules,
      'react-refresh/only-export-components': 'off',
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
    },
  },
  {
    files: ['scripts/**/*.mjs'],
    languageOptions: {
      globals: { ...globals.node },
    },
  },
);
