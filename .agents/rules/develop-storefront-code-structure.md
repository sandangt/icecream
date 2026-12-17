---
paths:
  - 'icecream-ui/storefront/src/**/*.{ts,tsx,css}'
---

# Stack

Next.js 16 (App Router, Turbopack, `output: 'standalone'`), React 19, TypeScript 6 (`strict`), Tailwind v4 + shadcn/ui (Radix), TanStack Query v5, Zustand v5 + Immer, NextAuth v5 (Keycloak provider), react-hook-form + zod v4, react-toastify, date-fns, qs, STOMP over SockJS. Package manager: `pnpm`. Tooling: Vite+ (`vp`) for format, lint and check only (`vite.config.ts`); Next runs dev, build and start. For look and feel, follow `develop-storefront-theme-and-style.md` and `docs/for-agent/theme.md`. This file covers structure and code only.

# Responsibilities

Items below called **main directories and files** and their responsibilities:
- `src/app`: routes, layouts, special files (`error.tsx`, `not-found.tsx`, `unauthorized.tsx`, `loading.tsx`) and
  route-level UI. Keep `page.tsx` thin.
- `src/app/api`: route handlers only (today: NextAuth `[...nextauth]/route.ts`, which re-exports `GET`/`POST`).
- `src/components/ui`: shadcn/ui primitives (button, card, form, dialog, select, ...). Know nothing about the shop.
- `src/components/providers`: client providers mounted once in the root layout (auth, query client, context sync, toast).
- `src/hooks`: client hooks shared across routes (`useCart`, `useNotification`, `useConnectWs`, `useProfile`).
- `src/hooks/states`: Zustand stores (`useCartStore`, `useNotiStore`, `useProfileStore`). Only hooks in `src/hooks` are allowed to use them.
- `src/repositories`: all I/O with backend services, one folder per service (`consul`, `echo`, `identity`), plus `query-keys.ts` for TanStack Query keys.
- `src/lib`: framework-free code: `constants.ts`, `env.ts`, `rest-client.ts`, `utils.ts`, and `helpers/` (entity wrapper classes).
- `src/models`: API types. `core.ts` (entities), `requests/` and `responses/`, split by service (`all.ts` for shared shapes, `consul.ts`, ...).
- `src/exceptions`: error classes and error models.
- `src/global.css`: Tailwind entry and design tokens. `src/auth.d.ts`: NextAuth type augmentation. `src/instrumentation.ts`: OpenTelemetry registration.
- `public`: static files (`/img/favicon.ico`, ...).

# Rules

## Where things go
- Decide by what a component *knows* and who uses it:
  - `src/components/ui`: shop-agnostic, configured only by props. Add it with the shadcn CLI (`components.json`) or in the shadcn style. Never put routes, copy, stores or repositories in it.
  - `src/app/_components`: shop-aware UI used by more than one route group, or by root special files (header, footer, `errors/`, `PaginationControlsBase`).
  - `src/app/(root)/_components`: used by more than one route inside `(root)` (`ProductCard`, `AddToCartButton`).
  - `src/app/(root)/<route>/_components`: used by one route only. Move it up to the nearest common parent's `_components` only when a second route needs it.
  - A component folder for a multi-file widget is allowed inside `_components` (e.g. `header/`, `errors/`), with its own `index.ts(x)`.
- Non-component code:
  - Used by one component: keep it in that file, unexported (zod schema, `initialXxxData()`, local constants, local types).
  - View-model types shared by routes (pagination, sorting UI state): `src/app/_models`.
  - API entity, request and response types: `src/models`. Entity logic and safe accessors: `src/lib/helpers`.
  - Values used across the app (routes, API paths, enums, formats): `src/lib/constants.ts`.
  - Shared client logic that combines store, query and session: `src/hooks/<domain>.ts`. Its state: `src/hooks/states/<domain>.ts`.
  - Any `fetch` to a backend: `src/repositories/<service>/<resource>.ts`. Never call `fetch`/`api` from components or hooks.
