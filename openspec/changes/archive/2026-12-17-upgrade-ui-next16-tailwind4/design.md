# Design

## Context

See proposal.md (Why) for the motivation. The current state that shapes the approach:

```
  icecream-ui/storefront                      icecream-system/identity/theme
  +--------------------------------+          +--------------------------------+
  | Next 15.5 (App Router, standal.)|          | Keycloakify 11 + vite-plus     |
  | Tailwind 3.4 + tailwind.config  |          | Tailwind 3.4 + tailwind.config |
  | shadcn/ui "default", 27 ui files|          | no shadcn, 9 TSX files         |
  | src/global.css  (tokens) -------+--copy--> | src/index.css (tokens)         |
  | ESLint 9 legacy .eslintrc       |          | vite-plus 1.10 (vp fmt/lint)   |
  | Prettier + sort-imports plugin  |          |                                |
  | TS 5.7                          |          | TS 5.7                         |
  +--------------------------------+          +--------------------------------+
                 \                                    /
                  +---- docs/for-agent/theme.md -----+   (one theme doc for both)
```

- The storefront code already follows Next 15 rules: `params` and `searchParams` are awaited, there is no middleware, no parallel routes, no caching APIs and no custom webpack config. `unauthorized()` is used 6 times and depends on `experimental.authInterrupts`.
- Tokens in both UIs are bare HSL triplets (`--primary: 26 100% 66%`), read as `hsl(var(--primary))` from `tailwind.config.ts`. The Keycloak `index.css` also uses `hsl(var(--background))` directly in one component rule.
- The `identity/login-theme` spec fixes the token hex values (`#FFF9F0`, `#FF9D52`, ...). No requirement in it may change.
- No automated UI tests exist, so visual parity is checked by hand.

## Goals / Non-Goals

**Goals:**
- Zero intended visual change in either UI: same colors, spacing, radius, shadows and focus rings after the upgrade.
- One token block, in one format, copied verbatim between the two UIs.
- Every step leaves a buildable, lintable project, so each can be reviewed on its own.

**Non-Goals:**
- Fixing visual bugs found along the way (for example, the product-card zoom that has no `group` parent). Note them in the PR and fix them in a separate change, so visual diffs stay attributable.
- Adopting new Next 16 features (`cacheComponents`, `proxy.ts`, React Compiler).

## Decisions

