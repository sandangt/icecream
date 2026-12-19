---
paths:
  - 'icecream-ui/storefront/src/global.css'
  - 'icecream-ui/storefront/src/**/*.{tsx,ts}'
---

# Look and feel
Warm, light, minimal e-commerce: cream background, vibrant orange primary, soft coral accent, near-black text, Inter everywhere, `rounded-md`/`rounded-lg` corners, soft shadows, generous whitespace. Light is the only theme in use. The full token table (HSL + hex) lives in `docs/for-agent/theme.md`. This rule says how to apply it in code.

# Files
- `src/global.css`: the whole Tailwind v4 setup (CSS-first: there is no JS config file). In order: `@import 'tailwindcss'`, `@import 'tw-animate-css'` (shadcn animations), `@custom-variant dark (&:is(.dark *))`, every color token as a full `hsl(...)` value under `:root` (light) and `.dark`, an `@theme inline` block that maps tokens to utilities (`--color-primary: var(--primary)`), font families (`font-body`, `font-headline`, `font-code`) and radii from `--radius`, then base styles (`* { @apply border-border }`, `body { @apply bg-background text-foreground }`, pointer cursor on enabled buttons). Imported once, in `src/app/layout.tsx`.
- `postcss.config.mjs`: only `@tailwindcss/postcss`.
- `components.json`: shadcn/ui config (`style: default`, `tailwind.config: ""` for v4, `css: src/global.css`, `baseColor: neutral`, `cssVariables: true`, icons `lucide`).
- A new token is added in three places, all in `global.css`: `:root`, `.dark` (both as `hsl(...)`), and `@theme inline` (`--color-<name>: var(--<name>)`). Copy the `:root` and `.dark` blocks to `icecream-system/identity/theme/src/index.css` verbatim (see `docs/for-agent/theme.md`).

# Tailwind
- Style with utility classes in `className`. No CSS modules, `<style>` blocks, new global CSS or `@apply` outside `global.css`. No inline `style`, except for truly dynamic numeric values. Express an on/off state with conditional classes (`opacity-0` / `opacity-100`), not `style={{ opacity }}`.
- Merge or toggle classes with `cn()` from `@/lib/utils`. No template literals for class names (`` `transition-all ${isPrimary ? ...}` `` → `cn('transition-all', isPrimary ? ... : ...)`). Never build class names from fragments (`` `text-${color}` ``). Use full strings or a lookup object.
- Variants of a reusable element go in `cva()` (see `button.tsx`, `badge.tsx`), not in conditionals at call sites.
- Mobile-first: base classes, then `sm:`, `md:`, `lg:`.
- Avoid arbitrary values. Accepted existing ones: `aspect-[4/3]` (product images), `min-h-[70vh]` (centered status screens), `max-h-[400px]` (dropdown lists), `min-w-[20px]` (counter badge). Use the Tailwind scale for anything new (v4 accepts any multiple of 0.25, e.g. `mb-7.5`, `mb-18`). If a value repeats, add it to `@theme` in `global.css`.
- Only real Tailwind v4 classes: `text-md` does not exist (use `text-base`). Use the v4 names: `shadow-xs` for the faintest shadow, `outline-hidden` to hide an outline, `grow`/`shrink-0`, `bg-linear-to-*` for gradients, `ring-3` for a 3px ring (bare `ring` is 1px). CSS variables in arbitrary values use parentheses: `h-(--radix-select-trigger-height)`.
- `space-x-*`/`space-y-*` put the gap on the bottom/right margin of each child except the last, and a child's own margin on that side replaces it (no longer adds). Prefer `flex flex-col gap-*` for new layouts; when a child of a `space-*` parent needs extra room, give it the full total (`space-y-12` + 24px → `mb-18`). A vertical margin does nothing on an inline element, so a `<label>`, `<span>` or `<a>` that is not the last child of a `space-y-*` parent gets no gap below it: use `grid gap-*` there (as `FormItem` does: `grid content-start gap-2`, label `leading-6`). A first child with the `hidden` class no longer pushes a gap onto the next one. Never use `space-y-*` on a `flex-row` element (a `CardHeader` laid out as a row needs `space-y-0`).
- Don't repeat what a variant already sets: `<Button>` with the default variant already has `bg-primary text-primary-foreground hover:bg-primary/90`. Pass `className` only for layout (`w-full md:w-auto`).

