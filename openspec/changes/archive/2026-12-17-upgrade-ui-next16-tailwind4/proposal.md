# Proposal

## Why

Both UIs, the storefront (`icecream-ui/storefront`) and the Keycloak login theme (`icecream-system/identity/theme`), run on Tailwind CSS 3.4 and TypeScript 5.7. The storefront also runs on Next.js 15.5. Next.js 16 removes `next lint`, and shadcn/ui and the Tailwind ecosystem now target Tailwind 4, so staying behind blocks future component and security updates. The Keycloak theme copies the storefront's design tokens verbatim, so the two UIs must move to Tailwind 4 together. Otherwise the shared theme doc (`docs/for-agent/theme.md`) would have to describe two token formats.

## What Changes

**Storefront (`icecream-ui/storefront`)**
- Next.js 15.5.9 to 16.5.0, `next-auth` 5.0.0-beta.29 to beta.32. The `--turbopack` dev flag is removed (Turbopack is the default).
- **BREAKING (tooling):** ESLint and Prettier are replaced by vite-plus 1.10.0, the version the Keycloak theme already uses (`vp lint` with Oxlint, `vp fmt` with Oxfmt, `vp check` for format, lint and type check together). Scripts become `lint: vp lint` and `format: vp fmt`, plus a new `check: vp check`. `.eslintrc.json`, `.prettierrc.json` and `.prettierignore` are deleted. Next keeps running dev, build and start.
- `next.config.js`: remove `experimental.instrumentationHook`, keep `experimental.authInterrupts`, and allow the local image host (`localhost:38012`) in development only.
- `engines.node` raised to `>=20.9.0`.
- TypeScript 5.7 to 6.0.x. Kept on 6.0 because `next build` type-checks with the project's own TypeScript, and 6.0 is the release line known to work with Next 16.5.
- Tailwind CSS 3.4 to 4.3: CSS-first config (`@import "tailwindcss"` and `@theme inline`), `@tailwindcss/postcss` replaces `tailwindcss` and `autoprefixer`, `tw-animate-css` replaces `tailwindcss-animate`, `tailwind.config.ts` deleted, and utilities renamed to their v4 names.
- Design tokens stay HSL with the same values, written as full `hsl(...)` colors instead of bare triplets.
- shadcn/ui: keep the current components (style `default`). Apply only the Tailwind 4 class renames and update `components.json` for Tailwind 4. No regeneration.
- Other libraries: minor bumps (TanStack Query, `@vercel/otel`, zod, zustand, react-hook-form, react-toastify, date-fns, STOMP, qs, react-cookie, tailwind-merge, React 19.3). Major bumps to verify: `lucide-react` 1.x, `immer` 11, `@hookform/resolvers` 7.
- Remove unused code and dependencies: `react-day-picker`, `react-icons`, `components/ui/drawer.tsx` with `vaul`, and `components/ui/carousel.tsx` with `embla-carousel-react`. Remove the legacy tooling packages: `eslint`, `eslint-config-next`, `eslint-plugin-import`, `prettier` and `@trivago/prettier-plugin-sort-imports`. `@tanstack/eslint-plugin-query` stays, loaded by Oxlint as a JS plugin.
- Fix the code flagged by `vp lint`.

**Keycloak login theme (`icecream-system/identity/theme`)**
- Tailwind CSS 3.4 to 4.3 with the same CSS-first setup, the same `hsl(...)` tokens copied verbatim from the storefront, `tailwind.config.ts` deleted, and utilities renamed to their v4 names.
- TypeScript 5.7 to 6.0.x. `lucide-react` aligned with the storefront. vite-plus stays on 1.10.0.
- The rebuilt `keycloak-theme-icecream.jar` must render every page exactly as before.

**Docs**
- `docs/for-agent/theme.md`: rewritten for Tailwind 4 and covering both UIs (stack, token format, where the tokens live, class names updated to their v4 names).
- `.agents/rules/develop-storefront-theme-and-style.md` and `.agents/rules/develop-storefront-code-structure.md`: updated to the new stack and tooling.

**Out of scope**
- Regenerating shadcn components or moving to the `new-york` style.
- Converting tokens to OKLCH, or changing any color, radius or font.
- TypeScript 7 for the project's own compiler.
- The vite-plus test runner and build for the storefront (Next keeps its own build, and there are no tests yet).
- Editor settings (for example a `.vscode` folder that sets Prettier as the formatter); the person updates their own.
- Behavior or feature changes in either UI.

## Capabilities

### New Capabilities
None.

### Modified Capabilities
None. `identity/login-theme` keeps all 11 requirements as they are: the token hex values, layout, focus ring and packaging do not change. The change opts out of spec deltas (`skip_specs: true`) because no spec-level behavior changes.

## Impact

- **Code:** `icecream-ui/storefront` (`package.json`, `next.config.js`, `postcss.config.mjs`, `tailwind.config.ts` deleted, `src/global.css`, `components.json`, `tsconfig.json`, `.eslintrc.json`, `.prettierrc.json` and `.prettierignore` deleted, a new `vite.config.ts` (format and lint config only), the vite-plus catalog added to `pnpm-workspace.yaml`, a one-time reformat by Oxfmt, about 50 class renames in `src/components/ui`, about 10 in `src/app`, 3 files with hook lint fixes, 2 unused UI files deleted). In `icecream-system/identity/theme`: `package.json`, `postcss.config.js`, `tailwind.config.ts` deleted, `src/index.css`, `tsconfig.json`, and class renames across 9 TSX files.
- **Dependencies:** listed under What Changes. Lockfiles for both projects are regenerated.
- **Runtime:** Node 20.9 or newer for the storefront (Docker already uses Node 24, and the identity build stage uses Node 22). Browser floor rises to Safari 16.4+, Chrome/Edge 111+ and Firefox 128+ for both UIs.
- **Build and CI:** the storefront `lint` and `format` scripts change and a `check` script is added; `next build` no longer lints. Any CI step that calls ESLint or Prettier for the storefront must call `pnpm check` instead. The identity image build (`icecream-system/identity/Dockerfile`) must still build from its own context.
- **Docs:** `docs/for-agent/theme.md` and two files in `.agents/rules/`.
- **Prerequisite:** a clean git working tree, because the Tailwind upgrade tool refuses to run on uncommitted changes.
