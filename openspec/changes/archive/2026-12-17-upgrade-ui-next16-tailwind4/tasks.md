# Tasks

## 0. Prerequisites

- [x] 0.1 Confirm with the person that the git working tree is clean (they commit or stash `.agents/rules/` and other work; the agent does not change git state), and verify with `git status --short` that it prints nothing
- [x] 0.2 Capture baseline screenshots of the storefront pages (home, products with filters, product detail with reviews, cart, checkout, order confirmation, profile, addresses, not-found, error) and of the Keycloak pages (login, register, reset password, OTP, info, error) at 375px and 1280px, and verify the files are saved under the scratchpad for later comparison

## 1. Storefront: Next.js 16, TypeScript 6, libraries, lint

- [x] 1.1 In `icecream-ui/storefront/package.json`, bump `next` to `16.5.0`, `next-auth` to `5.0.0-beta.32` and `typescript` to `~6.0.3`, and set `engines.node` to `>=20.9.0`; verify that `pnpm install` succeeds without peer-dependency errors
- [x] 1.2 Bump the minor-version libraries (TanStack Query and devtools, `@vercel/otel` 2.3, zod, zustand, react-hook-form, react-toastify, date-fns, `@stomp/stompjs`, qs, react-cookie, tailwind-merge, react/react-dom 19.3, `@types/*`); verify with `pnpm install` and `pnpm exec tsc --noEmit`
- [x] 1.3 Delete the unused `src/components/ui/drawer.tsx` and `src/components/ui/carousel.tsx`, and remove `vaul`, `embla-carousel-react`, `react-day-picker` and `react-icons`; verify that `grep -r` finds no imports of them and `tsc --noEmit` passes
- [x] 1.4 Bump `lucide-react` to 1.x and rename any icons that no longer exist (for example `AlertTriangle`, `CheckCircle`, `Edit`, `Home`, `Loader2Icon`); verify that `tsc --noEmit` reports no missing exports
- [x] 1.5 Bump `immer` to 11 (`hooks/states/index.ts`) and `@hookform/resolvers` to 7 (3 forms); verify with `tsc --noEmit` and by submitting the profile and address forms by hand (validation errors still show)
- [x] 1.6 Run `npx @next/codemod@canary upgrade latest` and review its changes; verify that `--turbopack` is gone from the `dev` script and no unexpected files changed (`git diff --stat`)
- [x] 1.7 Update `next.config.js`: remove `experimental.instrumentationHook`, keep `experimental.authInterrupts`, and set `images.dangerouslyAllowLocalIP` only outside production (design D9); verify that `pnpm build` succeeds and a product image from `localhost:38012` loads in `pnpm dev`
- [x] 1.8 Add vite-plus 1.10.0 to the storefront (catalog entries `vite-plus: 1.10.0` and `vite: npm:@voidzero-dev/vite-plus-core@8.4.2000` and the `vite@*` override in `pnpm-workspace.yaml`, as in the Keycloak theme) and create `vite.config.ts` with the `fmt` and `lint` settings from design D8 (Prettier-equivalent style, import sorting groups, `src/components/ui/**` ignored, built-in plugins, rule overrides, TanStack Query as a JS plugin); verify that `pnpm exec vp --version` prints 1.10.0 and `pnpm build` still passes with `vite.config.ts` present
- [x] 1.9 Remove ESLint and Prettier: uninstall `eslint`, `eslint-config-next`, `eslint-plugin-import`, `prettier` and `@trivago/prettier-plugin-sort-imports`, delete `.eslintrc.json`, `.prettierrc.json` and `.prettierignore`, and set the scripts to `lint: vp lint`, `format: vp fmt` and `check: vp check`; verify that `grep -i "eslint\|prettier"` finds nothing in `package.json` except `@tanstack/eslint-plugin-query`, and no legacy config files remain
- [ ] 1.10 Run `pnpm format` once and commit the result on its own, so reviewers can skip it; verify that `pnpm check` passes on format, and that swapping two imports by hand makes `pnpm check` fail
- [x] 1.11 Fix the errors `pnpm lint` reports, without turning rules off; verify that `pnpm lint` reports no errors. If `vp check` and `tsc --noEmit` disagree on types, follow the fallback in design (Risks) and add a `typecheck` script
- [x] 1.12 Check that TypeScript 6 still loads the Node types (add `"types": ["node"]` to `tsconfig.json` only if needed) and raise `target` to `ES2017`; verify that `tsc --noEmit` passes
- [x] 1.13 Update `.agents/rules/develop-storefront-code-structure.md` (Stack, tooling as `vp fmt` / `vp lint` / `vp check` with `vite.config.ts`, dependency list, removed `drawer` and `carousel`); verify that it no longer mentions Next 15, `next lint`, `.eslintrc.json`, ESLint, Prettier, TypeScript 5.7 or the removed libraries
- [x] 1.14 Smoke-test group 1: build the standalone Docker image and run it, then check sign-in and sign-out through Keycloak, an `unauthorized()` page, cart, checkout and live notifications; verify that each works and the pages look the same as the baseline screenshots

## 2. Storefront: Tailwind CSS 4.3 and shadcn/ui

