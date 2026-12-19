# Tasks

All paths are relative to `icecream-ui/storefront`. "Check passes" means `pnpm check` and `pnpm build` both succeed.

## 1. Foundations

- [x] 1.1 Add `ROUTES.NOTIFICATIONS`, `API_PATHS.BELL_NOTIFICATION_ALL` and the `EBellNotificationType` / `BellNotificationType` pair to `src/lib/constants.ts`; verify check passes
- [x] 1.2 Add `NotificationHelper` (`isEmpty`/`get`/`orElseNull`, `isOtp`, `type`, `timeText` with the 24h relative/short-date rule) and `sortNewestFirst` in `src/lib/helpers/notification.ts`, exported from `@/lib/helpers`; verify check passes
- [x] 1.3 In `src/repositories/echo/bell-notification.ts` add the `USE_MOCK_NOTIFICATIONS` switch and an unexported `buildMockMessages(now)` (~30 messages, all four types, long contents, 12 unread, times from minutes to weeks ago, stable ids); add `fetchAllMessages(session)` (mock or `GET /echo/bell-notifications`) exported from `@/repositories/echo`, and make `fetchNewMessages` return the unread mock subset while the switch is on; verify check passes
- [x] 1.4 Add the shadcn `popover` primitive to `src/components/ui/popover.tsx` with the shadcn CLI (installs `@radix-ui/react-popover`); verify the file exists, the dependency is in `package.json` and check passes

## 2. Shared notification row

- [x] 2.1 Add `src/app/_components/notifications/otp-code.tsx`: selectable `font-code` code box and an icon-only copy button (`aria-label`), `navigator.clipboard.writeText`, success toast + `Check` icon for 2s, error toast when the clipboard is unavailable; verify check passes
- [x] 2.2 Add `src/app/_components/notifications/expandable-text.tsx`: `line-clamp-2` with a "Show more / Show less" link button rendered only when `scrollHeight > clientHeight` (measured with `ResizeObserver`), plain full text when not clamped; verify check passes
- [x] 2.3 Add `src/app/_components/notifications/notification-item.tsx` (type icon lookup with `Bell` fallback, selectable title, time via `NotificationHelper.timeText` with `suppressHydrationWarning`, `OtpCode` for OTP else `ExpandableText`, `clamp` and `showUnread` props) and its `index.ts`; verify check passes

## 3. Header panel and tab badge

- [x] 3.1 Rewrite `src/app/_components/header/bell-notification.tsx` as a controlled `Popover` (trigger and badge unchanged, `setUnnoticed(false)` on open): heading with new count, 5 newest unread as `NotificationItem clamp`, empty message, footer "View All Notifications" link that closes the panel; verify in `pnpm dev` signed in that the bell badge shows 12, the panel lists the 5 newest mock unread messages with type icons, OTP copy works, long messages expand and collapse without closing the panel, the link goes to `/notifications` and closes the panel, and Escape/outside click close it
- [x] 3.2 Add `useTabTitleCount(count)` to `src/hooks/notification.ts` (prefix `document.title` with `(count) `, `99+` above 99, no stacking, re-applied via `MutationObserver` after navigation, stripped at zero/unmount) and call it from `BellNotification` with `isUnnoticed() ? getNewMessageNum() : 0`; verify in `pnpm dev` signed in that the tab reads "(12) IceCream Shop" with the normal icon, keeps the prefix after navigating, and drops it after opening the panel

## 4. Notifications page

- [x] 4.1 Create `src/app/(root)/notifications/page.tsx` (server): auth guard with `unauthorized()`, `fetchAllMessages`, `sortNewestFirst`, centered title and lead; verify signed out `/notifications` shows the unauthorized page
- [x] 4.2 Add `src/app/(root)/notifications/_components/client-component.tsx` exporting `NotificationsPage`: list of `NotificationItem clamp={false} showUnread` in a card, 20 shown then "Load More" (+20) until all are shown, empty state with `BellOff` and a link to `ROUTES.PRODUCTS`, plus `index.ts`; verify in `pnpm dev` signed in that 20 mock messages show newest first with unread dots, "Load More" reveals the rest and disappears, long messages are shown in full, OTP copy puts the code on the clipboard with a toast, and text can be selected

## 5. Integration check

- [x] 5.1 Walk through the scenarios in `specs/storefront/notifications/spec.md` in `pnpm dev` (panel, OTP copy, selection, expand/collapse, view-all link, page, load more, empty state by temporarily emptying the mock, tab title count) and confirm `pnpm check` and `pnpm build` pass with no changes outside `icecream-ui/storefront`

## Workflow follow-up

- When echo serves `GET /echo/bell-notifications` and `/new`, set `USE_MOCK_NOTIFICATIONS` to `false`, check both against the backend, then delete the switch and `buildMockMessages`.
- Archive the change after review.