# Theme
- Use **semantic** tokens only: `background`, `foreground`, `card`, `popover`, `primary`, `secondary`, `muted`, `accent`, `destructive`, `success`, `border`, `input`, `ring` (+ `-foreground`), with opacity modifiers (`bg-primary/10`, `text-foreground/80`, `bg-secondary/50`). Never hex/rgb or palette colors (`bg-blue-500`, `text-white`, `bg-black/40`). For an image overlay use `bg-foreground/40 text-background`. The `bg-black/80` overlays inside shadcn files in `src/components/ui` are generated code: leave them.
- What each color is for:
  - `primary` (orange): primary buttons, active pagination page, prices, logo, hero title, star fill, focus ring, unread dot, selected-card border (`border-primary`).
  - `accent` (coral): hover background of `outline`/`ghost` buttons and focused menu items. Not for large surfaces.
  - `secondary` (beige): footer, table header (`bg-secondary/50`), soft panels, hover rows in dropdowns, avatar fallback.
  - `muted-foreground`: meta text, descriptions, empty-state icons and copy.
  - `destructive`: delete actions, error cards, counter badges (`<Badge variant="destructive">`).
  - `success`: in stock, order confirmed, primary address. Never green palette colors.
  - Brand gradient (hero only): `bg-linear-to-r from-primary/10 via-background to-accent/10`.
- Dark mode: `.dark` tokens exist but no toggle and no `dark:` classes are used. Don't add `dark:` in components. Tokens switch by themselves. Keep any new token's `.dark` value in step anyway.

