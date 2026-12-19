# Design

## Context

See proposal.md (Why) and `specs/storefront/notifications/spec.md` for the behavior. Current state in `icecream-ui/storefront`:

- `src/app/_components/header/bell-notification.tsx` is a client `DropdownMenu`. Messages are `DropdownMenuItem`s (shadcn adds `select-none`, Radix closes the menu on select), content is cut with `truncateTxt(…, 50)`, the unread dot is always on because `/new` only returns unseen messages.
- State: `useNotiStore` (`src/hooks/states/notification.ts`) holds `messages` and an `unnoticed` flag; `useNotification()` exposes `getNewMessages`, `getNewMessageNum`, `isUnnoticed`, `setUnnoticed`, `syncUpNewMessages`. `ContextProvider` syncs `/new` after login and `useConnectWs` appends WebSocket messages. The bell badge shows `getNewMessageNum()` while `isUnnoticed()`; opening the menu clears `unnoticed`.
- `NotificationMessage` (`src/models/core.ts`): `id`, `seen`, `title`, `content`, `type`, `createdAt` (epoch ms). Backend types: `CHECKOUT`, `PAYMENT`, `PAYMENT_OTP`, `DELIVERY`. OTP messages carry the bare code as `content`.
- `fetchNewMessages` in `src/repositories/echo/bell-notification.ts` calls `GET /echo/bell-notifications/new`. `GET /echo/bell-notifications` (all) is planned; no backend is running yet, so the full list is mocked.
- No `popover` primitive or `@radix-ui/react-popover` dependency exists. The page title comes from `metadata.title` (`SITE_NAME`) in `src/app/layout.tsx`. No unit test runner exists.

## Goals / Non-Goals

**Goals:**
- One notification row component shared by the header panel and the page, so OTP copy, icons and time formatting behave identically.
- Mock data isolated in the repository layer so switching to the real endpoint touches one function.
- No change to the notification store's semantics or to the WebSocket / sync flow.

**Non-Goals:**
- Marking messages as seen, server pagination, live-updating the page.
- Changing the bell badge's own number or when it hides.

## Decisions

