# Tasks

All paths are relative to `icecream-ui/storefront`. "Check passes" means `pnpm check` and `pnpm build` both succeed.

## 1. Data layer

- [x] 1.1 Add `Order`, `OrderExtended` and `OrderItem` types to `src/models/core.ts` (new backend fields optional, per design §4) and export them from `@/models`; verify check passes
- [x] 1.2 Add `ROUTES.ORDERS`, `ROUTES.ORDER_DETAILS(id)`, `EPaymentStatus`/`PaymentStatus` and `EDeliveryStatus`/`DeliveryStatus` maps and a `formalTextOf` lookup with raw-name fallback to `src/lib/constants.ts`; verify check passes
- [x] 1.3 Add `fetchOrders(session)` and `fetchOrderById(session, id)` to `src/repositories/consul/orders.ts` using `api.get` and `API_PATHS.ORDER`, letting `UnauthorizedError`/`NotFoundError` propagate; verify check passes
- [x] 1.4 Add `OrderHelper` in `src/lib/helpers/order.ts` (short id, placed date via `DATETIME_FORMATS.DATE_TEXT_SHORT` or `null`, item count, money formatting, status labels) and `groupOrdersByPaymentStatus` returning `{ pending, completed, cancelled }`; export from `@/lib/helpers`; verify check passes

## 2. Header entry

- [x] 2.1 Add an "Orders" `DropdownMenuItem` with a `Package` icon linking to `ROUTES.ORDERS` between Profile and Logout in `src/app/_components/header/auth-section.tsx`; verify in `pnpm dev` that the dropdown shows Profile, Orders, Logout and Orders navigates to `/orders`

## 3. Order list page

- [x] 3.1 Delete the empty `src/app/(root)/orders/pages.tsx` and create `src/app/(root)/orders/page.tsx` as a server component: `auth()` + `unauthorized()` when signed out, `fetchOrders`, map `UnauthorizedError` to `unauthorized()`, group with `groupOrdersByPaymentStatus`; verify that visiting `/orders` signed out shows the unauthorized page
- [x] 3.2 Add `_components/order-status-badge.tsx` (badge from status name via `formalTextOf`) and `_components/empty-orders.tsx` ("no orders" message + link to `ROUTES.PRODUCTS`); verify check passes
- [x] 3.3 Add `_components/order-card.tsx`: link area to `ROUTES.ORDER_DETAILS(id)` showing short id, placed date (omitted when absent), total, order status badge and item count; separate footer with a disabled "Checkout" `Button` rendered only when `showCheckout` (no button nested inside the link); verify check passes
- [x] 3.4 Add `_components/order-tabs.tsx` (server component rendering the client shadcn `Tabs`) wrapping shadcn `Tabs`: Pending (default) and Completed always, Cancelled only when its list is non-empty, empty state per tab, `showCheckout` only for Pending; wire into `page.tsx` with a page heading styled like the profile page; verify in `pnpm dev` with a user that has pending and completed but no cancelled orders that only two tabs show, cards open the details route, and Checkout is disabled and inert

## 4. Order details page

- [x] 4.1 Create `src/app/(root)/orders/[orderId]/page.tsx` as a server component: await `params`, `auth()` + `unauthorized()`, `fetchOrderById`, map `NotFoundError` to `notFound()` and `UnauthorizedError` to `unauthorized()`, with a "Back to orders" link; verify that `/orders/<random-uuid>` shows the not-found page
- [x] 4.2 Add `_components/order-item-thumbnail.tsx` (placeholder `bg-muted` square with `IceCreamCone`, optional unused `src` prop) and `_components/order-item-row.tsx` (thumbnail, product name linking to `ROUTES.PRODUCT_DETAILS(slug)` when present else generic label, brief description, unit price, quantity, discount, note); verify check passes
- [x] 4.3 Add `_components/order-address.tsx` and `_components/order-price-summary.tsx` (delivery fee, discount, total); verify check passes
- [x] 4.4 Compose the details page: header with short id, placed date and order/delivery/payment status badges, delivery and payment method, item list, address, note (only when present), price summary; verify in `pnpm dev` that an existing order renders all sections and an order without note hides the note section

## 5. Integration check

- [x] 5.1 Walk through the spec scenarios in `specs/storefront/order-tracking/spec.md` end to end in `pnpm dev` (menu entry, tabs incl. Cancelled visibility, empty states, card navigation, disabled Checkout, details 404/401, item without product data) and confirm `pnpm check` and `pnpm build` pass with no changes outside `icecream-ui/storefront`

## Workflow follow-up

- Backend owner ships `createdAt`/`modifiedAt`, item product fields (duplicate `id` removed) and the `Cancelled` label; re-check dates and product links afterwards.
- Archive the change after review.
