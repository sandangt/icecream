# storefront/order-tracking Specification

## Purpose

Lets a signed-in storefront customer find, list and inspect their own orders, grouped by payment status, with a details view per order.

## Requirements

### Requirement: Orders entry in the profile menu
The header profile dropdown SHALL contain an "Orders" item, placed after "Profile" and before "Logout", that navigates to `/orders`.

#### Scenario: Signed-in user opens the profile menu
- **WHEN** a signed-in user clicks the round profile avatar in the header
- **THEN** the dropdown lists "Profile", then "Orders", then "Logout"

#### Scenario: User chooses Orders
- **WHEN** the user clicks "Orders" in the dropdown
- **THEN** the storefront navigates to `/orders`

### Requirement: Order pages require sign-in
The `/orders` and `/orders/{orderId}` pages SHALL be shown only to a signed-in user. A visitor who is not signed in, or whose token the backend rejects, SHALL get the storefront's unauthorized page.

#### Scenario: Anonymous visitor opens the order list
- **WHEN** a visitor who is not signed in requests `/orders`
- **THEN** the unauthorized page is shown and no order data is requested

#### Scenario: Backend rejects the token
- **WHEN** a signed-in user requests `/orders` and the orders API responds 401
- **THEN** the unauthorized page is shown

### Requirement: Order list loads the user's orders
The `/orders` page SHALL load the signed-in user's orders from `GET /console/orders` with the user's bearer token on every visit, and SHALL list them in the order the backend returns.

#### Scenario: User with orders visits the list
- **WHEN** a signed-in user with orders requests `/orders`
- **THEN** the page shows their orders, in the order returned by the API

### Requirement: Orders are grouped into payment status tabs
The order list SHALL group orders into tabs by payment status: Pending (`PENDING`), Completed (`COMPLETED`) and Cancelled (`CANCELLED`), in that order, with Pending selected first. Orders with any other payment status SHALL NOT be listed.

#### Scenario: Orders with mixed statuses
- **WHEN** the user has one `PENDING`, two `COMPLETED` and one `CANCELLED` order
- **THEN** the Pending tab lists one order, the Completed tab two and the Cancelled tab one

#### Scenario: Default tab
- **WHEN** the user opens `/orders`
- **THEN** the Pending tab is selected

#### Scenario: Order with unknown payment status
- **WHEN** an order's payment status is missing or not one of `PENDING`, `COMPLETED`, `CANCELLED`
- **THEN** that order does not appear in any tab

### Requirement: Cancelled tab is shown only when needed
The Cancelled tab SHALL be hidden when the user has no cancelled orders. The Pending and Completed tabs SHALL always be shown, even when empty.

#### Scenario: No cancelled orders
- **WHEN** none of the user's orders has payment status `CANCELLED`
- **THEN** only the Pending and Completed tabs are shown

#### Scenario: At least one cancelled order
- **WHEN** at least one order has payment status `CANCELLED`
- **THEN** the Cancelled tab is shown

### Requirement: Empty tab state
A tab with no orders SHALL show a "no orders" message and a link to the products page.

#### Scenario: Empty Completed tab
- **WHEN** the user selects the Completed tab and has no completed orders
- **THEN** a "no orders" message and a link to `/products` are shown

#### Scenario: User has no orders at all
- **WHEN** the orders API returns an empty list
- **THEN** the Pending and Completed tabs are shown, both empty, and no Cancelled tab

### Requirement: Order summary card
Each order in a tab SHALL be shown as a card with a short order identifier, the date it was placed when the backend provides one, the total amount, the order status and the number of items.

#### Scenario: Card content
- **WHEN** an order with a creation time, a total, status `ACCEPTED` and three items is listed
- **THEN** its card shows a short order id, the placed date, the total, an "Accepted" badge and "3 items"

#### Scenario: Missing creation time
- **WHEN** an order has no creation time in the response
- **THEN** its card is still shown, without a placed date

### Requirement: Order card opens the details page
Clicking an order card SHALL navigate to `/orders/{orderId}` for that order.

#### Scenario: User clicks an order
- **WHEN** the user clicks the card of order `X`
- **THEN** the storefront navigates to `/orders/X`

### Requirement: Disabled checkout button on pending orders
Each order card in the Pending tab SHALL show a "Checkout" button that is disabled and does nothing when activated. Cards in other tabs SHALL NOT show it.

#### Scenario: Pending order card
- **WHEN** the Pending tab lists an order
- **THEN** its card shows a disabled "Checkout" button

#### Scenario: Clicking the disabled button
- **WHEN** the user clicks the disabled "Checkout" button
- **THEN** nothing happens and the user stays on `/orders`

#### Scenario: Completed order card
- **WHEN** the Completed tab lists an order
- **THEN** its card shows no "Checkout" button

### Requirement: Order details page loads one order
The `/orders/{orderId}` page SHALL load the order from `GET /console/orders/{orderId}` with the user's bearer token on every visit. When the API responds 404, the page SHALL show the storefront's not-found page.

#### Scenario: Existing order
- **WHEN** a signed-in user requests `/orders/X` for one of their orders
- **THEN** the details of order `X` are shown

#### Scenario: Unknown or foreign order
- **WHEN** a signed-in user requests `/orders/Y` and the API responds 404
- **THEN** the not-found page is shown

### Requirement: Order details content
The details page SHALL show the order identifier, placed date when available, order, delivery and payment status, delivery method, payment method, the delivery address, the order note when present, and a price summary of delivery fee, discount and total.

#### Scenario: Full order details
- **WHEN** the details page shows an order with an address and a note
- **THEN** it shows all three statuses, the delivery and payment methods, the address, the note and the delivery fee, discount and total

#### Scenario: Order without note
- **WHEN** the order has no note
- **THEN** no note section is shown

### Requirement: Order item list
The details page SHALL list each order item with a thumbnail, its product name, brief description when present, unit price, quantity, discount and item note when present. The product name SHALL link to `/products/{productSlug}` when a slug is provided. Until the backend sends product images, the thumbnail SHALL be a placeholder.

#### Scenario: Item with product data
- **WHEN** an item has product name "Vanilla" and slug `vanilla`
- **THEN** it shows a placeholder thumbnail and "Vanilla" linking to `/products/vanilla`, with price, quantity and discount

#### Scenario: Item without product data
- **WHEN** an item has no product name or slug
- **THEN** it is still listed with a placeholder thumbnail, a generic label, price, quantity and discount, and no product link
