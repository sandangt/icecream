# Proposal

## Why

The Keycloak login theme in `icecream-system/identity` doesn't look like the rest of the project. It uses a blue title, green buttons, the Muli font and fixed pixel layouts, while the storefront uses a cream background, an orange primary, a coral accent and Inter. Only `login.ftl` and `register.ftl` are customized. Every other Keycloak login page (reset password, update password, verify email, OTP, error and others) renders almost unstyled, because `theme.properties` replaces Keycloak's default CSS with a stylesheet that only covers two pages. Users moving between the storefront and sign-in see what looks like a different product. Some pages also look broken, and nothing works on mobile.

## What Changes

- Replace the hand-written FreeMarker login theme with a **Keycloakify** (React + Tailwind) theme, built with **Vite+** (`vite-plus` 1.10.0: Vite 8 / Rolldown, Oxlint, Oxfmt). Its source lives in `icecream-system/identity/theme/`.
- Give every login page the storefront's look: the same color tokens (copied into the theme's Tailwind config), Inter, `rounded-md`/`rounded-lg` corners, soft shadows and the orange focus ring.
- Redesign the login and register pages. All other login pages render through one shared, styled Template, so no page is unstyled.
- Make the pages work on phones (viewport meta, fluid widths) and fix the markup problems: labelled inputs, a real register link instead of `<input>` nested in `<a>`, errors shown next to each field, and an alert banner that sits in the normal page flow.
- Show "Remember me" and "Forgot password?" on login whenever the realm turns those features on.
- Add a new icecream icon (shown in the header next to the wordmark and used as the favicon) and a decorative background. Both are drawn only in the storefront's color tokens and replace the old orange-circles wallpaper.
- Rewrite `icecream-system/identity/Dockerfile` as a multi-stage build. A Node + Maven stage builds the theme jar, then a Keycloak stage copies it into `providers/` and runs `kc.sh build`, then a runtime stage starts Keycloak as today.
- Point the dev compose `identity` service (`icecream-system/dev-composes/compose.yml`) at this image (`build: context: ../identity`) instead of mounting the removed `themes/` folder.

Out of scope: the email theme (`emailTheme: keycloak`), the account console (`accountTheme: keycloak.v3`), changes to the Docker build context, CI workflow or Taskfile, dev compose services other than `identity`, and using the new icon in the storefront or the README (`readme-assets/icecream-logo.svg` stays as is).

## Capabilities

### New Capabilities
- `identity/login-theme`: what every Keycloak login page looks like and how it behaves: brand consistency with the storefront, the brand mark and decorative background, which pages are covered, the redesigned login and register forms, mobile layout, accessibility of the form fields, and how the theme is packaged into the identity image.

### Modified Capabilities
<!-- None: no specs exist yet. -->

## Impact

- **Code:** new `icecream-system/identity/theme/` (Keycloakify project, including new SVG/PNG brand assets), rewritten `icecream-system/identity/Dockerfile`, removed `icecream-system/identity/themes/`.
- **Realm config:** none. The theme keeps the name `icecream`, so `loginTheme` in `realm-export-local.json` and `realm-export-dev.json` stays valid.
- **Build:** the image build adds Node and pnpm to the project's standard `maven:3.9.13-eclipse-temurin-25` build image (Java 25), in a throwaway build stage. Builds get slower, but the final image is still stock Keycloak 26.8 plus one provider jar. The Docker context stays `icecream-system/identity`, so the CI workflow and `icecream-image/Taskfile.yaml` keep working unchanged.
- **Dev workflow:** the dev compose `identity` service builds the themed image. After theme changes, rebuild it with `docker compose up -d --build identity`. Theme previews run with `vp dev`.
- **Dependencies:** new npm dependencies for the theme (keycloakify, react, vite-plus, tailwindcss, typescript). `vite` is aliased to `@voidzero-dev/vite-plus-core` through a pnpm catalog and override. Versions are pinned in `theme/package.json` and `theme/pnpm-workspace.yaml` with a lockfile.