- Before moving anything, grep for its users. `_components/` holds only components and its `index.ts`.

## Pages and layouts
- `page.tsx`, `layout.tsx` and special files are Server Components by default and use a default export: `const Page = async (...) => ...` then `export default Page`. Use `FC<Props>` or `NextPage<Props>` for typed props.
- `params` and `searchParams` are `Promise`s: `const { slug } = await params`. Never read them synchronously (removed in Next 16).
- Server work happens in the page: `auth()` from `@/repositories/identity`, repository calls, wrap results in a helper, then pass plain data as props.
- Auth guard for protected pages (copy this shape):
  ```tsx
  const session = await auth()
  const sessionHelper = new SessionHelper(session)
  if (!sessionHelper.isLoggedIn()) {
    unauthorized()
  }
  ```
  `unauthorized()` renders `src/app/unauthorized.tsx` (`experimental.authInterrupts`). For a missing entity use `redirect(ROUTES.<X>_NOT_FOUND)` or `notFound()`.
- When a page needs client interactivity at the top level, put it in `_components/client-component.tsx` exporting `<Name>Page` (`CartPage`, `CheckoutPage`), and render it from `page.tsx`.
- Small, page-only presentational sections may live in `page.tsx` below the default export (`BannerSection`, `BackToProductsBtn`). Move them to `_components` once they grow or need `'use client'`.
- Route groups: `(root)` holds the shop pages and its `layout.tsx` adds `Header`, `<main className="container ...">` and `Footer`. Pages that must not have the shop chrome go outside `(root)`.

## Server and client components
- Add `'use client'` only when a component uses state, effects, event handlers, browser APIs or client hooks (`useSession`, `useRouter`, TanStack Query, stores). Keep it on the smallest component possible.
- Server components may render client components, not the reverse with server imports. Pass server-fetched data as props.
- Never put `'use server'` at the top of a component file. Use it only inside inline server actions (`<form action={async () => { 'use server'; await signIn('keycloak') }}>`) or in a dedicated actions file.
- Never touch `window`, `document` or `localStorage` in server code. `src/lib/env.ts` already branches on `typeof window`.
- Session on the server: `auth()` → `SessionHelper.isLoggedIn()` / `.data()`. Session on the client: `useSession()` → `SessionHelper.isLoggedInClient()` / `.dataClient()`. Never mix them. Login from the client: `signIn('keycloak')` from `next-auth/react`.

## Components
- Arrow function components with named exports and typed props:
  ```tsx
  type Props = { product: ProductExtended }
  export const AddToCartButton: FC<Props> = ({ product }) => { ... }
  ```
  The main component's props type is `Props`; props of a secondary component in the same file are `<Name>Props`.
- One exported component per file. Unexported helper components in the same file are fine.
- Split a component that grows past about 150 lines (e.g. `product-feedback.tsx` at 500+ lines needs splitting before more features go in).
- Images: `next/image`. A new remote host must be added to `images.remotePatterns` in `next.config.js`. Build storage URLs with `makeStorageUrl()` or helper getters (`ProductHelper.avatarUrl`).
- Links: `next/link` with `ROUTES` from `@/lib/constants`. Don't hard-code paths. Add a missing route to `ROUTES` first.
- Icons: `lucide-react`. Toasts: `toast` from `react-toastify` (provider is already mounted).
- shadcn files in `src/components/ui` keep shadcn's generated style (`React.forwardRef`, `function`, `displayName`). Don't rewrite them to the app style.

