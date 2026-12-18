# Proposal

## Why

Customers can place orders in the storefront but have no way to see them afterwards: there is no order list, no order details view and no entry point in the header. Consul now exposes `GET /console/orders` and `GET /console/orders/{id}` for the signed-in user, so the storefront can finally show order history and status.

## What Changes

- Add an **Orders** item to the header profile dropdown, placed between **Profile** and **Logout**, linking to `/orders`.
- Add an order tracking page at `/orders` that loads all of the signed-in user's orders and groups them into tabs by payment status: **Pending**, **Completed**, **Cancelled**. The Cancelled tab is hidden when there are no cancelled orders; Pending and Completed are always shown. Orders with an unknown payment status are not listed.
- Each order in a tab is clickable and opens its details page. Orders in the Pending tab also show a **Checkout** button that is rendered **disabled** (payment redirection is out of scope for this change).
- Add an order details page at `/orders/{orderId}` that loads one order and shows its items (placeholder thumbnail, product name linking to the product page, price, quantity, discount), delivery address, order/delivery/payment status and a price summary.
- Unauthenticated visitors get the unauthorized page; an order that does not exist (or belongs to someone else) gets the not-found page.
- Add storefront response models, constants (routes, payment/delivery status labels) and repository functions for the two order endpoints.
- Fix the misnamed, empty `src/app/(root)/orders/pages.tsx` (Next.js only routes `page.tsx`).

## Capabilities

### New Capabilities

- `storefront/order-tracking`: How a signed-in storefront customer reaches, lists, filters by payment status and inspects their own orders.

### Modified Capabilities

_None._

## Impact

- **Code**: `icecream-ui/storefront` only:
  - `src/app/_components/header/auth-section.tsx` (dropdown item)
  - `src/app/(root)/orders/**` (new list and details pages and their components)
  - `src/lib/constants.ts`, `src/models/responses/**`, `src/repositories/consul/orders.ts`
- **APIs consumed**: `GET /console/orders`, `GET /console/orders/{id}` (bearer token).
- **Backend dependency (done by the owner, out of scope here)**: the response must include `createdAt`/`modifiedAt` (epoch millis) on orders, `productId`, `productSlug`, `productName`, `productBriefDescription`, `productDescription` on order items (with the duplicated `id` removed), and the corrected `Cancelled` label. The storefront treats the new fields as optional so it degrades gracefully until they ship.
- **Out of scope**: payment links / retrying payment, product images for order items, any change under `icecream-system/**`.
