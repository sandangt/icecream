# UI Theme (all UIs; source of truth: `icecream-ui/storefront`)

Every UI in this project must use the same look as the storefront: **warm, light, minimal e-commerce**.
That means a cream off-white background, a vibrant orange primary, a soft coral accent, near-black text,
Inter for all text, rounded-md corners and soft shadows.

## UIs that use this theme

| UI | Path | Stack | Token file |
| -- | ---- | ----- | ---------- |
| Storefront | `icecream-ui/storefront` | Next.js 16, Tailwind CSS v4, shadcn/ui | `src/global.css` (**source of truth**) |
| Keycloak login theme | `icecream-system/identity/theme` | Keycloakify 11 + Vite+ (`vp`), Tailwind CSS v4, no shadcn | `src/index.css` |

Both UIs share **one token format** and **one Tailwind setup**:

- The `:root`, `.dark` and `@theme inline` blocks are written once in the storefront's `src/global.css`
  and **copied verbatim** into `icecream-system/identity/theme/src/index.css`. Change tokens in the storefront first,
  then copy the three blocks (check with `diff`). Never edit the copy on its own.
- Both use `@import 'tailwindcss'`, `@custom-variant dark (&:is(.dark *))`, the same `@layer base` rules
  (`border-border`, `bg-background text-foreground`, pointer cursor on enabled buttons) and `@tailwindcss/postcss`
  as their only PostCSS plugin. Neither has a `tailwind.config.*` file.
- Both are formatted and linted with Vite+ (`vp fmt`, `vp lint`, `vp check`): 2 spaces, single quotes, no semicolons.

Keycloak theme specifics:

- No shadcn/ui and no `tw-animate-css`. Element styles live as class strings in `src/login/classes.ts`
  (Keycloakify `kc*Class` keys) and in the custom pages under `src/login/pages`.
