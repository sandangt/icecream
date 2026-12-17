# Tasks

## 1. Theme project scaffold

- [x] 1.1 Create `icecream-system/identity/theme/` as a Keycloakify (React + Vite + TypeScript) login-only project. Pin the versions of a Keycloakify release that supports Keycloak 26.x, and add a `build-keycloak-theme` script (`vite build && keycloakify build`). Verify: `pnpm install` succeeds and writes `theme/pnpm-lock.yaml`.
- [x] 1.2 Configure the Keycloakify Vite plugin with `themeName: "icecream"`, login theme only, and `keycloakVersionTargets` limited to the jar for Keycloak 26. Verify: `pnpm build-keycloak-theme` (using the system Java 25 and Maven 3.9.x) produces exactly one jar in `theme/dist_keycloak/`.
- [x] 1.3 Add a `.dockerignore` excluding `theme/node_modules` and `theme/dist*`. Verify: the Docker build context transfer no longer includes those folders (check the "transferring context" size in the build output).

## 2. Brand tokens and shared layout

- [x] 2.1 Add Tailwind (v3, matching the storefront) with `theme/src/index.css` declaring the same `:root` HSL variables as `icecream-ui/storefront/src/global.css`, plus a comment naming that file as the source of truth. Map them in `theme/tailwind.config.ts` (colors, `borderRadius` from `--radius`, `fontFamily.body/headline` = Inter). Verify: diffing the light `:root` blocks of the two CSS files shows identical token values.
- [x] 2.2 Load Inter 400/500/600/700 from Google Fonts with preconnect, and add `<meta name="viewport" content="width=device-width, initial-scale=1">`. Verify: in the rendered page, `<body>` computes `font-family` starting with Inter, and no Muli request appears in the network panel.
- [x] 2.3 Implement `Template.tsx`: cream page (the branded background is added in task 3.4), "Icecream" brand header (`font-headline font-bold text-primary`; the icon is added in task 3.3), and a centered card (`rounded-lg border shadow-lg`, full width with a max width). Show page-level messages as an in-flow alert above the form, using the token colors for error/warning/success/info. Disable Keycloak's default CSS. Verify: in the preview (`vp dev`) or `keycloakify start-keycloak`, the login page shows the card centered at 1440px and fitting at 375px with no horizontal scroll.
- [x] 2.4 Provide the `classes` mapping that gives Keycloak's `kc*` classes (form groups, labels, inputs, primary/secondary buttons, alerts, field errors) the token Tailwind styles: `rounded-md` inputs with `border-input` and an orange focus ring, primary buttons `bg-primary text-primary-foreground hover:bg-primary/90`, errors `text-destructive`. Verify: the default reset-password, update-password, info and error pages render branded in preview (`vp dev`)/`start-keycloak` ("Every login page is styled" scenarios).

## 3. Brand assets

- [x] 3.1 Draw `theme/src/login/assets/icecream-icon.svg` (design D8): a square viewBox, a `primary` scoop, an `accent` drip and a `foreground` cone outline, with no gradients and only token colors. Verify: exports at 16, 32 and 180px are still recognizable as an ice cream, and the SVG's fills contain only token hex values.
- [x] 3.2 Draw `theme/src/login/assets/background.svg`: soft scoops and sprinkles in `primary`/`accent` at about 10–15% opacity on `background`. Verify: the file is under 30 KB and uses only token hex values.
- [x] 3.3 Render the icon in `Template`'s header before the "Icecream" wordmark (`aria-hidden`), and link it as the favicon (SVG plus a 32px PNG fallback exported from the same file). Verify: the "Header shows icon and wordmark" and "Favicon" scenarios in preview (`vp dev`)/`start-keycloak`.
- [x] 3.4 Apply the background as a CSS background on `Template`'s page wrapper (`cover`, centered), keeping the card solid `bg-card` with its border. Verify: the "Wide viewport", "Narrow viewport" and "Hidden from assistive technology" scenarios, and the card's text contrast with the background in place matches the contrast without it.

## 4. Login page