- [x] 2.1 Run `npx @tailwindcss/upgrade` in `icecream-ui/storefront` and review its changes; verify that `tailwindcss` is `4.3.x`, `postcss.config.mjs` uses `@tailwindcss/postcss`, `autoprefixer` is removed, and `src/global.css` starts with `@import "tailwindcss"`
- [x] 2.2 Convert the tokens in `src/global.css` to `hsl(...)` values (same numbers) for `:root` and `.dark`, add the `@theme inline` block (colors including `success`, chart and sidebar, radius, `font-body`/`font-headline`/`font-code`) and `@custom-variant dark`; verify that a computed-style check of `--primary` gives `rgb(255, 157, 82)` (`#FF9D52`) and `--background` gives `rgb(255, 249, 240)` (`#FFF9F0`)
- [x] 2.3 Replace `tailwindcss-animate` with `tw-animate-css` (`@import` in `global.css`), and delete `tailwind.config.ts`; verify that dialog, dropdown, select and sheet still animate open and closed
- [x] 2.4 Check the class renames in `src/components/ui` and `src/app` (`shadow-xs`, `rounded-xs`/`rounded-sm`, `outline-hidden`, `grow`, `shrink-0`, `bg-linear-to-r`); verify that `grep` finds none of the old class names left
- [x] 2.5 Add the base `cursor: pointer` rule for buttons (design D5) and keep `* { @apply border-border }`; verify by hand that buttons show a pointer and borders keep the warm border color
- [x] 2.6 Update `components.json` for Tailwind 4 (`tailwind.config: ""`, `style` stays `default`); verify that `npx shadcn@latest add button --dry-run` (or `diff`) runs without config errors and no component files change
- [x] 2.7 Compare every storefront page against the baseline screenshots (paying attention to the ~50 `space-*` uses, focus rings, shadows and the hero gradient), and fix any drift without making unrelated visual changes; verify that the screenshots match
- [x] 2.8 Update `.agents/rules/develop-storefront-theme-and-style.md` and the storefront parts of `docs/for-agent/theme.md` (stack, Tailwind 4 setup, `hsl(...)` tokens with hex equivalents, class examples with v4 names, browser floor); verify that neither file mentions Tailwind 3, `tailwind.config.ts`, `tailwindcss-animate` or old class names such as `shadow-sm` or `flex-grow`
- [x] 2.9 Verify the whole storefront: `pnpm check` (format, lint and type check) and `pnpm build` both pass

## 3. Keycloak login theme: Tailwind CSS 4.3 and TypeScript 6

- [x] 3.1 In `icecream-system/identity/theme`, bump `typescript` to `~6.0.3` and `lucide-react` to the same version as the storefront (vite-plus stays on 1.10.0); verify that `pnpm install` succeeds, `vp check` passes and `vp fmt` produces no diff (if vite-plus type-aware lint rejects TypeScript 6, stay on 5.x and record why in the PR)
- [x] 3.2 Run `npx @tailwindcss/upgrade` and keep PostCSS (`@tailwindcss/postcss`, no `autoprefixer`) as in design D7; verify that `postcss.config.js` and `src/index.css` use the Tailwind 4 setup
- [x] 3.3 Replace the `:root` and `.dark` blocks in `src/index.css` with a verbatim copy from the storefront's `global.css`, add the same `@theme inline` block and `@custom-variant dark`, change `hsl(var(--background))` to `var(--background)`, delete `tailwind.config.ts`, and remove it from `tsconfig.json` `include`; verify with `diff` that the token blocks are identical
- [x] 3.4 Check the class renames in the 9 TSX files and in the `@apply` rules (`rounded-xs`/`rounded-sm`, `outline-hidden`, bare `ring` to `ring-3`), and add the button `cursor: pointer` rule; verify that `grep` finds none of the old class names left
- [x] 3.5 Check the rules outside `@layer` for Keycloakify's default pages (`#kc-error-message`, `#kc-content` links and lists) and the `.ic-icon` mask icons; verify on the error, info and update-password pages that they still apply
- [x] 3.6 Run `pnpm build-keycloak-theme`, start Keycloak (`pnpm start-keycloak`) and compare every login page against the baseline screenshots; verify that the `identity/login-theme` requirements still hold (tokens, focus ring, field errors, no horizontal scroll at 320px)
- [x] 3.7 Add the Keycloak theme to `docs/for-agent/theme.md` (token source and verbatim-copy rule, PostCSS setup, theme-specific notes such as the `#kc-*` overrides); verify that the doc names both `src/global.css` and `identity/theme/src/index.css` and describes one token format
- [x] 3.8 Build the identity image from `icecream-system/identity` and verify that it builds from that context alone and that the realm serves the `icecream` login theme

## 4. Integration check

- [x] 4.1 With both UIs running against the same Keycloak, go from storefront sign-in to the Keycloak login page and back; verify that colors, font, radius and focus ring match on both sides
- [x] 4.2 Run `openspec validate upgrade-ui-next16-tailwind4` and verify that it passes

## Workflow follow-up

- Suggested PRs: group 1 alone; groups 2 and 3 together (the token copies must match).
- Note the product-card zoom bug (`group-hover` without a `group` parent) as a separate follow-up change.
- Archive the change after review and merge.
