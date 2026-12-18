# Design

## Context

See proposal.md (Why) and `specs/storefront/order-tracking/spec.md` for the behavior. This note covers how it fits the storefront as it is today:

- Next.js 16 App Router. Authenticated pages (e.g. `src/app/(root)/profile/page.tsx`) are async server components that call `auth()`, wrap it in `SessionHelper` and call `unauthorized()` when not signed in. Dynamic routes receive `params` as a `Promise` (see `products/[slug]/page.tsx`).
- REST access goes through `src/lib/rest-client.ts` (`api.get(url, session)`), which maps 401/404 to `UnauthorizedError` / `NotFoundError`. Consul repositories live in `src/repositories/consul/*`; `API_PATHS.ORDER` (`/console/orders`) already exists.
- Domain models live in `src/models/core.ts`; enum-like backend values use a `Record<E..., { name, formalText }>` map in `src/lib/constants.ts` (`OrderStatus`, `PaymentMethod`, `DeliveryMethod`). There is no `PaymentStatus` or `DeliveryStatus` map yet.
- The header dropdown is the server component `UserProfileSection` in `src/app/_components/header/auth-section.tsx`.
- shadcn `Tabs` is a client component; `Card`, `Badge`, `Button`, `Separator` are available. Prices are rendered as `$` + `toFixed(2)` (checkout `order-summary.tsx`). `date-fns` 4 and `DATETIME_FORMATS` are available.
- `src/app/(root)/orders/pages.tsx` exists, empty and misnamed.
- Backend fields `createdAt`, `modifiedAt` and the item product fields are being added by the owner and may lag behind this change.

## Goals / Non-Goals

**Goals:**
- Server-rendered order list and details, following the profile/product page patterns.
- Keep data fetching on the server; only the tab switching runs on the client.
- Tolerate the not-yet-shipped backend fields without crashing.

**Non-Goals:**
- Client-side caching / React Query for orders (no polling, no optimistic updates).
- Pagination, search or sorting controls on the list (backend already sorts by `modifiedAt desc`).
- Any payment link logic; the Checkout button is a disabled placeholder.

## Decisions

### 1. Server components fetch, a small client component handles tabs
`orders/page.tsx` (server) authenticates, calls `fetchOrders(session)`, groups orders by payment status and passes the groups to `OrderTabs`. `OrderTabs` is itself a server component: it renders the shadcn `Tabs` primitives (already `'use client'`, uncontrolled with `defaultValue`) with server-rendered cards as children, so no extra client component is needed.
*Alternative*: fetch on the client with React Query like the cart. Rejected: orders don't change while the page is open, server fetch matches the profile page, avoids exposing a loading flash, and keeps the token server-side.

### 2. Grouping and tab visibility computed on the server
A pure function `groupOrdersByPaymentStatus(orders)` returns `{ pending, completed, cancelled }`, dropping any other status. The page renders the Cancelled tab only when `cancelled.length > 0`. Pure function means it is trivially testable and keeps `OrderTabs` dumb.

### 3. Error mapping
- List page: `UnauthorizedError` → `unauthorized()`; other errors propagate to the existing `error.tsx`.
- Details page: `NotFoundError` → `notFound()` (root `src/app/not-found.tsx`); `UnauthorizedError` → `unauthorized()`.
Repository functions (`fetchOrders`, `fetchOrderById`) just call `api.get` and let typed errors bubble, so pages decide the mapping. *Alternative*: swallow errors and return `null` like `fetchCustomerProfile`. Rejected: we need to distinguish 404 from 401.

### 4. Models
Add to `src/models/core.ts`:
- `Order` (`id`, `note?`, `discount`, `totalPrice`, `deliveryFee`, `deliveryMethod`, `paymentMethod`, `orderStatus`, `deliveryStatus?`, `paymentStatus`) and `OrderExtended extends Order` (`orderItems`, `address?`, `createdAt?`, `modifiedAt?`).
- `OrderItem` (`id`, `quantity`, `note?`, `price`, `discount`, `productId?`, `productSlug?`, `productName?`, `productBriefDescription?`, `productDescription?`).
New backend fields are optional so older responses still type-check and render. `Address` already exists and is reused.

### 5. Constants and labels
- `ROUTES.ORDERS = '/orders'`, `ROUTES.ORDER_DETAILS = (id) => \`/orders/${id}\``.
- `EPaymentStatus` / `PaymentStatus` map (`PENDING`, `COMPLETED`, `CANCELLED`) and `EDeliveryStatus` / `DeliveryStatus` map in the same style as `OrderStatus`.
- A small lookup helper (e.g. `formalTextOf(map, name)`) returns the `formalText` for a backend name, falling back to the raw name, so unknown values still display. Delivery status values mirror the backend `EDeliveryStatus`: `PREPARING`, `DELIVERING`, `DELIVERED`, `CANCELLED`.

### 5a. Verification
The storefront has no unit test runner, and adding one is out of scope. Each step is verified with `pnpm check` (Vite+ format/lint/types) and `pnpm build`, plus a manual walk-through in `pnpm dev` against the consul API.

### 6. Display helper
An `OrderHelper` in `src/lib/helpers/order.ts`, consistent with `CustomerHelper`/`ProductHelper`, provides: `shortId` (first 8 chars of the UUID, uppercased), `placedAt` (formatted with `DATETIME_FORMATS.DATE_TEXT_SHORT`, or `null` if `createdAt` is absent), `itemCount` (sum of quantities), formatted money values, and status labels. Pages and components never format raw fields themselves.

### 7. Order card navigation and disabled Checkout
The card is a `Link` to `ROUTES.ORDER_DETAILS(id)`. The Checkout button must not be nested inside the `<a>` (invalid interactive nesting), so the card is laid out as a container with the link covering the summary area and the button in a separate footer row; the button is `<Button disabled>` with a tooltip-free "Checkout" label and `aria-disabled`. Only the Pending tab passes `showCheckout`.

### 8. Placeholder thumbnail
`OrderItemThumbnail` renders a fixed-size `rounded-md bg-muted` square with a lucide `IceCreamCone` icon in `text-muted-foreground`. It accepts an optional `src` prop now unused, so a future `productImageUrl` only changes this component. No new asset file.

### 9. Header entry
Add a `DropdownMenuItem asChild` with `<Link href={ROUTES.ORDERS}>` and a lucide `Package` icon between the Profile item and the Logout form, matching the Profile item's markup.

### 10. File layout
```
src/app/(root)/orders/
  page.tsx                    (replaces empty pages.tsx)
  _components/
    index.ts
    order-tabs.tsx            'use client'
    order-card.tsx
    empty-orders.tsx
    order-status-badge.tsx
  [orderId]/
    page.tsx
    _components/
      index.ts
      order-item-row.tsx
      order-item-thumbnail.tsx
      order-address.tsx
      order-price-summary.tsx
```
Styling follows `docs/for-agent/theme.md` (theme tokens only, no hard-coded colors).

## Risks / Trade-offs

- [Backend fields not yet deployed] → All new fields optional; cards omit the date and items show a generic label without product link.
- [Backend `OrderItemDto` still has the duplicated `id` and won't compile] → Owner is fixing it; storefront does not depend on `productId`.
- [Pending tab contains COD orders and expired payments; Checkout looks actionable] → Button is visibly disabled; real behavior deferred to a later change.
- [`Tabs` is client-only] → Only the tab shell is a client component; data is serialized props, no token reaches the client.

## Open Questions

- Exact wording and icon for the empty state and the generic item label (cosmetic; decided during implementation).
