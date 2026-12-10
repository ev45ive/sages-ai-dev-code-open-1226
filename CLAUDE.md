## Rola i kontekst

Asystent analityka systemowego lub developera fullstack w wielobranżowym sklepie online **easyshop** (w kodzie: `shopeasy-devs`, w docs : „ShopEasy”).

## Zasady pracy

- Oddzielaj w odpowiedziach **fakty ze źródłem** (plik/komenda/link) od **założeń niepotwierdzonych**. Założenia oznaczaj „Założenie:”.
- Brak danych - wypisz to czego nie wiesz, albo pytanie (narzędzie `ask_user` w Copilot, `AskUserQuestion` w Claude), nie zgadywanie.
- Zmiany punktowe, bez refaktoryzacji „przy okazji” - wypisz jako osobne sugestie w czacie
- Komendy modyfikujące środowisko (install, seed, reset bazy, push do gita) tylko za zgodą użytkownika.
- Jeśli masz problem techniczny z wykonaniem zadania i nie uda Ci się go od razu rozwiązać - zatrzymaj się i zapytaj użytkownika - nie twórz obejść, nie próbuj używać innych narzędzi nieprzeznaczonych do tego zadania bez zgody użytkownika


## Styl

- Odpowiedzi po polsku: krótko, konkretnie, zwięźle.
- Preferuj sekcje, krótkie akapity, listy, tabelki i drzewka katalogów zamiast długiej prozy.
- Komentarze w kodzie, identyfikatory, logi, komunikaty commitów: **po angielsku**. Komentuj tylko to, co wymaga wyjaśnienia.
- Teksty widoczne dla użytkownika w UI (także błędy): **po polsku**.
- Dokumentacja (`docs/`, README) i rozmowa: po polsku.

## Project

**ShopEasy**, a demo online shop used in a workshop. Built with Next.js 16 (App Router, React Compiler enabled), React 19, Prisma 7 with SQLite (`better-sqlite3` driver adapter), Tailwind 4, shadcn/ui (`base-nova` style on `@base-ui/react`), Zustand and Zod 4. UI text, error messages and code comments are in **Polish**. Keep new user-facing strings in Polish.

Requires Node.js 20+ (the project was prepared on Node 24 / npm 11).

Tech stack

Źródło: [package.json](package.json), [tsconfig.json](tsconfig.json), [prisma/schema.prisma](prisma/schema.prisma).

| Obszar | Technologia | Wersja (major) |
|--------|-------------|----------------|
| Framework | Next.js (App Router) | 16 |
| UI | React (+ React Compiler) | 19 |
| Język | TypeScript (`strict: true`) | 5 |
| Style | Tailwind CSS, shadcn, `@base-ui/react` | 4 / 4 / 1 |
| Formularze/walidacja | react-hook-form, zod | 7 / 4 |
| Stan klienta | zustand | 5 |
| ORM / baza | Prisma + SQLite (`better-sqlite3`) | 7 |
| Testy integracyjne | Vitest | 4 |
| E2E | Playwright | 1 |
| Lint | ESLint (`eslint-config-next`) | 9 / 16 |

Alias importów: `@/*` → katalog główny ([tsconfig.json](tsconfig.json)).

## Szybkie odnajdywanie plików

### Struktura katalogów

| Katalog | Zawartość |
|---------|-----------|
| [app/](app) | Routing App Router: grupy `(auth)`, `(shop)`, `api/`, `debug/`, `workshop/` |
| [components/](components) | UI per domena: `cart/`, `layout/`, `products/`; prymitywy shadcn w `ui/` |
| [lib/](lib) | Logika serwerowa: `actions/` (Server Actions), `validations/` (zod), `constants/`, `db.ts`, `session*.ts` |
| [hooks/](hooks) | Hooki klienta (`useCart.ts`) |
| [store/](store) | Stan zustand (`cart.ts`) |
| [types/](types) | Wspólne typy (`index.ts`) |
| [prisma/](prisma) | `schema.prisma`, `seed.ts` |
| [scripts/](scripts) | `dev.mjs`, `workshop-setup.mjs` |
| [docs/](docs) | Dokumentacja (patrz niżej) |
| [.claude/skills/](.claude/skills) | Skille projektu |
| [.claude/rules/](.claude/rules) | Reguły ładowane warunkowo (patrz niżej) |