## Data fetching and state
- Repositories (`src/repositories/<service>/<resource>.ts`):
  - Build URLs with `generateUrl(CONSUL_URL | ECHO_URL, [API_PATHS.X, ...segments], searchParams)` and call `api.get|post|put|patch|delete<T>(url, session?, payload?)` from `@/lib/rest-client`.
  - Naming: `fetchX` / `requestX` for reads and commands, `queryX` for filtered/paginated lists, `_requestX` for private raw calls wrapped by a public safe one.
  - Read functions used for rendering catch errors and return a safe empty value (`null`, `[]`, `{ data: [], page: 0, totalPages: 0, total: 0 }`). Mutations let errors throw. Always `return await` inside `try`.
  - Multipart or non-JSON calls still go through one shared error mapper (status → exception). Don't copy the status `switch` into each function.
  - New API path: add it to `API_PATHS` (grouped with `//#region <SERVICE>`).
- Client server-state: TanStack Query.
  - Query keys are factory functions in `src/repositories/query-keys.ts`, named `FETCH_<WHAT>_BY_<KEY>` and returning an array beginning with the resource name.
  - Mutations take one object argument: `mutationFn: ({ session, payload }) => requestX(session, payload)`. Show `toast.success` in `onSuccess` and `toast.error` in `onError`, not right after `mutate()`.
  - Imperative loads inside hooks use `queryClient.fetchQuery({ queryKey, queryFn })`.
- Client state: Zustand stores in `src/hooks/states/<domain>.ts`, shaped like:
  ```ts
  type State = { ... }
  type Action = { setX: (...) => void; getX: () => X }
  const INIT_STATE: State = { ... }
  export const useXStore = create<State & Action>()(
    immer((_set, _get) => ({
      ...INIT_STATE,
      setX: (value) => _set((state) => { state.x = value }),
      getX: () => _get().x,
    })),
  )
  ```
  `enableMapSet()` is called once in `src/hooks/states/index.ts`. Components use the wrapping hook from `@/hooks` (`useCart`), not the store directly. The hook combines store + mutation + session and returns a plain object.
- App-wide sync after login (cart, notifications, profile, WebSocket) lives in `ContextProvider`. Don't add a second sync.
- Forms: react-hook-form + zod + shadcn `Form` components:
  - `import * as z from 'zod'`, `const xxxFormSchema = z.object({...})`, `type XxxFormFields = z.infer<typeof xxxFormSchema>`.
  - Default values come from an `initialXxxData(data)` function in the same file. Use `mode: 'onChange'`.
  - Disable submit with `formState` (`!isDirty || !isValid`).

## Environment and constants
- Read env only through `src/lib/env.ts`. A value needed in the browser must be added to `ClientEnvConf` and to `EnvHeaderScript` in `src/app/layout.tsx` (it is injected as `window.__ENV__` at runtime, so no `NEXT_PUBLIC_`). Never expose secrets (`AUTH_KEYCLOAK_SECRET`, `STORAGE_SECRET_KEY`) to the client.
- Backend enums are pairs: `export enum EXxx { ... }` and `export const Xxx: Record<EXxx, IcecreamEnumInterface> = { [EXxx.A]: { name: 'A', formalText: 'A' } }`. Send `name` to the API, show `formalText` to users. Wrap each pair in `//#region Xxx`.
- Date formats come from `DATETIME_FORMATS` with `date-fns` `format()`.

## Helpers (`src/lib/helpers`)
- One class per entity: `XxxHelper` wraps a possibly-null entity. Provide `isEmpty()`, `get()` (throws `NotFoundError` when empty), `orElseNull()`, and getters with safe defaults (`''`, `[]`, `null`).
- Private fields use the `__name` prefix. Use helpers to guard and read data. Pass `helper.get()` (plain data) to components, never the helper instance across the server/client boundary.

