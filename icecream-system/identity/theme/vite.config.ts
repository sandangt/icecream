import react from '@vitejs/plugin-react'
import { keycloakify } from 'keycloakify/vite-plugin'
import { defineConfig, lazyPlugins } from 'vite-plus'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  fmt: {
    ignorePatterns: ['dist/**', 'dist_keycloak/**', 'src/kc.gen.tsx'],
    singleQuote: true,
    sortPackageJson: true,
    trailingComma: 'all',
    semi: false,
    printWidth: 120,
    tabWidth: 2,
    useTabs: false,
  },
  lint: {
    ignorePatterns: ['dist/**', 'dist_keycloak/**', 'src/kc.gen.tsx'],
    jsPlugins: [{ name: 'vite-plus', specifier: 'vite-plus/oxlint-plugin' }],
    rules: { 'vite-plus/prefer-vite-plus-imports': 'error' },
    options: { typeAware: true, typeCheck: true },
  },
  plugins: lazyPlugins(() => [
    react(),
    keycloakify({
      themeName: 'icecream',
      accountThemeImplementation: 'none',
      keycloakVersionTargets: {
        '22-to-25': false,
        'all-other-versions': 'keycloak-theme-icecream.jar',
      },
    }),
  ]),
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
})