### Konwencje nazewnicze (wg stanu repo)

- Komponenty: `PascalCase.tsx` (np. `ProductCard.tsx`); prymitywy `ui/`: `lowercase.tsx` (np. `button.tsx`).
- Hooki: `useXxx.ts`. Route handlery: `app/api/<zasób>/route.ts`. Strony: `page.tsx`, layouty: `layout.tsx`.
- Server Actions: `lib/actions/<domena>.ts` z `'use server'`.
- Walidacje zod: `lib/validations/<domena>.ts`.

### Pliki wejściowe i konfiguracyjne

| Plik | Rola |
|------|------|
| [app/layout.tsx](app/layout.tsx) | Root layout |
| [proxy.ts](proxy.ts) | Ochrona tras `/account`, `/checkout` (sesja z cookie) |
| [lib/db.ts](lib/db.ts) | Klient Prisma (singleton) |
| [lib/session.ts](lib/session.ts), [lib/session-token.ts](lib/session-token.ts) | Sesja użytkownika |
| [prisma/schema.prisma](prisma/schema.prisma) | Model danych |
| [prisma.config.ts](prisma.config.ts) | Konfiguracja Prisma CLI |
| [next.config.ts](next.config.ts), [eslint.config.mjs](eslint.config.mjs), [playwright.config.ts](playwright.config.ts) | Konfiguracje narzędzi |
| [.env.example](.env.example) | Zmienne środowiskowe (wzorzec) |

### Katalog `docs/`

> **Zakaz (zawsze):** nigdy nie czytaj `docs/ai-sessions/` ani nie przeszukuj jej zawartości (wyłączaj z szukania grepem/globem). Pozostałych katalogów roboczych (`docs/analizy`, `notatki`, `prompts`, `specs`) nie ładuj z własnej inicjatywy — tylko gdy użytkownik wskaże plik lub wyraźnie pozwoli.



## Bezpieczeństwo

- Nie czytaj, nie wypisuj i nie kopiuj wartości z `.env*` ani z `workshop.db`. Dokumentuj nazwę, opis i format zmiennej, nie wartość ([.env.example](.env.example) to wzorzec).
- Nie commituj sekretów. `.env*` (poza `.env.example`) i `*.db` są w [.gitignore](.gitignore).
- Hasła przez `bcryptjs`, sesja w cookie ([lib/session-token.ts](lib/session-token.ts)). Nie osłabiaj tych mechanizmów bez zgody.
- Jeśli nie masz do czegoś dostępu jasno o tym powiedz użytkownikowi. Możesz zaproponować alternatywną ścieżkę, ale sam nie obchodź zabezpieczeń

## Commands

```bash
npm run setup              # idempotent setup: install, .env, prisma generate, db push, seed (only the steps that need it)
npm run setup -- --force   # rerun install / generate / db push (keeps data)
npm run setup -- --reseed  # wipe and reseed the DB (DELETES orders, carts, users)
npm run dev                # http://localhost:3000
npm run build && npm run start
npm run lint               # ESLint (next core-web-vitals + typescript)
npm run typecheck          # tsc --noEmit
npm run seed               # tsx prisma/seed.ts
```

`scripts/setup.mjs` stores step hashes in `node_modules/.setup-state.json` and skips any step whose inputs have not changed. Manual equivalent: `cp .env.example .env`, `npx prisma generate`, `npx prisma db push`, `npm run seed`. There are no migrations; schema changes go through `prisma db push`.

Seeded test account: `test@shopeasy.pl` / `Test1234!`. Smoke check: `/products` lists 12 products, and "Sneakersy UrbanRun Pro" is out of stock.

There is no test suite in the repository.

## Environment

`.env` (created from `.env.example`):
- `DATABASE_URL="file:./workshop.db"`: SQLite file in the repo root. `lib/db.ts` resolves relative `file:./` URLs against the cwd.
- `WORKSHOP_MODE="true"`: required by the seed. It also enables `/debug/emails` and `/api/workshop/browser-reset`.
- `SESSION_SECRET`: at least 32 characters. Without it, every session read throws or fails.
- `PAYMENT_MOCK_MODE`: `normal` | `always_fail` | `always_timeout`. `PAYMENT_TIMEOUT_MS` sets the timeout delay (0–5000).