## Imports and exports
- `src/app` is the top layer. Other main directories must not import from `src/app`.
- Allowed direction: `components/ui` → `lib/utils`; `lib` ↔ `exceptions`, `models`; `repositories` → `lib`, `models`, `exceptions`; `hooks` → `repositories`, `lib`, `models`; `components/providers` → `hooks`, `lib`; `app` → anything.
- Barrels (`index.ts`): `src/hooks`, `src/hooks/states`, `src/models` (+ `requests/`, `responses/`), `src/exceptions`, `src/lib/helpers`, `src/components/providers`, each `src/repositories/<service>`, every `_components` and `_models` folder. Export only what is used outside the folder. Barrel style used in this repo:
  ```ts
  import { CartPage } from './client-component'

  export { CartPage }
  ```
  Use `import type` + `export { ... }` for type-only barrels.
- No barrel: `src/components/ui` (import per file: `@/components/ui/button`), `src/lib` root files (`@/lib/constants`, `@/lib/utils`, `@/lib/env`, `@/lib/rest-client`), `@/repositories/query-keys`.
- Import from the barrel, not deep paths, unless inside the same folder.
- Relative imports for fewer than three `..`, otherwise `@/` (e.g. `../_components` but `@/app/(root)/_components`).
- Import order is enforced by the formatter (Oxfmt `sortImports` in `vite.config.ts`): builtin, third-party, `@/`, relative, one blank line between groups, specifiers sorted. `pnpm check` fails on unsorted imports. Run `pnpm format` instead of ordering by hand. Use inline `type` (`import { type FC, type ReactNode } from 'react'`) for type-only names.

## Files, naming and exports
- Files and folders: kebab-case (`cart-dropdown.tsx`, `pagination-controls-wrapper.tsx`). Next special files keep their names (`page.tsx`, `layout.tsx`, `route.ts`, ...).
- Named exports everywhere, except Next special files (default export) and `auth.config.ts`.
- Components, types, classes: `PascalCase`. Functions, variables, hooks: `camelCase` (`useXxx`). Module constants, query-key factories and constant maps: `UPPER_SNAKE_CASE` (`ROUTES`, `API_PATHS`, `INIT_STATE`).

## TypeScript and style
- `strict: true`. Avoid `any` (Oxlint warns): use `unknown` and narrow, or the real type from `@/models`. No `@ts-ignore` / non-null `!` without a comment saying why.
- Entities in `src/models/core.ts` are `interface`s, with `XxxExtended extends Xxx` for enriched API shapes. Props, requests, responses, form fields and store state are `type`.
- Arrow functions for components, hooks, repositories and new utils. Classes only for helpers and exceptions.
- Formatting (Oxfmt via `pnpm format`): 2 spaces, single quotes, no semicolons, trailing commas, `printWidth: 100`. `src/components/ui` is not formatted. Run `pnpm check` (format, lint with Oxlint incl. TanStack Query rules, type check) before finishing. Lint warnings are allowed; errors are not.
- No `console.log` in committed code (use `console.error` in error paths only). Comment only when necessary.

# Errors
- `rest-client` maps HTTP status to `BadRequestError`, `UnauthorizedError`, `ForbiddenError`, `NotFoundError`, `InternalServerError` (all extend `ApiError`, each has a static `getName()`). Throw these, don't invent new ad-hoc errors.
- App error codes: add an `IcErrorModel('Name', 'ST00xx', 'message')` constant in `src/exceptions/index.ts` and throw `new IcRuntimeException(model, ...extra)`. Keep codes sequential.
- `src/app/error.tsx` (client) dispatches on `error.message` against `XError.getName()` to `UnauthorizationError` or `GeneralError` from `src/app/_components`. Add a case there for a new user-facing error screen.
- Never show raw `error.message` or stacks to users. `GeneralError` shows only `error.digest`.
- Mutation failures are handled in `onError` with a toast. Error boundaries don't catch async/event errors.

# Dependencies
- Prefer existing utilities (`generateUrl`, `generateUrlPath`, `cn`, helpers, `api`) and installed libraries before adding one.
- Stay compatible with the installed Next 16, React 19, TypeScript 6, Tailwind v4, NextAuth v5 beta, zod v4 and TanStack Query v5. Never upgrade them as a side effect of a feature. Add shadcn components through `components.json` settings.
