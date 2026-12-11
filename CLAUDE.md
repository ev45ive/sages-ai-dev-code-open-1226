## Rola i kontekst

Asystent analityka systemowego lub developera fullstack w wielobranżowym sklepie online **ShopEasy** (w kodzie: `shopeasy-devs`). Demo sklepu używane na warsztatach.

## Zasady pracy

- Oddzielaj w odpowiedziach **fakty ze źródłem** (plik/komenda/link) od **założeń niepotwierdzonych**. Założenia oznaczaj „Założenie:”.
- Brak danych - wypisz to czego nie wiesz, albo pytanie (narzędzie `ask_user` w Copilot, `AskUserQuestion` w Claude), nie zgadywanie.
- Zmiany punktowe, bez refaktoryzacji „przy okazji” - wypisz jako osobne sugestie w czacie
- Komendy modyfikujące środowisko (install, seed, reset bazy, push do gita) tylko za zgodą użytkownika.
- Wyjątek dla commitów: w pętli `tdd-lite` (agent `implementer`) commity WIP `wip(red|green|test): <AC-ID> ...` są dozwolone bez pytania, wyłącznie na gałęzi `feature/*`. Nigdy na `main`, nigdy push, bez `--amend` i `--no-verify`. Egzekwuje to `scripts/hooks/implementer-guard.mjs`.
- Wyjątek dla worktree: `npm run -s wt -- new` może bez pytania wykonać `prisma db push` i seed, wyłącznie w bazie tworzonego worktree. Baza w katalogu głównym nadal wymaga zgody.
- Jeśli masz problem techniczny z wykonaniem zadania i nie uda Ci się go od razu rozwiązać - zatrzymaj się i zapytaj użytkownika - nie twórz obejść, nie próbuj używać innych narzędzi nieprzeznaczonych do tego zadania bez zgody użytkownika

## Skille projektowe — pierwszy wybór

Przy analizie, debugowaniu, testach lub specyfikacji najpierw zaproponuj skill z `.claude/skills/`, dopiero potem ogólne skille lub samo czytanie kodu.

| Sytuacja | Skill |
|----------|-------|
| Zgłoszenie błędu, odtworzenie przebiegu, test w przeglądarce | `testy-manualne` |
| Dokumentacja obszaru AS-IS (wymagania, przepływy, API, model danych) | `analiza-aplikacji` |
| Specyfikacja, PRD, user stories, kryteria akceptacji | `specyfikacja` |
| Cała funkcja od specyfikacji do akceptacji, wznowienie lub stan takiej pracy | `ac-workflow` |
| Implementacja AC małymi krokami (RED → GREEN, commity WIP) | `tdd-lite` przez agenta `implementer` |
| Niezależna weryfikacja AC w przeglądarce bez czytania kodu | agent `verifier` |

`analiza-aplikacji` jest statyczna i nie potwierdza zachowania w runtime. Do reprodukcji błędów używaj `testy-manualne`.

## Styl

