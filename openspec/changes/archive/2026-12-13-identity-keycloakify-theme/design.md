# Design

## Context

- The current theme is FreeMarker: `icecream-system/identity/themes/icecream/login/` with `parent=keycloak` and `styles=css/login.css`. Because `styles` replaces the parent's CSS, only the two overridden templates get any real styling. See proposal.md (Why).
- The image is built by `icecream-system/identity/Dockerfile` on `quay.io/keycloak/keycloak:26.8`, in two stages (`kc.sh build`, then runtime with `--import-realm`).
- Both image pipelines use **`icecream-system/identity` as the Docker context**: the CI workflow (`context: ./icecream-system/identity`) and `icecream-image/Taskfile.yaml` (`path: '../icecream-system/identity'`). Code outside that folder (for example `icecream-ui/storefront`) is not visible to the build.
- Dev compose originally ran stock Keycloak and mounted `../identity/themes` plus `realm-export-local.json`. It now builds the identity image (`build: context: ../identity`) and keeps only the realm mount.
- The brand tokens come from `icecream-ui/storefront/src/global.css` and `tailwind.config.ts` (shadcn/ui, HSL CSS variables).
- Both realm exports set `loginTheme: "icecream"`. The local and dev realms differ on `rememberMe`/`resetPasswordAllowed` (on locally, off in dev).

## Goals / Non-Goals

**Goals:**
- One shared layout for every login page, so un-ejected pages are branded automatically.
- A token setup that can be checked against the storefront by comparing the two side by side.
- A reproducible image build (pinned versions and a lockfile) that the existing pipelines can run unchanged.

**Non-Goals:**
- Sharing source code with `icecream-ui/storefront` (packages, a symlinked config or a workspace link).
- Theming the account console or the emails, even though Keycloakify can do both.
- Changing dev compose services other than `identity`.
- Translations beyond what Keycloak's default messages already provide.

## Decisions

### D1: Keycloakify for the login theme
Use Keycloakify (React + Vite + TypeScript) and author the theme in TSX.
- **Why:** pages that aren't customized still render through our own `Template`, which solves the "every login page is styled" requirement without hand-styling Keycloak's default `kc*` markup. It also gives a component model close to the storefront's (React + Tailwind).
- **Alternatives:** (A) plain CSS over FreeMarker: no build step and instant feedback, but every default page needs hand-written CSS for Keycloak's own classes. (B) FreeMarker plus a Tailwind build: adds a build step without the component model. The user chose C.

### D2: Source lives inside the module, at `icecream-system/identity/theme/`
- **Why:** it stays within the existing Docker context, so neither CI nor the Taskfile needs to change.
- **Alternative:** `icecream-ui/identity-theme/` next to the storefront, sharing its Tailwind config. Rejected because the build context would have to widen to the repo root, touching both pipelines.

### D3: Tokens are copied, not shared
`theme/src/index.css` declares the same HSL CSS variables as the storefront's `global.css` (`--background`, `--foreground`, `--primary`, `--accent`, `--border`, `--input`, `--ring`, `--destructive`, `--muted`, `--radius`, …). `theme/tailwind.config.ts` maps them to the same Tailwind color names (`bg-primary`, `text-muted-foreground`, …).
- **Why:** this follows from D2. Using identical names means a class written in either project means the same thing, and drift shows up in a plain diff of the two `:root` blocks.
- **Alternative:** a shared token package. Out of reach while the context stays narrow.
- The tokens come from the storefront's current values, including its known contrast weakness (orange text on cream is about 2:1). The theme uses orange only for buttons, focus rings and large text, and uses `foreground` for links and small text. That way it meets the spec without changing the storefront's tokens.

### D4: Customize two pages, inherit the rest
Eject and redesign only `login.ftl` and `register.ftl` in `KcPage`. Every other page uses Keycloakify's default page components, rendered inside our `Template`. The `classes` mapping passed to the default pages assigns Tailwind classes to Keycloak's `kc*` class names (inputs, buttons, alerts, form groups), so the default pages pick up the token styles.
- **Why:** this is the smallest set of hand-written pages that still meets "every login page is styled". Other pages can be ejected one at a time later.
- **Disable Keycloak's default CSS** (Keycloakify's `doUseDefaultCss={false}`), so PatternFly styles don't clash with the token styles.

