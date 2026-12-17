# identity/login-theme Specification

## Purpose

Defines how the IceCream Keycloak login pages look and behave, so that signing in, registering and recovering an account feel like part of the storefront on every device. It also defines how the theme ships in the identity image.

## Requirements

### Requirement: Storefront brand tokens
Every login page SHALL use the storefront's design tokens: cream background `#FFF9F0`, near-black text `#030712`, orange primary `#FF9D52` with dark brown text `#371B06` on it, coral accent `#F48B8B`, warm borders `#E4DBCD`, a 0.5rem base radius and the Inter font. The pages SHALL NOT use colors outside this token set.

#### Scenario: Primary action uses brand orange
- **WHEN** a user opens the login page
- **THEN** the sign-in button has background `#FF9D52` and text color `#371B06`

#### Scenario: Legacy colors are gone
- **WHEN** any login page is rendered
- **THEN** none of the previous theme colors `#0055b8`, `#00754a` or `#b8082a` appears in the computed styles, and the old orange-circles wallpaper (`#FB9729`/`#FF6B00`) is not loaded

#### Scenario: Typography matches storefront
- **WHEN** any login page is rendered
- **THEN** body and heading text use the Inter font family, and the Muli font is not loaded

### Requirement: Brand mark
Every login page SHALL show the icecream icon next to the "Icecream" wordmark in the header, and SHALL use the icon as the page favicon. The icon SHALL use only the storefront's color tokens and SHALL stay recognizable at 16x16 pixels.

#### Scenario: Header shows icon and wordmark
- **WHEN** any login page is rendered
- **THEN** the header shows the icecream icon followed by the "Icecream" wordmark, and the icon has an empty alt text or is aria-hidden, because the wordmark already names the brand

#### Scenario: Favicon
- **WHEN** a login page is open in a browser tab
- **THEN** the tab shows the icecream icon as its favicon

### Requirement: Decorative background
Every login page SHALL show the branded background behind the card. The background SHALL be purely decorative, invisible to assistive technology, drawn only in token colors at low opacity, and SHALL NOT reduce the contrast of the card or any text.

#### Scenario: Wide viewport
- **WHEN** a login page is opened on a 1440px-wide viewport
- **THEN** the branded background fills the page behind the card, and the card keeps its solid card background and border, so all text keeps its normal contrast

#### Scenario: Narrow viewport
- **WHEN** a login page is opened on a 375px-wide viewport
- **THEN** the background scales to the viewport without causing horizontal scrolling

#### Scenario: Hidden from assistive technology
- **WHEN** a screen reader reads a login page
- **THEN** it announces nothing for the background

### Requirement: Every login page is styled
Every page Keycloak can show from the `icecream` login theme SHALL render inside the same branded layout: brand header, card and token styles. This includes pages without a custom design, such as reset password, update password, verify email, OTP, terms, info, error and logout confirmation.

#### Scenario: Reset password page is branded
- **WHEN** a user follows "Forgot password?" and the reset-credentials page opens
- **THEN** the page shows the same brand header (icon and wordmark), background, card, fonts and colors as the login page

#### Scenario: Error page is branded
- **WHEN** Keycloak shows an error page (for example, an expired action link)
- **THEN** the error message appears in the branded card in the destructive color token, and the page offers a link back to the application

### Requirement: Login form
The login page SHALL show a labelled username-or-email field, a labelled password field with a show/hide toggle and a primary sign-in button. When the realm allows registration, it SHALL also show a link to register.

#### Scenario: Password visibility toggle
- **WHEN** the user activates the show/hide control next to the password field
- **THEN** the password switches between hidden and plain text, and the control's accessible name reflects the current state

#### Scenario: Registration enabled
- **WHEN** the realm has registration enabled
- **THEN** the login page shows a link to the registration page

#### Scenario: Registration disabled
- **WHEN** the realm has registration disabled
- **THEN** no registration link is shown

### Requirement: Realm-driven login options
The login page SHALL show a "Remember me" checkbox when the realm has remember-me enabled, and a "Forgot password?" link when the realm allows password reset. It SHALL hide each one when the realm turns it off.

#### Scenario: Local realm shows both options
- **WHEN** the local realm (rememberMe and resetPasswordAllowed both true) renders the login page
- **THEN** both the "Remember me" checkbox and the "Forgot password?" link are visible

#### Scenario: Dev realm hides both options
- **WHEN** the dev realm (rememberMe and resetPasswordAllowed both false) renders the login page
- **THEN** neither the "Remember me" checkbox nor the "Forgot password?" link is shown

### Requirement: Registration form
The registration page SHALL show labelled fields for first name, last name, email, username (unless the realm uses email as username), password and password confirmation. It SHALL also show a primary register button and a link back to login.

#### Scenario: Email as username
- **WHEN** the realm has registrationEmailAsUsername enabled
- **THEN** the username field is not shown on the registration page

#### Scenario: Back to login
- **WHEN** the user activates "Back to login" on the registration page
- **THEN** the browser navigates to the login page

### Requirement: Field-level validation feedback
When Keycloak reports a validation error for a field, the theme SHALL show the message directly below that field in the destructive color and mark the field `aria-invalid="true"`. Page-level messages SHALL appear as an alert inside the card, in normal document flow, above the form.

#### Scenario: Invalid credentials
- **WHEN** a user submits the login form with a wrong password
- **THEN** an error alert appears inside the card above the form, without overlapping any field

#### Scenario: Registration field error
- **WHEN** a user submits the registration form with an email that is already taken
- **THEN** the error message appears directly below the email field, and that field has `aria-invalid="true"`

### Requirement: Responsive layout
Every login page SHALL declare a responsive viewport and lay out without horizontal scrolling from 320px wide upward. The card SHALL fill the available width on narrow screens and be capped at a readable maximum width on wide screens.

#### Scenario: Mobile viewport
- **WHEN** the login page is opened on a 375px-wide viewport
- **THEN** the card and all fields fit within the screen width, with no horizontal scrollbar

#### Scenario: Desktop viewport
- **WHEN** the login page is opened on a 1440px-wide viewport
- **THEN** the card is centered and does not grow beyond its maximum width

### Requirement: Accessible form controls
Every input on the login pages SHALL have a programmatically associated label. Interactive elements SHALL be keyboard reachable in visual order and SHALL show a visible focus ring in the primary color.

#### Scenario: Keyboard sign-in
- **WHEN** a keyboard-only user tabs through the login page
- **THEN** focus moves through username, password, the visibility toggle, remember me (if shown), sign-in and the links, in that order, and each focused element shows an orange focus ring

### Requirement: Theme packaging in the identity image
The identity image SHALL include the login theme under the name `icecream`, so the realm setting `loginTheme: icecream` works with no realm changes. The image SHALL build from the `icecream-system/identity` context alone.

#### Scenario: Image build from module context
- **WHEN** the identity image is built with `icecream-system/identity` as the Docker build context
- **THEN** the build succeeds and the resulting Keycloak offers a login theme named `icecream`

#### Scenario: Realm import uses the theme
- **WHEN** the built image starts with `--import-realm` using `realm-export-dev.json`
- **THEN** the realm's login page renders with the new theme

#### Scenario: Dev compose uses the themed image
- **WHEN** the dev compose stack starts the `identity` service
- **THEN** its login page renders with the `icecream` theme and the local realm's options (Remember me, Forgot password, Register)