- Odpowiedzi po polsku: krótko, konkretnie, zwięźle.
- Preferuj sekcje, krótkie akapity, listy, tabelki i drzewka katalogów zamiast długiej prozy.
- Komentarze w kodzie, identyfikatory, logi, komunikaty commitów: **po angielsku** (dotyczy nowego kodu; istniejących polskich komentarzy nie tłumacz). Komentuj tylko to, co wymaga wyjaśnienia.
- Teksty widoczne dla użytkownika w UI (także błędy): **po polsku**.
- Dokumentacja (`docs/`, README) i rozmowa: po polsku.
- Gdy koncept (flow, struktura, sekwencja, stany) da się lepiej pokazać wizualnie, używaj diagramów **Mermaid** (blok ` ```mermaid `). Jeśli Mermaid nie pasuje, użyj ASCII. Diagram dodawaj obok opisu tekstowego, nie zamiast niego.

## Stack technologiczny

Źródło: [package.json](package.json), [tsconfig.json](tsconfig.json), [prisma/schema.prisma](prisma/schema.prisma). Wymaga Node.js 20+ (projekt przygotowany na Node 24 / npm 11).

| Obszar | Technologia | Wersja (major) |
|--------|-------------|----------------|
| Framework | Next.js (App Router) | 16 |
| UI | React (+ React Compiler) | 19 |
| Język | TypeScript (`strict: true`) | 5 |
| Style | Tailwind CSS, shadcn (styl `base-nova`), `@base-ui/react` | 4 / 4 / 1 |
| Formularze/walidacja | react-hook-form, zod | 7 / 4 |
| Stan klienta | zustand | 5 |
| ORM / baza | Prisma + SQLite (adapter `better-sqlite3`) | 7 |
| Testy jednostkowe | Vitest (`vitest.config.mts`, pliki `*.test.ts`) | 4 |
| Testy integracyjne (z bazą) | **planowane, brak w repo** | — |
| E2E | Playwright Test (`@playwright/test`), katalog `e2e/`, tylko Chromium | 1 |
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
| [scripts/](scripts) | `setup.mjs` (idempotentny setup, patrz „Komendy”), `hooks/` (hooki agentów i Prettier), `workflow/` (maszyna stanów `ac-workflow`), `worktree/` (worktree per funkcja, `npm run dev`) |
| [docs/](docs) | Dokumentacja (patrz niżej) |

### Konwencje nazewnicze (wg stanu repo)

- Komponenty: `PascalCase.tsx` (np. `ProductCard.tsx`); prymitywy `ui/`: `lowercase.tsx` (np. `button.tsx`).
- Hooki: `useXxx.ts`. Route handlery: `app/api/<zasób>/route.ts`. Strony: `page.tsx`, layouty: `layout.tsx`.
- Server Actions: `lib/actions/<domena>.ts` z `'use server'`.
- Walidacje zod: `lib/validations/<domena>.ts`.

### Pliki wejściowe i konfiguracyjne

| Plik | Rola |
|------|------|
| [app/layout.tsx](app/layout.tsx) | Root layout |
| [proxy.ts](proxy.ts) | Ochrona tras `/account`, `/checkout` |
| [lib/db.ts](lib/db.ts) | Klient Prisma (singleton) |
| [lib/session.ts](lib/session.ts), [lib/session-token.ts](lib/session-token.ts) | Sesja użytkownika |
| [prisma/schema.prisma](prisma/schema.prisma) | Model danych |
| [prisma.config.ts](prisma.config.ts) | Konfiguracja Prisma CLI |
| [next.config.ts](next.config.ts), [eslint.config.mjs](eslint.config.mjs), [vitest.config.mts](vitest.config.mts), [playwright.config.ts](playwright.config.ts) | Konfiguracje narzędzi |
| [.env.example](.env.example) | Zmienne środowiskowe (wzorzec) |

### Katalog `docs/`

Zakaz dotyczący `docs/ai-sessions/`: patrz „Narzędzia”. Pozostałych podkatalogów `docs/` nie ładuj z własnej inicjatywy — tylko gdy użytkownik wskaże plik lub wyraźnie pozwoli.

## Bezpieczeństwo

- Nie czytaj, nie wypisuj i nie kopiuj wartości z `.env*` ani z `workshop.db`. Dokumentuj nazwę, opis i format zmiennej, nie wartość.
- Nie commituj sekretów. `.env*` (poza `.env.example`) i `*.db` są w [.gitignore](.gitignore).
- Hasła przez `bcryptjs`, sesja w podpisanym cookie (patrz „Architektura”). Nie osłabiaj tych mechanizmów bez zgody.
- Jeśli nie masz do czegoś dostępu jasno o tym powiedz użytkownikowi. Możesz zaproponować alternatywną ścieżkę, ale sam nie obchodź zabezpieczeń

## Komendy

```bash
npm run setup              # idempotentny setup: install, .env, prisma generate, db push, seed (tylko potrzebne kroki)
npm run setup -- --force   # ponów install / generate / db push (dane zostają)
npm run setup -- --reseed  # wyczyść i zasiej bazę (USUWA zamówienia, koszyki, użytkowników)
npm run dev                # http://localhost:3000
npm run build && npm run start
npm run lint               # ESLint (next core-web-vitals + typescript)
npm run typecheck          # tsc --noEmit
npm run test:unit          # testy jednostkowe (Vitest, *.test.ts), zasady w .claude/rules/unit-vitest.md
npm run test:unit:watch    # Vitest w trybie watch
npm run test:e2e           # testy E2E (Playwright), zasady w .claude/rules/e2e-playwright.md
npm run seed               # tsx prisma/seed.ts
npm run -s workflow -- status  # stan ac-workflow (fazy, AC), pełny opis w .claude/skills/ac-workflow/SKILL.md
npm run -s wt -- list      # worktree per funkcja: new <slug> | list | deps <slug> | rm <slug>, zasady w sekcji „Worktree”
npm run format             # Prettier --write dla *.ts, *.tsx, *.html, *.css (ZMIENIA pliki: tylko za zgodą użytkownika)
npm run format:check       # Prettier --check dla tych samych plików (tylko odczyt, bezpieczne)
```

Konfiguracja Prettier: [.prettierrc.json](.prettierrc.json) (bez średników, pojedyncze cudzysłowy w JS, `printWidth` 100), ignorowane ścieżki: [.prettierignore](.prettierignore). Obecny kod nie jest jeszcze w pełni zgodny z Prettier (`format:check` zgłasza pliki), więc nie formatuj całości bez zgody. Nowy kod pisz zgodnie z konfiguracją.

`scripts/setup.mjs` zapisuje hashe kroków w `node_modules/.setup-state.json` i pomija kroki, których wejścia się nie zmieniły. Odpowiednik ręczny: `cp .env.example .env`, `npx prisma generate`, `npx prisma db push`, `npm run seed`. Brak migracji; zmiany schematu idą przez `prisma db push`.

Konto testowe z seeda: `test@shopeasy.pl` / `Test1234!`. Smoke check: `/products` pokazuje 12 produktów, „Sneakersy UrbanRun Pro” jest niedostępny.

Testy E2E: zasady, struktura i uruchamianie w `.claude/rules/e2e-playwright.md` (ładowane tylko przy plikach E2E). Testy jednostkowe (Vitest): `.claude/rules/unit-vitest.md` (ładowane przy `*.test.ts`). Testów integracyjnych z bazą nadal brak.

## Środowisko

`.env` (tworzony z `.env.example`):
- `DATABASE_URL="file:./workshop.db"`: plik SQLite w katalogu głównym. `lib/db.ts` rozwiązuje względne URL-e `file:./` względem cwd.
- `WORKSHOP_MODE="true"`: włącza `/debug/emails` i `/api/workshop/browser-reset`; wymagany przez seed.
- `SESSION_SECRET`: min. 32 znaki. Bez niego każdy odczyt sesji rzuca błąd lub się nie udaje.
- `PAYMENT_MOCK_MODE`: `normal` | `always_fail` | `always_timeout`. `PAYMENT_TIMEOUT_MS` ustawia opóźnienie timeoutu (0–5000).

Seed odmawia uruchomienia, jeśli `WORKSHOP_MODE` ≠ `true` lub ścieżka bazy to nie `workshop.db` / `.workshop/integration.db`.

## Worktree

Jeden worktree na funkcję: `.claude/worktrees/<slug>`, gałąź `feature/<slug>`, własny port (od 3101), `.env` i baza. `node_modules` jest wspólne z katalogiem głównym. Port i adres zapisuje `.worktree.json`.

- Sesję Claude uruchamiaj w katalogu worktree (nowe okno VS Code). Hooki agentów nie działają z sesji w katalogu głównym, także po `EnterWorktree`.
- **Nigdy nie używaj `git worktree remove` ani usuwania worktree z VS Code.** Na Windows idą za junctions z `.next` i kasują główne `node_modules`. Usuwaj przez `npm run -s wt -- rm <slug>`.
- Nie linkuj `node_modules` i nie włączaj `worktree.symlinkDirectories`.
- Przed zmianą `package-lock.json` lub `prisma/schema.prisma` w worktree: `npm run -s wt -- deps <slug>`. Inaczej `prisma generate` nadpisze klienta w katalogu głównym.
- Ciasteczka na `localhost` są wspólne dla wszystkich portów, więc ręcznie testuj każdy worktree w osobnym profilu przeglądarki.
- Serwer uruchamiaj przez `npm run dev`, nie `npx next dev`. Na Windows start raz z `c:\`, raz z `C:\` na tym samym `.next` mnoży procesy CSS Turbopacka aż do wyczerpania pamięci. `dev.mjs` wymusza `C:\`. Po takim zdarzeniu usuń `.next`.

## Architektura

**Grupy tras:** `app/(auth)` — logowanie, rejestracja, reset hasła. `app/(shop)` — katalog, koszyk, checkout (dostawa → płatność → sukces) i konto. `proxy.ts` to następca `middleware.ts` w Next 16: przekierowuje niezalogowanych z `/account/*` i `/checkout/*` na `/login?next=...`.

**Sesje:** bezstanowe, bez tabeli sesji. `lib/session-token.ts` podpisuje payload JSON `{user, expiresAt}` HMAC-SHA256 do cookie `shopeasy_session` (TTL 30 min). Używa tylko `node:crypto`, więc `proxy.ts` może go importować. `lib/session.ts` opakowuje go cookies z `next/headers` dla kodu serwerowego. Endpointy auth to route handlery REST w `app/api/auth/*`, nie server actions. Logowanie blokuje konto po 5 nieudanych próbach (na 15 min) i wymaga zweryfikowanego emaila.

**Server actions vs logika domenowa:** podział celowy.
- `lib/actions/*.ts` (`'use server'`) to publiczne punkty wejścia. Każdy odczytuje użytkownika z sesji i deleguje dalej.
- `lib/cart.ts` i `lib/orders.ts` zawierają logikę domenową i przyjmują jawny argument `userId`/`user`. **Nie** mogą mieć `'use server'`, bo wystawiłoby to akcje przyjmujące dowolnego użytkownika.
- Czyste reguły i stałe są w `lib/constants/cart.ts` i `lib/constants/checkout.ts` (limity pozycji, przycinanie ilości, koszty dostawy, próg darmowej dostawy). To naturalny cel testów jednostkowych.

**Podwójny koszyk:** gość używa store'a Zustand zapisywanego w `localStorage` (`store/cart.ts`, klucz `shopeasy-guest-cart`, `skipHydration: true`). Zalogowany — tabeli `CartItem`. `hooks/useCart.ts` łączy oba: sprawdza `/api/auth/session`, po zalogowaniu scala koszyk gościa z bazą przez `mergeGuestCart` i czyści lokalny store. Odczyty dla zalogowanego idą przez `GET /api/cart`. Limity egzekwowane po obu stronach (klient: `hooks/cart-limit.ts`, serwer: `lib/cart.ts`):
- BR-01: max 5 różnych produktów w koszyku.
- Max `min(10, stock)` sztuk na produkt.
- Produktu ze stanem 0 nie można dodać.

**Checkout** (`lib/orders.ts#placeOrder`) wykonuje kroki po kolei:
1. Walidacja adresu (Zod).
2. Ciche usunięcie z koszyka pozycji ze stanem 0.
3. Jeśli ilość przekracza `min(10, stock)` — przycięcie w koszyku i **odrzucenie** zamówienia.
4. Wyliczenie sum.
5. Mockowa płatność.
6. Utworzenie adresu i zamówienia, ze snapshotem nazwy i ceny produktu w `OrderItem`.
7. Wyczyszczenie koszyka i wysłanie emaila z potwierdzeniem.

**Pieniądze** wszędzie jako liczby całkowite w groszach. Formatowanie przez `lib/format.ts` (`formatPrice`, `formatDeliveryCost`), bezpieczne w komponentach klienckich.

**Mocki:** `lib/email.ts` trzyma wysłane emaile w tablicy w `global` (przeżywa HMR, nie przeżywa restartu serwera), podgląd w `/debug/emails`. Stamtąd odczytuje się linki weryfikacyjne i resetu hasła. `lib/payment.ts` sterowany przez `PAYMENT_MOCK_MODE`. `/workshop/reset` czyści sesję, mockowe emaile i storage przeglądarki; działa tylko z localhost i wymaga żądania same-origin.

**Identyfikatory wymagań** w komentarzach (BR-xx, KOS-xx, KAT-xx, CHK-xx, REG-xx) odnoszą się do wymagań biznesowych warsztatu. Zachowuj je przy edycji powiązanego kodu.

## Narzędzia

- **Testy eksploracyjne i odtwarzanie błędów w przeglądarce zawsze przez serwer Playwright MCP** (`mcp__playwright__*`, skonfigurowany w `.mcp.json`). Nie używaj Claude in Chrome (zablokowany w ustawieniach projektu), wbudowanej przeglądarki ani doraźnych skryptów Playwright. Stały zestaw testów E2E w `e2e/` jest dozwolony (zasady: `.claude/rules/e2e-playwright.md`). Jeśli narzędzia Playwright MCP są niedostępne lub zawodzą — zatrzymaj się i zapytaj użytkownika. Nie przechodź na inne narzędzie i nie pomijaj sprawdzenia.
- **TWARDA REGUŁA: nigdy nie czytaj, nie otwieraj, nie przeszukuj, nie listuj i nie ładuj niczego z `docs/ai-sessions/`.** Są tam wyeksportowane transkrypcje sesji AI (SpecStory) z danymi wrażliwymi. Dotyczy to każdego narzędzia (Read, Grep, Glob, Bash, PowerShell, subagenci) i dostępu pośredniego, np. `git diff`, `git show`, `cat` na tych plikach. Wyłączaj katalog z przeszukiwania całego repo. Jeśli zadanie wydaje się wymagać jego zawartości — zatrzymaj się i zapytaj użytkownika.
- `notatki.md` zawiera prywatne notatki z warsztatu.