### D5: Fonts
Load Inter (weights 400/500/600/700) the same way as the storefront: a Google Fonts `<link>` in the theme's HTML head, with preconnect.
- **Alternative:** self-host with `@fontsource/inter`. It avoids a third-party request on the auth page, but it doesn't match the storefront's approach. This is an open question for the future, not a blocker.

### D6: Three-stage Dockerfile
1. **`theme` stage** (`maven:3.9.13-eclipse-temurin-25`, the same build image the project's Java services use, matching the system-wide Java 25 standard; Keycloakify calls `mvn` to package the jar): copy Node 22 from `node:22-bookworm-slim` (the `node` binary and `lib/node_modules` for npm/corepack). Enable corepack/pnpm, install with `--frozen-lockfile` (copying `package.json` and the lockfile first, for layer caching), copy the sources, then run `pnpm build-keycloak-theme` (`vp check --no-fmt --no-lint && vp build && keycloakify build`; see D9).
2. **`builder` stage** (`keycloak:26.8`): keep the current env (`KC_HEALTH_ENABLED`, `KC_METRICS_ENABLED`, `KC_DB=postgres`), copy `dist_keycloak/*.jar` into `/opt/keycloak/providers/`, then run `kc.sh build`.
3. **runtime stage:** unchanged from today (copy the optimized Keycloak, copy `realm-export-dev.json`, run `start --optimized --import-realm`).
- **Java version:** the Keycloak `builder`/runtime stages keep Keycloak's bundled JDK. Java 25 applies to the theme build only.
- **Alternative:** `node:22-bookworm` plus apt `openjdk-17`/`maven`. Rejected: bookworm doesn't package JDK 25, and the project standardizes on Temurin 25.
- **Single jar:** set `keycloakVersionTargets` in the Keycloakify Vite plugin so only the jar matching Keycloak 26 is produced. Then the `COPY *.jar` glob can't put two conflicting theme jars in `providers/`. Check the option's exact name and shape against the pinned Keycloakify major version.
- **Theme name:** `themeName: "icecream"` in the Keycloakify plugin config (required by the packaging requirement).
- Add a `theme/.dockerignore` entry (or a module-level `.dockerignore`) excluding `theme/node_modules` and `theme/dist*`, so local installs don't bloat the context.

### D7: Dev loop
- **Page previews:** `vp dev` renders any page with mock data (`?page=<pageId>`, `?realm=local|dev`, `?error=1`). The mocks live in `src/login/mocks.ts`, are loaded only in dev, and are never bundled into the theme.
- **Against a real server:** `pnpm start-keycloak` (Keycloakify's throwaway Keycloak in Docker).
- **Full stack:** the dev compose `identity` service builds `../identity` (tagged `icecream-identity:local`) and runs `start-dev --import-realm` with `realm-export-local.json` mounted. Rebuild after theme changes with `docker compose up -d --build identity`. Building the image (rather than mounting the jar) keeps `docker compose up` self-contained: there's no separate jar step, and no missing-file mount when the jar hasn't been built.

### D8: Brand assets: a new icon and background, hand-authored SVG
Add `theme/src/login/assets/icecream-icon.svg` and `theme/src/login/assets/background.svg`, written by hand with fills taken only from the token palette (`primary`, `accent`, `foreground`, `background`, `border`).
- **Icon:** a single scoop in `primary` with a coral `accent` drip on a cone outlined in `foreground`. It uses a square viewBox, simple shapes and no gradients, so it reads at 16px. `Template` renders it in the header before the "Icecream" wordmark (`aria-hidden`, because the wordmark already names the brand).
- **Favicon:** `Template` links the SVG icon (`<link rel="icon" type="image/svg+xml">`) plus a 32px PNG fallback exported from the same SVG and committed next to it.
- **Background:** soft scoops and sprinkles in `primary`/`accent` at about 10–15% opacity on `background`, applied as a CSS background on the page wrapper (`cover`, centered). It replaces the plain `from-primary/10 via-background to-accent/10` gradient. Because it's CSS, there's nothing for a screen reader to announce. The card keeps a solid `bg-card` and border on top of it.
- **Alternative:** simplify `readme-assets/icecream-logo.svg`. Rejected because it's a 960x540 scene in a pink/blue/yellow palette outside the tokens, too detailed to read at 16px.
- **Alternative:** keep the old orange-circles `background.svg`. Rejected because its colors (`#FB9729`/`#FF6B00`) aren't tokens, and it's deleted with `themes/`.
- Using the icon in the storefront or README is out of scope. It can happen later without redrawing anything, since both use the same palette.

### D9: Vite+ toolchain
The theme builds with Vite+ (`vite-plus` 1.10.0) through the project-local `vp` CLI. `vite.config.ts` imports `defineConfig`/`lazyPlugins` from `vite-plus` and holds the `fmt` and `lint` blocks as well as the plugins.
- **Why:** one config and one CLI for dev, build, format, lint and type check. Vite 8 / Rolldown builds the bundle in about 0.5 s, and the local jar build drops from about 43 s to about 4 s. `vp check` runs Oxfmt, type-aware Oxlint and the type check in one pass.
- **Migration path:** `vp migrate` requires Vite 7+, so Vite went 6 → 7.3.8 (and `@vitejs/plugin-react` 4.7 → 5.2, whose peer range covers Vite 8) before migrating. The migrator adds a pnpm `catalog` and an `overrides` entry, so every `vite` import (including Keycloakify's) resolves to `@voidzero-dev/vite-plus-core`.
- **Formatting:** Oxfmt replaces Prettier, configured to the storefront's Prettier style (single quotes, no semicolons, 100 columns, 2 spaces). `src/kc.gen.tsx` and the build output are excluded from formatting and linting.
- **Type checking:** the `build` script runs `vp check --no-fmt --no-lint` (Vite+'s type checker) instead of `tsc`. **`typescript` stays a dev dependency** so editors and IDE tooling keep a project-pinned TypeScript language service.
- **Keycloakify compatibility:** Keycloakify 11.16.4 builds unchanged on Vite 8 / Rolldown. The jar contents (theme name, assets, token CSS) are the same as with Vite 6.
- **Docker:** no Dockerfile change. Node 22 from `node:22-bookworm-slim` meets Vite+'s engine range (`^22.18.0`), and `pnpm install --frozen-lockfile` installs `vite-plus` like any other dev dependency. The official `ghcr.io/voidzero-dev/vite-plus` image isn't used because the theme stage also needs Maven and Java 25.
- **Alternative:** stay on plain Vite 6 with Prettier. Rejected at the user's request, in favor of a single unified toolchain.

## Risks / Trade-offs

- [Image build gets slower and heavier (Node + JDK + Maven)] → It only affects the throwaway stage. Layer caching on `package.json` and the lockfile keeps rebuilds fast when only TSX changes. The final image size barely changes (one jar).
- [Keycloakify's Maven packaging on JDK 25] → It builds a resources-only jar, so the JDK version should be irrelevant. Task 1.2 checks it locally on the system Java 25, before the Docker work.
- [Keycloakify vs Keycloak 26.8 compatibility] → Pin a Keycloakify version that officially supports 26.x. The "image build from module context" and "realm import" scenarios act as the smoke test.
- [Two jars land in `providers/` and conflict] → Use `keycloakVersionTargets` (D6). Tasks include checking that `dist_keycloak/` contains exactly one jar.
- [Tokens drift from the storefront] → Keep identical variable names (D3) and add a comment in `index.css` pointing to `icecream-ui/storefront/src/global.css` as the source of truth.
- [Keycloakify relies on Vite internals (config resolution, build output) that Vite+'s core could change] → The jar build is part of the image build, so a break fails `docker build` instead of shipping a broken theme. Pin `vite-plus` and Keycloakify, and upgrade them together.
- [Dev compose image goes stale after theme edits] → Compose only rebuilds on `--build`. The README documents `docker compose up -d --build identity`.
- [Orange-on-cream contrast] → See D3: orange is not used for small text on cream.
- [The background competes with the form] → Cap its opacity at about 15% and keep the card solid (D8). Tasks check the card's text contrast with the background in place.
- [The icon becomes a blob at 16px] → Use simple shapes with no gradients (D8). Tasks check exports at 16, 32 and 180px.

## Migration Plan

1. Add `theme/` and the new Dockerfile alongside the existing `themes/` folder. Build the image locally and check the spec scenarios against both realm exports.
2. Delete `icecream-system/identity/themes/` in the same change, once the new image is verified. A provider jar and a folder theme both named `icecream` must not ship together.
3. Rollback: revert the change. The old Dockerfile and `themes/` folder come back intact, and the realm exports never changed.

## Open Questions

- Self-host Inter (`@fontsource/inter`) instead of Google Fonts on the auth pages? This doesn't affect specs or tasks; either approach satisfies the typography requirement.
- Which Keycloakify major version to pin (latest v11.x at implementation time)? This only affects the exact config option names in D6.
