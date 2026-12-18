# Proposal

## Why

The header notifications dropdown does not match the rest of the storefront: every message looks the same, text is cut at 50 characters with no way to read the rest, and nothing can be selected or copied because each message is a menu item. That last point now matters, because payment OTP codes arrive as bell notifications and customers need to copy them into the payment page. There is also no way to see notifications beyond the current unread ones.

## What Changes

- Redesign the header notifications dropdown in the storefront's look: a popover with the newest 5 unread messages, a type icon per message (checkout, payment, payment OTP, delivery), relative or short dates, and a "View All Notifications" footer link.
- Show payment OTP messages as a large, selectable code with a **copy** button that confirms with a toast.
- Make all notification text selectable. Long messages are clamped to two lines with a "Show more / Show less" toggle that appears only when the text is actually clamped.
- Add a `/notifications` page for signed-in users listing all notifications newest first, in full, with unseen ones marked, 20 at a time with "Load More", and an empty state.
- While no backend is running, both the page and the header panel read **mock data** from the echo repository behind a single switch: the page's list stands in for `GET /echo/bell-notifications`, and the panel's unread messages stand in for `GET /echo/bell-notifications/new`. Turning the switch off restores the real calls; the WebSocket feed is unchanged.
- Show the same unread count as the bell badge on the browser tab as a title prefix (for example "(12) IceCream Shop"), removed when the bell badge is hidden. The tab icon itself stays unchanged.

## Capabilities

### New Capabilities

- `storefront/notifications`: How a signed-in storefront customer is told about and reads their bell notifications: header dropdown, OTP copy, expandable messages, the full notifications page and the unread count in the browser tab title.

### Modified Capabilities

_None._

## Impact

- **Code**: `icecream-ui/storefront` only:
  - `src/app/_components/header/bell-notification.tsx` (rewritten) and new notification row components
  - new route `src/app/(root)/notifications/**`
  - `src/hooks/notification.ts` (tab title count hook), `src/repositories/echo/bell-notification.ts` (mock switch for `fetchNewMessages` and new `fetchAllMessages`), `src/lib/constants.ts` (route, API path, message types), `src/lib/helpers` (notification helper)
  - new shadcn primitive `src/components/ui/popover.tsx`
- **Dependencies**: adds `@radix-ui/react-popover` (via the shadcn CLI).
- **APIs**: none new are called. `GET /echo/bell-notifications` is planned; it and `GET /echo/bell-notifications/new` are stubbed with mock data while the switch is on.
- **Out of scope**: marking notifications as seen, live updates on the `/notifications` page, changing the tab icon, any change under `icecream-system/**`.