### 1. Popover instead of DropdownMenu
Add shadcn `popover` (via the shadcn CLI, which installs `@radix-ui/react-popover`; hand-write it in the generated shadcn style only if the CLI can't reach the registry). The panel is content, not a list of commands: a popover allows text selection, buttons that don't dismiss, and natural Tab focus. It is controlled (`open` state) so the "View All Notifications" link can close it, and `onOpenChange(true)` calls `setUnnoticed(false)` exactly as today.
*Alternative*: keep `DropdownMenu` and fight `select-none` / `onSelect` preventDefault per item. Rejected: fragile and keyboard semantics would be wrong (menu roles around non-menu content).

### 2. Shared `NotificationItem` in `src/app/_components/notifications/`
Used by the header (in `_components/header`) and by `(root)/notifications`, so per the structure rules it lives in `src/app/_components/notifications/` with an `index.ts`:
- `notification-item.tsx` (`'use client'`): type icon, title, time, then either `OtpCode` or the text body. Props: `message`, `clamp?: boolean` (panel `true`, page `false`), `showUnread?: boolean` (page only).
- `otp-code.tsx` (`'use client'`): code in `bg-muted rounded-md font-code text-2xl tracking-widest select-all` plus an icon-only `Button` (`aria-label="Copy code"`). Copy via `navigator.clipboard.writeText`; on success `toast.success('Code copied')` and the icon switches `Copy` → `Check` for 2s; on failure (`navigator.clipboard` missing or rejected) `toast.error`.
- `expandable-text.tsx` (`'use client'`): renders content with `line-clamp-2` when collapsed; a ref + `ResizeObserver` compares `scrollHeight > clientHeight` to decide whether to render the "Show more / Show less" `Button variant="link" size="sm"`. With `clamp=false` it renders plain full text.
Text uses `select-text` explicitly so it stays selectable inside the popover.

### 3. Notification helper and constants
- `src/lib/constants.ts`: `ROUTES.NOTIFICATIONS = '/notifications'`, `API_PATHS.BELL_NOTIFICATION_ALL = '/echo/bell-notifications'`, and an `EBellNotificationType` / `BellNotificationType` pair (`CHECKOUT`, `PAYMENT`, `PAYMENT_OTP`, `DELIVERY`).
- `src/lib/helpers/notification.ts`: `NotificationHelper` (standard `isEmpty` / `get` / `orElseNull`) with `isOtp`, `type` and `timeText(now = Date.now())`: `formatDistanceToNow(createdAt, { addSuffix: true })` under 24h, else `format(createdAt, DATETIME_FORMATS.DATE_TEXT_SHORT)`. Plus `sortNewestFirst(messages)`.
- Icon lookup (`Record<type, LucideIcon>`: `ShoppingBag`, `CreditCard`, `KeyRound`, `Truck`, fallback `Bell`) stays inside `notification-item.tsx`, since only that component needs it.

### 4. Header panel
`bell-notification.tsx` keeps the trigger and badge as they are and renders a `PopoverContent align="end" className="w-96 p-0"`:
- Header row: `Notifications` (`font-headline font-semibold`) and `{n} new` (`text-sm text-muted-foreground`).
- Body: `sortNewestFirst(getNewMessages()).slice(0, 5)` rendered as `NotificationItem clamp` inside `max-h-[400px] overflow-y-auto p-2 flex flex-col gap-1`; rows `rounded-md p-2 hover:bg-secondary transition-colors` (same as the cart dropdown). Empty: `p-4 text-center text-muted-foreground`.
- Footer: `border-t p-2` with a full-width `Button variant="ghost" asChild` → `Link href={ROUTES.NOTIFICATIONS}` that sets `open=false` on click.
No unread dot in the panel (everything there is unread).

### 5. `/notifications` page
- `page.tsx` (server): standard auth guard → `fetchAllMessages(session)` → `sortNewestFirst` → render title/lead (`max-w-3xl mx-auto space-y-8`, centered `text-4xl font-headline font-bold`) and `NotificationsPage` from `_components/client-component.tsx`.
- `NotificationsPage` (`'use client'`): holds `visible` count (starts at 20, `+20` per "Load More"), renders `NotificationItem clamp={false} showUnread` in a `Card`-wrapped `divide-y` list; unread marker is a `h-2 w-2 rounded-full bg-primary` dot. Empty state follows the theme pattern (`BellOff` icon, title, link to `ROUTES.PRODUCTS`).
- Loading everything then slicing on the client is fine for mock data and a non-paginated endpoint.

### 6. Mock-backed repository with one switch
All mocking lives in `src/repositories/echo/bell-notification.ts`, behind one unexported module constant `USE_MOCK_NOTIFICATIONS = true` (commented: set to `false` once echo serves these endpoints):
- `buildMockMessages(now)` (unexported) returns ~30 messages over all four types, a few long contents, `createdAt` spread from minutes to weeks before `now`, and 12 unread (`seen: false`) so the panel's 5-item limit, the bell badge and the tab title count are all exercised. Ids are stable strings so React keys and repeated calls line up.
- `fetchAllMessages(session)`: mock list when the switch is on, else `api.get(generateUrl(ECHO_URL, [API_PATHS.BELL_NOTIFICATION_ALL]), session)`.
- `fetchNewMessages(session)` (existing): when the switch is on, returns the unread subset of the mock; otherwise unchanged.
Callers (`useNotification().syncUpNewMessages`, the page) don't change. The WebSocket connection is untouched; without a backend it just fails to connect, as it does today.
*Alternative*: an env flag through `src/lib/env.ts`. Rejected for now: it would need wiring into `ClientEnvConf` and the runtime env script for a temporary dev aid; a constant in the one file that owns the mock is easier to delete.

### 7. Unread count in the tab title
`useTabTitleCount(count: number)` in `src/hooks/notification.ts`, called from `BellNotification` with `isUnnoticed() ? getNewMessageNum() : 0`:
- `count > 0`: set `document.title` to `(count) <title>` (`99+` above 99), stripping any previous `(n) ` prefix first so it never stacks.
- Next.js rewrites or replaces `<title>` on client navigation, so a `MutationObserver` on `document.head` re-applies the prefix; it only writes when the title differs, so it does not loop.
- `count === 0` or unmount: strip the prefix.
*Alternative tried first*: drawing an orange badge onto the favicon with a canvas. Dropped because the browser gives the icon one 16×16 square, so the badge and the ice cream could not both be legible; a title prefix is full-size text right next to the unchanged icon.

### 8. Verification
No unit test runner (adding one is out of scope). Each task is checked with `pnpm check` and `pnpm build`, plus manual checks in `pnpm dev`.

## Risks / Trade-offs

- [Mock switch left on after the backend ships] → It's one constant next to the mock; the workflow follow-up in tasks.md calls out removing it.
- [Relative times differ between server render and hydration] → Time text uses `suppressHydrationWarning`; values come from the same `createdAt`.
- [`ResizeObserver` measurement causes a one-frame flash of the toggle] → Acceptable; toggle is hidden until measured.
- [Other code that sets `document.title` could race with the prefix] → The observer strips and re-applies the prefix after any change, so the last write always carries it.
- [Mock data shipped in the client bundle] → `fetchNewMessages` runs in the browser via TanStack Query, so the mock ships to the client while the switch is on. It's small and fake; remove it when the endpoints exist.