# Typography
- Fonts load from Google Fonts with `<link>` tags in `src/app/layout.tsx` (Inter 400/500/600/700, Source Code Pro 400/500). Don't add fonts or `next/font` without asking.
- `<body>` uses `font-body antialiased flex flex-col min-h-screen`. Use `font-headline` on headings and titles, `font-code` for ids and codes (order id). Never write a font family in a component.
- Scale used in the storefront (reuse these, don't invent new ones):
  - Hero title: `text-5xl font-headline font-bold text-primary`. Status code (401): `text-8xl font-extrabold text-primary`.
  - Page title: `text-4xl font-headline font-bold` (centered, with `text-lg text-muted-foreground` lead under it).
  - Section title: `text-3xl font-headline font-semibold text-foreground`.
  - Card title: `CardTitle` default (`text-2xl font-semibold`). Product card title: `text-lg font-headline`. Sub-section heading inside a card: `text-lg font-semibold`.
  - Body: `text-sm`. Lead paragraph: `text-xl text-foreground/80`. Meta: `text-sm text-muted-foreground`. Fine print: `text-xs`.
  - Price: `text-xl font-semibold text-primary` (card), `text-4xl font-semibold text-primary` (product detail).
  - Weights: `font-medium` nav links, labels, buttons. `font-semibold` titles, prices, totals. `font-bold` hero, logo, page titles.
- Money is `$` + `value.toFixed(2)`. Dates use `format(value, DATETIME_FORMATS.X)` (`DATE_TEXT_SHORT` in lists).
- Pick heading tags for structure (one `h1` per page), style by class.

# Layout and shape
- Page frame comes from `(root)/layout.tsx`: `<main className="grow container mx-auto px-4 py-8">`. Don't add another container inside pages. Narrow pages use `max-w-3xl mx-auto` (forms) or `max-w-4xl mx-auto`.
- Vertical rhythm: page root `space-y-8` (list pages), `space-y-12` (detail), `space-y-16` (home sections). Inside cards `space-y-4`/`space-y-6`. Gaps `gap-2`/`gap-4`/`gap-6`, `gap-8`–`gap-12` for page columns.
- Grids: products `grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6`. Page with sidebar summary: `grid lg:grid-cols-3 gap-8 items-start`, main `lg:col-span-2`, summary `Card` with `sticky top-24 shadow-lg`.
- Radius: buttons and inputs `rounded-md`, cards and sections `rounded-lg`, badges, avatars and dots `rounded-full`.
- Shadows: base `Card` has `shadow-xs`. Product cards `shadow-lg hover:shadow-xl transition-shadow duration-300`. Detail cards, dialogs, status cards `shadow-xl`. Hero `shadow-inner`. Avatar `shadow-md`.
- Borders: 1px `border` (already `border-border`). Empty and placeholder boxes: `border border-dashed rounded-lg`.
- Images: `next/image` inside a `relative` box with a fixed aspect (`aspect-[4/3]` cards, `aspect-square` detail), using `fill` + `className="object-cover"` + `sizes`. The `layout="fill" objectFit="cover"` props in older files are deprecated: don't copy them.

# Component patterns
- Build from shadcn primitives in `src/components/ui` (`Card`, `Button`, `Badge`, `Form`, `Dialog`, `AlertDialog`, `DropdownMenu`, `Tabs`, `Table`, `ScrollArea`, `Skeleton`, ...). Add missing ones with the shadcn CLI, don't hand-roll.
- **Header:** `bg-background/80 backdrop-blur-md sticky top-0 z-50 border-b`, inner `h-20 flex items-center justify-between`. Nav link: `text-foreground hover:text-primary transition-colors font-medium`. Header icon buttons: `<Button variant="ghost" size="icon" className="relative">` with a counter `<Badge variant="destructive" className="absolute -top-1 -right-1 ...">`. Dropdown panels `w-96`.
- **Footer:** `bg-secondary text-secondary-foreground py-8 border-t`, centered `text-sm` + `text-xs`.
- **Buttons:** main call to action `size="lg"`. Back links `variant="outline"` with `ChevronLeft`/`ArrowLeft`. Inline "View all" `variant="link"`. Destructive secondary action: `variant="outline"` + `text-destructive border-destructive/50 hover:bg-destructive/10 hover:text-destructive`. Links styled as buttons use `asChild` + `<Link>`.
- **Icons:** `lucide-react`. Inside `Button`, `[&_svg]:size-4` and `gap-2` already size and space icons. Don't add `h-5 w-5` or `mr-2` there (they have no effect or double the gap). Outside buttons: `h-4 w-4` inline, `h-5 w-5` in header/status rows, `h-16`–`h-24` for empty or status illustrations.
- **Empty state:** centered `text-center py-12`/`py-20`, large muted icon (`h-24 w-24 text-muted-foreground mb-6`), `text-3xl font-headline font-semibold` title, `text-muted-foreground` copy, primary `size="lg"` button. Small variants (dropdowns): `p-4 text-center text-muted-foreground`.
- **Status screens (404, error, confirmation):** `flex flex-col items-center justify-center min-h-[70vh] text-center`, one `Card` `max-w-md shadow-xl` with a large icon, `font-headline` title and full-width `size="lg"` button. Error variant: `bg-destructive/10 border-destructive`, `text-destructive` icon and title, `variant="destructive"` button.
- **Loading:** `Skeleton` in the same grid and aspect ratio as the real content (see `src/app/loading.tsx`). Inline loading: `Spinner` from `@/components/ui/spinner`.
- **Forms:** shadcn `Form` + `FormField`/`FormItem`/`FormLabel`/`FormControl`/`FormMessage`, grouped in a `Card` with `CardHeader` (title + description). Fields in `grid grid-cols-1 md:grid-cols-2 gap-6`. Read-only inputs: `readOnly className="bg-muted/50 cursor-not-allowed"`. Submit `size="lg" className="w-full md:w-auto"`.
- **Selectable card** (address): `border-primary shadow-lg` when selected, `border-border` otherwise, `transition-all`.
- **Star rating:** `StarRating` (`text-primary` filled, `text-muted-foreground/30` empty).
- **Toasts:** `react-toastify`, already configured (bottom-right, colored, Bounce, no progress bar, 5s). Use `toast.success|error|warning`. Short sentence-case messages.
- **Interaction:** `hover:text-primary` on links and titles, `hover:underline` on secondary links, `hover:bg-secondary` on list rows. `transition-colors` by default, `transition-shadow duration-300` on cards, `transition-opacity` on overlays.

# Voice and copy
- Site name `SITE_NAME` ("IceCream Shop"), logo `LOGO_NAME` ("Icecream", `text-3xl font-headline font-bold text-primary`). Use the constants, never literal strings.
- Tone: friendly, modern, minimalist lifestyle. Title Case for page, section and button labels ("Proceed to Checkout", "Your Cart is Empty"). Sentence case for descriptions and toasts.

# Accessibility
- Every icon-only button has `aria-label`. Every image has a meaningful `alt` (product name).
- Keep shadcn focus styles (`focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2`, an orange ring). Never remove outlines without a replacement.
- Contrast (WCAG AA 4.5:1 for body text). Known weak spots in the current tokens, so be careful with them:
  - `text-primary` (orange) on the cream background is about 2:1. Use it for large display text, prices and icons only, never for small body text or small links. Orange surfaces with `text-primary-foreground` are fine.
  - `text-success` on cream is about 3:1: pair it with an icon and don't use it for small text alone.
  - `text-destructive-foreground` on `bg-destructive` is about 3.6:1 (shadcn default).
  - Don't change token values to fix this without approval. Report it instead.
- Animations stay subtle (`duration-200`–`300`). Add `motion-reduce:transition-none` / `motion-reduce:transform-none`
  to any new movement (scale, slide).