- [x] 4.1 Eject and redesign the login page: labelled username-or-email and password fields, primary sign-in button, and a register link shown only when the realm allows registration. Links and small text use `foreground`, not orange (design D3). Verify: the spec's "Primary action uses brand orange", "Registration enabled" and "Registration disabled" scenarios pass in the preview (`vp dev`) with realm registration toggled.
- [x] 4.2 Add a password show/hide toggle (a lucide eye/eye-off icon in a `button`, with an `aria-label` that tracks its state), replacing the PNG images. Verify: the "Password visibility toggle" scenario: clicking switches the input type and updates the accessible name.
- [x] 4.3 Show "Remember me" and "Forgot password?" based on `realm.rememberMe` and `realm.resetPasswordAllowed`. Verify: the "Local realm shows both options" and "Dev realm hides both options" scenarios against `realm-export-local.json` and `realm-export-dev.json`.
- [x] 4.4 Show field-level errors for invalid credentials as an in-flow alert, with `aria-invalid` on the fields. Verify: the "Invalid credentials" scenario: submitting a wrong password shows the alert above the form without overlapping any field.

## 5. Register page

- [x] 5.1 Eject and redesign the register page: labelled first name, last name, email, username (hidden when `registrationEmailAsUsername`), password and confirmation, a primary register button and a "Back to login" link. Verify: the "Email as username" and "Back to login" scenarios in the preview (`vp dev`).
- [x] 5.2 Show each field's error message directly below it, in `text-destructive`, with `aria-invalid="true"`. Verify: the "Registration field error" scenario: registering with an existing email puts the message under the email field.
- [x] 5.3 Check keyboard order and focus rings on both pages. Verify: the "Keyboard sign-in" scenario: tabbing visits the controls in visual order, each with an orange ring.

## 6. Image build

- [x] 6.1 Rewrite `icecream-system/identity/Dockerfile` as three stages, per design D6: a `theme` stage (`maven:3.9.13-eclipse-temurin-25` + Node 22 copied from `node:22-bookworm-slim` + pnpm, lockfile install, `pnpm build-keycloak-theme`), a `builder` stage (keycloak:26.8, same env, jar copied into `/opt/keycloak/providers/`, `kc.sh build`) and an unchanged runtime stage. Verify: `docker build icecream-system/identity` succeeds from that context, and `java -version` in the theme stage reports 25.
- [x] 6.2 Remove `icecream-system/identity/themes/`, so a folder theme and the jar theme both named `icecream` never ship together. Verify: `docker build` still succeeds, and the image has no `/opt/keycloak/themes/icecream`.
- [x] 6.3 Document the theme dev loop (`pnpm install`, `vp dev` preview, `pnpm check`, `pnpm start-keycloak`, image build and the dev compose rebuild) in `icecream-system/identity/theme/README.md`. Verify: the documented commands run as written.

## 7. Integration check

- [x] 7.1 Run the built image with `--import-realm` (dev realm) against Postgres, open the realm login page and walk through login → register → back to login → forgot password (local realm). Verify: the "Image build from module context" and "Realm import uses the theme" scenarios pass, every visited page is branded, and none of `#0055b8`, `#00754a` or `#b8082a` appears in the computed styles.
- [x] 7.2 Run `openspec validate identity-keycloakify-theme --strict`. Verify: it reports no errors.

## 8. Vite+ toolchain and dev compose

- [x] 8.1 Upgrade Vite 6 → 7.3.8 (and `@vitejs/plugin-react` → 5.2), then run `vp migrate` (vite-plus 1.10.0) in `theme/`: scripts use `vp`, `vite.config.ts` imports from `vite-plus`, and `vite` is aliased to `@voidzero-dev/vite-plus-core` (design D9). Verify: `pnpm check` passes and `pnpm build-keycloak-theme` produces exactly one jar with the `icecream` theme.
- [x] 8.2 Replace Prettier with Oxfmt (storefront style) and Oxlint (type-aware), and type-check the build with `vp check --no-fmt --no-lint`, keeping `typescript` as a dev dependency. Verify: `vp check` reports no formatting, lint or type errors.
- [x] 8.3 Point the dev compose `identity` service at `build: context: ../identity` (image `icecream-identity:local`) and drop the `../identity/themes` mount, leaving every other service untouched. Verify: `docker compose config identity` is valid.
- [x] 8.4 Run the built image the way compose does (`start-dev --import-realm`, `realm-export-local.json` mounted). Verify: the "Dev compose uses the themed image" scenario: the login page renders themed with Remember me, Forgot password and Register.

## Workflow follow-up

- Archive this change once it's implemented and reviewed.
