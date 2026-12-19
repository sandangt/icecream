import { defineConfig } from 'vite-plus'

const IGNORED = ['.next/**', 'node_modules/**', 'public/**', 'next-env.d.ts', 'pnpm-lock.yaml']

export default defineConfig({
  fmt: {
    ignorePatterns: [...IGNORED, 'src/components/ui/**'],
    printWidth: 100,
    semi: false,
    singleQuote: true,
    tabWidth: 2,
    useTabs: false,
    trailingComma: 'all',
    sortImports: {
      groups: [
        'builtin',
        'external',
        ['internal', 'subpath'],
        ['parent', 'sibling', 'index'],
        'style',
        'unknown',
      ],
      internalPattern: ['@/'],
      newlinesBetween: true,
    },
  },
  lint: {
    ignorePatterns: IGNORED,
    plugins: ['eslint', 'typescript', 'unicorn', 'oxc', 'react', 'import', 'jsx-a11y', 'nextjs'],
    jsPlugins: [{ name: '@tanstack/query', specifier: '@tanstack/eslint-plugin-query' }],
    rules: {
      'react/rules-of-hooks': 'error',
      'react/exhaustive-deps': 'warn',
      'typescript/no-explicit-any': 'warn',
      'typescript/no-empty-object-type': 'off',
      'typescript/ban-ts-comment': 'off',
      '@tanstack/query/exhaustive-deps': 'error',
      '@tanstack/query/no-rest-destructuring': 'warn',
      '@tanstack/query/stable-query-client': 'error',
      '@tanstack/query/no-unstable-deps': 'error',
      '@tanstack/query/infinite-query-property-order': 'error',
      '@tanstack/query/no-void-query-fn': 'error',
      '@tanstack/query/mutation-property-order': 'error',
    },
    options: { typeAware: true, typeCheck: true },
  },
})