- Theme-only helpers are `@utility` rules in `index.css`: `ic-page-background` (decorative background image)
  and `ic-icon`, `ic-icon-eye`, `ic-icon-eye-off` (mask icons for Keycloakify's default pages).
- Markup that only Keycloakify's default pages emit is styled by plain selectors in `index.css`
  (`#kc-content` links and lists, `#kc-error-message`).
- Keycloakify's default pages nest form rows inside `kcFormGroupClass` (`space-y-2`). With Tailwind v4 a child's own
  margin replaces the `space-y` gap, so `kcFormOptionsClass` is `mb-0`, `kcFormButtonsClass` starts with `mt-2`,
  and the OTP radio list sets its margins explicitly. Keep that when editing those keys.
- Links in body text use foreground text with an orange underline (`decoration-primary`), because orange text on
  cream is too faint.

## Stack & conventions (storefront)

- **Tailwind CSS v4** (CSS-first, no JS config file) + **shadcn/ui** (`style: default`, `baseColor: neutral`, `cssVariables: true`, no prefix, `rsc: true`, `tailwind.config: ""`).
- Build: `@tailwindcss/postcss` is the only PostCSS plugin. Browser support follows Tailwind v4: Safari 16.4+, Chrome/Edge 111+, Firefox 128+.
- Primitives come from **Radix UI**. Variants use `class-variance-authority`. Merge classes with `cn()` (`clsx` + `tailwind-merge`) from `@/lib/utils`.
- Animations: `tw-animate-css` (`@import 'tw-animate-css'`), which provides shadcn's `animate-in`/`animate-out`, `fade-*`, `zoom-*` and `slide-*` classes (150ms).
- Icons: **lucide-react** only. Inside buttons, icons are `size-4`.
- Toasts: `react-toastify`, `position="bottom-right"`, `theme="colored"`, `transition={Bounce}`, `hideProgressBar`, `autoClose={5000}`.
- Dark mode: `@custom-variant dark (&:is(.dark *));` (toggled by a `.dark` class). Dark tokens exist but nothing uses them yet. **Light is the default theme.**
- **Use only semantic tokens** (`bg-background`, `text-primary`, `border-border`, …). Never hard-code hex values or Tailwind palette colors (`blue-600`, `green-500`, …). For success states use the `success` token (`text-success`, `bg-success text-success-foreground`).

## Typography

| Role          | Tailwind class  | Font family                  | Weights loaded |
| ------------- | --------------- | ---------------------------- | -------------- |
| Body          | `font-body`     | `Inter, sans-serif`          | 400/500/600/700 |
| Headings      | `font-headline` | `Inter, sans-serif`          | (same)         |
| Code          | `font-code`     | `"Source Code Pro", monospace` | 400/500      |

- Fonts load from Google Fonts with `<link>` tags in the root layout (preconnect to `fonts.googleapis.com` and `fonts.gstatic.com`).
- `<body>` uses `font-body antialiased flex flex-col min-h-screen`.
- Type scale as used in the storefront:
  - Hero title: `text-5xl font-headline font-bold text-primary`
  - Page title: `text-4xl font-headline font-bold`
  - Section title: `text-3xl font-headline font-semibold text-foreground`
  - Card title: `text-2xl font-semibold leading-none tracking-tight` (product cards: `text-lg font-headline`)
  - Logo: `text-3xl font-headline font-bold text-primary hover:text-primary/80`
  - Body: `text-sm` (most common), lead paragraph: `text-xl text-foreground/80`
  - Secondary/meta text: `text-sm text-muted-foreground`, fine print: `text-xs`
  - Price: `text-xl font-semibold text-primary`
  - Weight usage: `font-medium` for nav links, labels and buttons; `font-semibold` for titles and prices; `font-bold` for hero text and logo.

## Color tokens

Tokens are declared as full colors in CSS variables (`--primary: hsl(26 100% 66%);`) and mapped to Tailwind color utilities in an `@theme inline` block (`--color-primary: var(--primary);`, so `bg-primary`, `text-primary`, `border-primary`, ...). In plain CSS use the variable directly: `color: var(--primary)`.
The tables list the HSL inside `hsl(...)`. Hex values are computed from the HSL and are what the rendered colors are.

### Light (`:root`, the default)

| Token                    | HSL                | Hex       | Meaning                          |
| ------------------------ | ------------------ | --------- | -------------------------------- |
| `--background`           | `36 100% 97%`      | `#FFF9F0` | Warm cream off-white             |
| `--foreground`           | `224 71.4% 4.1%`   | `#030712` | Near-black text                  |
| `--card`                 | `36 100% 97%`      | `#FFF9F0` | Same as background               |
| `--card-foreground`      | `224 71.4% 4.1%`   | `#030712` |                                  |
| `--popover`              | `36 100% 97%`      | `#FFF9F0` |                                  |
| `--popover-foreground`   | `224 71.4% 4.1%`   | `#030712` |                                  |
| `--primary`              | `26 100% 66%`      | `#FF9D52` | **Vibrant orange** (brand)       |
| `--primary-foreground`   | `26 80% 12%`       | `#371B06` | Dark brown text on orange        |
| `--secondary`            | `36 60% 92%`       | `#F7EDDE` | Soft beige (footer, panels)      |
| `--secondary-foreground` | `224 71.4% 10%`    | `#07112C` |                                  |
| `--muted`                | `36 40% 90%`       | `#F0E8DB` | Muted beige                      |
| `--muted-foreground`     | `224 71.4% 35%`    | `#1A3C99` | Subdued text (navy-blue tint)    |
| `--accent`               | `0 82% 75%`        | `#F48B8B` | **Soft coral** (hover/highlight) |
| `--accent-foreground`    | `0 70% 15%`        | `#410B0B` | Dark red text on coral           |
| `--destructive`          | `0 84.2% 60.2%`    | `#EF4444` | Red                              |
| `--destructive-foreground` | `0 0% 98%`       | `#FAFAFA` |                                  |
| `--success`              | `142 76% 36%`      | `#16A34A` | Green (in stock, confirmed, primary badge) |
| `--success-foreground`   | `0 0% 98%`         | `#FAFAFA` | Text on success                  |
| `--border`               | `36 30% 85%`       | `#E4DBCD` | Warm light border                |
| `--input`                | `36 30% 88%`       | `#EAE2D7` | Input border                     |
| `--ring`                 | `26 100% 66%`      | `#FF9D52` | Focus ring = primary             |
| `--radius`               | `0.5rem`           |           |                                  |

Charts (light): `--chart-1 12 76% 61%`, `--chart-2 173 58% 39%`, `--chart-3 197 37% 24%`, `--chart-4 43 74% 66%`, `--chart-5 27 87% 67%`.

Sidebar (light): `--sidebar-background 36 80% 95%`, `--sidebar-foreground 224 71.4% 15%`, `--sidebar-primary 26 100% 60%`, `--sidebar-primary-foreground 26 80% 10%`, `--sidebar-accent 0 80% 70%`, `--sidebar-accent-foreground 0 70% 15%`, `--sidebar-border 36 30% 80%`, `--sidebar-ring 26 100% 66%`.

### Dark (`.dark`)

Slate surfaces with the same orange and coral brand colors.

| Token                    | HSL                  | Hex       |
| ------------------------ | -------------------- | --------- |
| `--background` / `--card` / `--popover` | `222 47.4% 11.2%` | `#0F172A` |
| `--foreground` (+ card/popover fg)      | `210 40% 98%`     | `#F8FAFC` |
| `--primary`              | `26 100% 66%`        | `#FF9D52` |
| `--primary-foreground`   | `26 80% 15%`         | `#452208` |
| `--secondary` / `--muted` / `--border` / `--input` | `217.2 32.6% 17.5%` | `#1E293B` |
| `--secondary-foreground` | `210 40% 98%`        | `#F8FAFC` |
| `--muted-foreground`     | `215 20.2% 65.1%`    | `#94A3B8` |
| `--accent`               | `0 82% 75%`          | `#F48B8B` |
| `--accent-foreground`    | `0 70% 15%`          | `#410B0B` |
| `--destructive`          | `0 62.8% 30.6%`      | `#7F1D1D` |
| `--destructive-foreground` | `210 40% 98%`      | `#F8FAFC` |
| `--success`              | `142 69% 58%`        | `#4ADE80` |
| `--success-foreground`   | `144 61% 10%`        | `#0A2916` |
| `--ring`                 | `26 100% 70%`        | `#FFA866` |

Charts (dark): `220 70% 50%`, `160 60% 45%`, `30 80% 55%`, `280 65% 60%`, `340 75% 55%`.
Sidebar (dark): bg `222 47.4% 9.2%`, fg `210 40% 96%`, primary `26 100% 60%`, primary-fg `26 80% 12%`, accent `0 80% 70%`, accent-fg `0 70% 12%`, border `217.2 32.6% 15.5%`, ring `26 100% 70%`.

### Theme mapping and base styles

```css
@theme inline {
  --font-body: Inter, sans-serif;
  --font-headline: Inter, sans-serif;
  --font-code: 'Source Code Pro', monospace;
  --color-background: var(--background);   /* one line per token, incl. success, chart-*, sidebar-* */
  --radius-lg: var(--radius);
  --radius-md: calc(var(--radius) - 2px);
  --radius-sm: calc(var(--radius) - 4px);
}

@layer base {
  * { @apply border-border; }
  body { @apply bg-background text-foreground; }
  button:not(:disabled), [role='button']:not(:disabled) { cursor: pointer; }
}
```

## Shape, elevation, spacing

- **Radius:** `--radius: 0.5rem`, so `rounded-lg` = 0.5rem, `rounded-md` = calc(0.5rem − 2px), `rounded-sm` = calc(0.5rem − 4px).
  - Buttons and inputs: `rounded-md`. Cards and sections: `rounded-lg`. Badges, avatars and pills: `rounded-full`.
- **Shadows:** soft. Base cards use `shadow-xs`. Product and feature cards use `shadow-lg hover:shadow-xl transition-shadow duration-300`. Dialogs and error cards use `shadow-xl`. The hero banner uses `shadow-inner`.
- **Borders:** thin 1px `border` (inherits `border-border`). Empty and placeholder states use `border-dashed`.
- **Layout:** `container mx-auto px-4`. Main content: `grow container mx-auto px-4 py-8`.
- **Spacing rhythm:** `gap-2/4/6`, `space-y-4/6/8` (in v4 a child's own bottom margin replaces the `space-y` gap instead of adding to it; prefer `flex flex-col gap-*` for new layouts; a vertical margin does nothing on an inline `label`/`span`/`a`, so wrap label + control in `grid gap-2`, as `FormItem` does). Page sections are separated by `space-y-12`–`space-y-16`. Card padding is `p-6` (shadcn default) or `p-4` (compact product cards).
- **Grids:** product grid is `grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6`. Images use `aspect-[4/3]` with `object-cover`.

## Component patterns

- **Header:** `bg-background/80 backdrop-blur-md sticky top-0 z-50 border-b`, inner `h-20 flex items-center justify-between`. Nav links: `text-foreground hover:text-primary transition-colors font-medium`.
- **Footer:** `bg-secondary text-secondary-foreground py-8 border-t`, centered `text-sm` / `text-xs`.
- **Hero banner:** `text-center py-16 bg-linear-to-r from-primary/10 via-background to-accent/10 rounded-lg shadow-inner`.
- **Button** (shadcn default): `h-10 px-4 py-2 rounded-md text-sm font-medium`, sizes `sm h-9 px-3`, `lg h-11 px-8`, `icon h-10 w-10`.
  - `default`: `bg-primary text-primary-foreground hover:bg-primary/90`
  - `outline` / `ghost`: hover becomes `bg-accent text-accent-foreground` (coral hover)
  - `secondary`: `bg-secondary hover:bg-secondary/80`. `link`: `text-primary underline-offset-4 hover:underline`.
  - Focus: `focus-visible:ring-2 ring-ring ring-offset-2` (orange ring).
- **Input:** `h-10 rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground`, same orange focus ring.
- **Badge:** `rounded-full px-2.5 py-0.5 text-xs font-semibold`.
- **Star rating:** filled `text-primary`, empty `text-muted-foreground/30`.
- **Interaction:** `hover:text-primary` on links and titles, `hover:bg-primary/90` on primary surfaces. Use `transition-colors` (or `transition-shadow duration-300` on cards).
- **Error state:** `Card` with `bg-destructive/10 border-destructive shadow-xl`, `text-destructive` title, `variant="destructive"` button.
- **Loading:** shadcn `Skeleton` laid out like the real content (same grid and aspect ratio).

## Voice / branding

- Site name: **"IceCream Shop"**. Logo text: **"Icecream"** (orange, bold). Tagline style: modern, minimalist, lifestyle.