### D1. Tokens: wrap HSL with `hsl(...)` and map them with `@theme inline`
Each variable becomes a complete color (`--primary: hsl(26 100% 66%)`). An `@theme inline` block maps `--color-primary: var(--primary)` and so on, plus `--radius-lg/md/sm` and `--font-body/headline/code`. Every color keeps its current value.
- *Alternative: OKLCH (shadcn's new default).* Rejected. The values could round and drift, which would put the `identity/login-theme` hex contract and the theme doc's hex tables at risk, with no visible benefit.
- *Alternative: keep bare triplets and write `hsl(var(--x))` in `@theme`.* Rejected. It works in v4, but it is not what shadcn's Tailwind 4 setup expects, and `var(--x)` could no longer be used directly in plain CSS.
- Plain-CSS uses such as `hsl(var(--background))` in the Keycloak `index.css` become `var(--background)`.

### D2. Dark mode stays class-based
Use `@custom-variant dark (&:is(.dark *));` to keep the current `.dark` class behavior from `darkMode: ['class']`.

### D3. Run the official tools first, then fix by hand
Run `npx @next/codemod@canary upgrade latest` (Next and its config only; it does not set up linting, which D8 replaces with vite-plus) and `npx @tailwindcss/upgrade` (in each UI), then review their changes. Fix by hand only what the tools leave: the token format (D1), the `@theme` font and radius entries, and the animation plugin swap.
- The upgrade tool needs a clean git tree. The person runs it after committing or stashing; the agent does not change git state.

### D4. shadcn: keep the current components and change only class names
The renames are `shadow-sm` to `shadow-xs`, `rounded-sm` to `rounded-xs`, bare `rounded` to `rounded-sm`, `outline-none` to `outline-hidden`, `flex-grow` to `grow`, `flex-shrink-0` to `shrink-0`, and `bg-gradient-to-*` to `bg-linear-to-*`. `components.json` keeps `style: "default"` and gets `"config": ""` for Tailwind 4. `forwardRef`, `displayName` and the per-component `@radix-ui/*` packages stay.
- *Alternative: regenerate everything (`new-york`, `data-slot`, no `forwardRef`).* Deferred to its own change, because it changes sizes (buttons 40px to 36px) and would mix a redesign into an upgrade.

### D5. Keep Tailwind 3 behavior where v4 changes the defaults
- Buttons: Tailwind 4 drops `cursor: pointer`. Add a base rule (`button:not(:disabled), [role="button"]:not(:disabled) { cursor: pointer; }`) to both UIs.
- `space-*`: Tailwind 4 changes how these margins are applied (the selector changes). The storefront has about 50 uses and the Keycloak theme 13, including inside `@apply` for `#kc-content` lists. Check each by eye; switch to `flex flex-col gap-*` only where the layout actually changes.
- Bare `ring` changes from 3px to 1px. Search turned up about 2 bare uses in the Keycloak theme; make them `ring-3` to keep the current width.
- Default border color becomes `currentColor`. The existing base rule `* { @apply border-border; }` already covers it; keep it in both UIs.
- `hover:` only applies on devices that can hover. Accept this; the storefront has no hover-only behavior on touch.

### D6. Animation: `tw-animate-css`
Replace the `tailwindcss-animate` plugin with `@import "tw-animate-css";`. The 88 `animate-in/out`, `fade-*`, `zoom-*` and `slide-*` classes keep their names. The unused accordion keyframes from `tailwind.config.ts` are dropped (no accordion component exists).

### D7. Build integration per UI
- Storefront: `@tailwindcss/postcss` in `postcss.config.mjs`; remove `autoprefixer`.
- Keycloak theme: keep PostCSS (`@tailwindcss/postcss`) instead of `@tailwindcss/vite`. The theme builds with vite-plus (`vp`) on a Vite 8 fork, and PostCSS works the same with any bundler. That avoids depending on the Tailwind Vite plugin supporting vite-plus.
- Delete both `tailwind.config.ts` files and remove `tailwind.config.ts` from the Keycloak `tsconfig.json` `include` list.

### D8. Tooling: vite-plus for format, lint and check; Next for dev and build
Both UIs use vite-plus 1.10.0 (Vite core `npm:@voidzero-dev/vite-plus-core@8.4.2000`), the Keycloak theme's current version, pinned through a pnpm catalog with the `vite` override. The storefront copies the Keycloak theme's catalog entries exactly. 1.11.0 was skipped because it was newer than pnpm's one-day minimum release age when implementation started; moving to it later is a separate step for both UIs together. The storefront gets a `vite.config.ts` that holds only `fmt` and `lint` settings, modeled on the Keycloak theme's file. Next ignores it and keeps `next dev`, `next build` and `next start`.

```
  pnpm format --> vp fmt   (Oxfmt)
  pnpm lint   --> vp lint  (Oxlint)
  pnpm check  --> vp check (fmt check + lint + type check)
  pnpm build  --> next build (type-checks with the project's TypeScript 6.0)
```

- **Format:** keep today's Prettier style: `printWidth: 100`, `semi: false`, `singleQuote: true`, `tabWidth: 2`, `useTabs: false`. Import sorting replaces `@trivago/prettier-plugin-sort-imports` with the same groups (built-ins, third-party, `@/`, relative), a blank line between groups, and sorted specifiers. Ignore `src/components/ui/**` (as `.prettierignore` does today), `.next/**` and `public/**`. Because the formatter now sorts imports, `vp check` fails on wrongly ordered imports, which replaces the ESLint `import/order` rule.
- **Lint:** Oxlint's built-in `nextjs`, `react`, `react-hooks`, `typescript` and `import` plugins, covering the old `next/core-web-vitals` and `next/typescript` presets. Keep the current rule overrides: `typescript/no-explicit-any: warn`, and `no-empty-object-type` and `ban-ts-comment` off. Load `@tanstack/eslint-plugin-query` through `jsPlugins`. Turn on type-aware linting as the Keycloak theme does.
- **TypeScript:** pin `typescript` to `~6.0.3` in both UIs. `next build` uses it; `vp check` uses its bundled checker (tsrs 7.1).
- Fix lint errors in code, not by turning rules off.
- *Alternative: ESLint 9 flat config with `eslint-config-next` 16 (the earlier plan).* Rejected so both UIs use one toolchain and one set of formatting rules, and because Next 16 no longer runs lint itself.
- *Alternative: keep Prettier and use Oxlint only.* Rejected for the same reason; the Keycloak theme already formats with Oxfmt in the storefront's style.

### D9. Next config
- Remove `experimental.instrumentationHook`, since instrumentation is stable.
- Keep `experimental.authInterrupts`.
- Set `images.dangerouslyAllowLocalIP` only when `NODE_ENV !== 'production'`, so the `http://localhost:38012` remote pattern keeps working in development and stays blocked in production.
- Accept the new image defaults (cache time 4h, `qualities: [75]`, no `16` size). The code passes no `quality` props.

### D10. One theme doc, two consumers
`docs/for-agent/theme.md` names `icecream-ui/storefront/src/global.css` as the token source and `icecream-system/identity/theme/src/index.css` as a verbatim copy. It documents the Tailwind 4 setup shared by both (`@import "tailwindcss"`, `tw-animate-css` storefront-only, `@custom-variant dark`, `@theme inline`), tokens as `hsl(...)` values with their hex equivalents, and class examples with their v4 names. The two `.agents/rules/` files are updated in the same step, so no doc describes Tailwind 3, `tailwind.config.ts`, `next lint`, ESLint or Prettier.

## Risks / Trade-offs

- [The upgrade tool misses or misreads a class, which shows as subtle visual drift] → Take before and after screenshots of each storefront page and each Keycloak page (login, register, reset password, OTP, error, info) at 375px and 1280px, and compare them.
- [`lucide-react` 1.x drops the old alias names in use (`AlertTriangle`, `CheckCircle`, `Edit`, `Home`, `Loader2Icon`, ...)] → Rename to the current names. TypeScript reports every missing export, so none are missed.
- [`@hookform/resolvers` 7 or `immer` 11 change their APIs] → Each touches 1–3 files. If a fix grows past a small change, pin the previous major and note it as follow-up.
- [TypeScript 6 changes defaults (for example, `@types` packages are no longer picked up automatically)] → Run `tsc --noEmit` in both UIs and add `"types": ["node"]` if needed. vite-plus type-aware lint (`typeCheck: true`) must also accept TypeScript 6. If it doesn't, keep the Keycloak theme on TypeScript 5.x and record why.
- [Oxlint has the classic React Hooks rules but not the React-Compiler ones (for example "no setState in an effect")] → Accepted. If they are wanted later, load `eslint-plugin-react-hooks` v7 as an Oxlint JS plugin in a separate change.
- [`vp check` (tsrs 7.1) and `next build` (TypeScript 6.0) disagree on a type error] → Treat `next build` as the authority: turn off the vite-plus type check and add a `typecheck: tsc --noEmit` script.
- [A `vite.config.ts` inside a Next project confuses Next or the TypeScript `include`] → Next does not read it; verify that `next build` passes with the file present.
- [The first Oxfmt run reformats many files and hides real changes in review] → Commit the first `vp fmt` on its own inside group 1, so reviewers can skip it.
- [An Oxlint JS plugin (TanStack Query) fails to load] → Drop that plugin and record it in the PR. Its rules are advisory.
- [`next-auth` is still a beta] → beta.32 declares Next 16 support. Test sign-in, sign-out, session refresh and the `unauthorized()` pages by hand against Keycloak.
- [Turbopack becomes the production bundler] → Build the standalone Docker image and smoke-test it. If something breaks, fall back to `next build --webpack` for now.
- [Browser floor rises (Safari 16.4+, Chrome 111+)] → Accepted for this project. Record it in the theme doc.

## Migration Plan

Order, with each step building and linting on its own:

```
  [0] clean git tree (person)
        |
        v
  [1] storefront: Next 16 + TS 6 + libs + vite-plus        (no visual change)
        |
        v
  [2] storefront: Tailwind 4 + tokens + class renames      (visual check)
        |
        v
  [3] keycloak theme: Tailwind 4 + TS 6, tokens copied from [2]   (visual check, jar rebuilt)
        |
        v
  [4] docs: theme.md + .agents/rules/*
```

Suggested PRs: [1] alone, then [2]+[3] together (the token copies must match), then [4] (or fold [4] into the [2]+[3] PR).
Rollback: revert the PR. There is no data or API migration, and the Keycloak jar rebuilds from the reverted source.
