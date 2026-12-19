# storefront/notifications Specification

## Purpose

Defines how a signed-in storefront customer is told about and reads their bell notifications: the header dropdown, copying payment OTP codes, expanding long messages, the full notifications page and the unread badge on the browser tab.

## Requirements

### Requirement: Notifications dropdown shows recent unread messages
The header bell SHALL open a notifications panel listing the signed-in user's unread messages, newest first, at most 5 of them, with a heading and the number of unread messages. With no unread messages it SHALL show a "no new notifications" message.

#### Scenario: More than five unread messages
- **WHEN** the user has 8 unread messages and opens the bell panel
- **THEN** the 5 newest are listed, newest first, and the heading shows 8 new

#### Scenario: No unread messages
- **WHEN** the user has no unread messages and opens the bell panel
- **THEN** a "no new notifications" message is shown

### Requirement: Notification panel stays open while interacting
Selecting text, copying a code or expanding a message inside the notifications panel SHALL NOT close the panel. The panel SHALL close on an outside click, the Escape key or the bell button.

#### Scenario: Copy inside the panel
- **WHEN** the user clicks the copy button of an OTP message in the panel
- **THEN** the panel stays open

#### Scenario: Escape closes the panel
- **WHEN** the panel is open and the user presses Escape
- **THEN** the panel closes

### Requirement: Message type is visible
Each notification SHALL show an icon for its type: checkout, payment, payment OTP or delivery. A message with any other or missing type SHALL show a generic notification icon.

#### Scenario: Delivery message
- **WHEN** a message of type `DELIVERY` is listed
- **THEN** it shows the delivery icon

#### Scenario: Unknown type
- **WHEN** a message has a type that is not one of the four known types
- **THEN** it shows the generic notification icon and is otherwise listed normally

### Requirement: Notification time
Each notification SHALL show when it was created: a relative time (for example "2 minutes ago") when it is less than 24 hours old, otherwise a short date (for example "Dec 3, 2026").

#### Scenario: Recent message
- **WHEN** a message was created 5 minutes ago
- **THEN** its time reads as a relative time

#### Scenario: Older message
- **WHEN** a message was created 3 days ago
- **THEN** its time reads as a short date

### Requirement: Payment OTP code can be copied
A notification of type `PAYMENT_OTP` SHALL show its content as a prominent code with a copy button. Activating the button SHALL copy the exact code to the clipboard and confirm with a success toast and a temporary check icon. If the clipboard is unavailable, an error toast SHALL be shown and the code SHALL remain selectable.

#### Scenario: Copy succeeds
- **WHEN** the user activates the copy button of an OTP message with code `482913`
- **THEN** the clipboard contains `482913`, a success toast appears and the button briefly shows a check icon

#### Scenario: Clipboard unavailable
- **WHEN** copying fails because the clipboard is not available
- **THEN** an error toast appears and the code can still be selected and copied manually

### Requirement: Notification text is selectable
The title and content of every notification SHALL be selectable as text, in the panel and on the notifications page.

#### Scenario: Select message text
- **WHEN** the user drags over a notification's content
- **THEN** the text is selected and can be copied with the system copy command

### Requirement: Long messages can be expanded in the panel
In the notifications panel, non-OTP message content SHALL be limited to two lines. When the content is longer than two lines, a "Show more" control SHALL reveal the full content and change to "Show less", which restores the two-line view. Content that fits in two lines SHALL NOT show the control.

#### Scenario: Long message
- **WHEN** a message's content takes more than two lines
- **THEN** two lines and a "Show more" control are shown, and activating it shows the full content with a "Show less" control

#### Scenario: Short message
- **WHEN** a message's content fits in two lines
- **THEN** no "Show more" control is shown

### Requirement: View all link
The notifications panel SHALL always end with a "View All Notifications" link to `/notifications`, including when there are no unread messages.

#### Scenario: Open the full list
- **WHEN** the user activates "View All Notifications"
- **THEN** the storefront navigates to `/notifications` and the panel closes

### Requirement: Notifications page requires sign-in
The `/notifications` page SHALL be shown only to a signed-in user; anyone else SHALL get the storefront's unauthorized page.

#### Scenario: Anonymous visitor
- **WHEN** a visitor who is not signed in requests `/notifications`
- **THEN** the unauthorized page is shown

### Requirement: Notifications page lists all notifications
The `/notifications` page SHALL list all of the user's notifications, read and unread, newest first, each with its full content (no clamping), type icon, time and OTP copy button where applicable. Unread notifications SHALL be visually marked.

#### Scenario: Mixed read and unread
- **WHEN** the user has read and unread notifications and opens `/notifications`
- **THEN** all are listed newest first and only the unread ones carry the unread marker

#### Scenario: Long message on the page
- **WHEN** a long message is listed on the page
- **THEN** its full content is shown without a "Show more" control

### Requirement: Notifications page loads more on demand
The page SHALL first show the 20 newest notifications. While more remain, a "Load More" button SHALL show the next 20; it SHALL disappear when all are shown.

#### Scenario: Thirty notifications
- **WHEN** the user has 30 notifications
- **THEN** 20 are shown with a "Load More" button, and activating it shows all 30 and hides the button

### Requirement: Notifications page empty state
When the user has no notifications, the page SHALL show an empty state with a message and a link to the products page.

#### Scenario: No notifications
- **WHEN** the user has no notifications and opens `/notifications`
- **THEN** an empty state with a link to `/products` is shown

### Requirement: Unread count on the browser tab
While the bell shows an unread count badge, the browser tab title SHALL be prefixed with the same number in parentheses, using "99+" above ninety-nine, and the tab icon SHALL stay unchanged. The prefix SHALL be kept across page navigation and removed when the bell badge is hidden or the count is zero.

#### Scenario: Twelve unread messages
- **WHEN** the bell badge shows 12 on a page titled "IceCream Shop"
- **THEN** the tab title reads "(12) IceCream Shop" and the tab icon is the normal site icon

#### Scenario: Navigating keeps the count
- **WHEN** the bell badge shows 12 and the user navigates to another page
- **THEN** the new page's tab title still starts with "(12) "

#### Scenario: Count cleared
- **WHEN** the user opens the bell panel and the bell badge hides
- **THEN** the tab title returns to the page title without a prefix