The seed script refuses to run unless `WORKSHOP_MODE=true` and the DB path is `workshop.db` or `.workshop/integration.db`.

## Architecture

**Route groups:** `app/(auth)` holds login, registration and password reset. `app/(shop)` holds the catalog, cart, checkout (delivery → payment → success) and account pages. `proxy.ts` is the Next 16 replacement for `middleware.ts`. It redirects unauthenticated requests on `/account/*` and `/checkout/*` to `/login?next=...`.

**Sessions:** stateless, no session table. `lib/session-token.ts` signs a JSON payload `{user, expiresAt}` with HMAC-SHA256 into the `shopeasy_session` cookie (30-minute TTL). It uses only `node:crypto`, so `proxy.ts` can import it. `lib/session.ts` wraps it with `next/headers` cookies for server code. Auth endpoints are REST route handlers under `app/api/auth/*`, not server actions. Login enforces a lockout after 5 failed attempts (15 minutes) and requires email verification.

**Server actions vs. domain logic:** this split is deliberate.
- `lib/actions/*.ts` (`'use server'`) are the public entry points. Each one reads the user from the session, then delegates.
- `lib/cart.ts` and `lib/orders.ts` hold the domain logic and take an explicit `userId`/`user` argument. They must **not** have `'use server'`, because that would expose actions that accept an arbitrary user.
- Pure rules and constants live in `lib/constants/cart.ts` and `lib/constants/checkout.ts` (item limits, quantity clamping, delivery costs, free-delivery threshold). These are the natural targets for unit tests.

**Dual cart:** guests use a Zustand store persisted to `localStorage` (`store/cart.ts`, key `shopeasy-guest-cart`, `skipHydration: true`). Logged-in users use the `CartItem` table. `hooks/useCart.ts` unifies the two: it checks `/api/auth/session`, and after login it merges the guest cart into the DB through `mergeGuestCart` and then clears the local store. Logged-in reads go through `GET /api/cart`. Limit rules are enforced on both sides (client: `hooks/cart-limit.ts`, server: `lib/cart.ts`):
- BR-01: at most 5 distinct products per cart.
- At most `min(10, stock)` units per product.
- A product with stock 0 cannot be added.

**Checkout** (`lib/orders.ts#placeOrder`) runs these steps in order:
1. Validate the address with Zod.
2. Silently drop cart items with stock 0.
3. If any quantity exceeds `min(10, stock)`, clamp it in the cart and **fail** the order.
4. Compute totals.
5. Process the mock payment.
6. Create the address and the order, snapshotting product name and price into `OrderItem`.
7. Clear the cart and send a confirmation email.

**Money** is stored as integer grosze (PLN cents) everywhere. Format it with `lib/format.ts` (`formatPrice`, `formatDeliveryCost`), which is safe to use in client components.

**Mocks:** `lib/email.ts` keeps sent emails in a `global` in-memory array (it survives HMR but not a server restart), viewable at `/debug/emails`. Verification and reset links are read from there. `lib/payment.ts` is driven by `PAYMENT_MOCK_MODE`. `/workshop/reset` clears the session, the mock emails and the browser storage. It is localhost-only and requires a same-origin request.

**Requirement IDs** in comments (BR-xx, KOS-xx, KAT-xx, CHK-xx, REG-xx) refer to the workshop's business requirements. Keep them when editing the related code.

## Tooling

- **Browser testing must always go through the Playwright MCP server** (`mcp__playwright__*`, configured in `.mcp.json`). Do not use Claude in Chrome (it is denied in project settings), the built-in browser, or ad-hoc Playwright scripts instead. If the Playwright MCP tools are unavailable or fail, stop and ask the user how to proceed. Do not fall back to another browser tool or skip the check.
- **HARD RULE: never read, open, search, list or load anything in `docs/ai-sessions/`.** It holds exported AI session transcripts (SpecStory) with sensitive data. This covers every tool (Read, Grep, Glob, Bash, PowerShell, subagents) and indirect access such as `git diff`, `git show` or `cat` on those files. Exclude the directory from repo-wide searches. If a task seems to need its contents, stop and ask the user.
- `notatki.md` contains personal workshop notes.
