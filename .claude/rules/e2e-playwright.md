---
paths:
  - "e2e/**/*.ts"
  - "playwright.config.ts"
---

# Testy E2E (Playwright Test)

Zasady obowiązują przy pracy z plikami w `e2e/` i w `playwright.config.ts`. Ogólne zasady projektu są w `CLAUDE.md`.

## Struktura

```
e2e/
├── fixtures.ts               ← testUser (dane) + page objecty jako fixture
├── cart-login-merge.spec.ts  ← testy scalania koszyka
└── pages/
    ├── login-page.ts
    ├── shop-header.ts
    ├── product-page.ts
    ├── cart-page.ts
    └── guest-cart.ts         ← odczyt localStorage (koszyk gościa)
```

## Uruchamianie

- `npm run test:e2e`. Jeśli nic nie odpowiada na `localhost:3000`, Playwright uruchamia `npm run dev`.
- Raport: `npx playwright show-report`. Ślad przy błędzie: `npx playwright show-trace <plik>`.

## Dane testowe

- Każdy test dostaje własnego użytkownika `e2e-*` z fixture `testUser` i usuwa go po sobie, także gdy test padnie.
- Fixture działa tylko przy `WORKSHOP_MODE=true` i wskazaniu na bazę warsztatową. W przeciwnym razie rzuca błąd.
- Kasowane są wyłącznie konta z prefiksem `e2e-`. Najpierw zamówienia, bo nie mają kaskady.
- Konto `test@shopeasy.pl` nie jest używane przez testy.
- Nie czytaj `.env` i nie wypisuj `DATABASE_URL`. Playwright ładuje `.env` w configu tak jak Next.
- Testy idą po kolei (`workers: 1`), bo baza to SQLite.

## Page objecty i fixtures

- Page objecty są w `e2e/pages/` i podawane testom jako fixture (`loginPage`, `productPage`, `cartPage`, `shopHeader`). Testy ich nie tworzą.
- Nową stronę dodaj jako klasę w `e2e/pages/`, a potem zarejestruj w `e2e/fixtures.ts`.
- Locatory: `getByRole` i `getByLabel`. CSS i `xpath` tylko wtedy, gdy nie ma innego sposobu (np. wiersz koszyka w `cart-page.ts`).
- Kroki scenariusza grupuj w `test.step`.

## Asercje

- Używaj asercji web-first (`expect(locator).toBeVisible()` itd.), które same czekają.
- `expect.poll` tylko dla stanu, którego nie widać w UI: `/api/cart` i `localStorage`.
- Bez `waitForTimeout`. Nie mockuj API koszyka, bo test sprawdza prawdziwe scalanie w bazie. Błędy płatności steruj przez `PAYMENT_MOCK_MODE`.

## Scalanie koszyka (wiedza, której brakuje w kodzie testów)

- Scalanie koszyka gościa działa w `hooks/useCart.ts`, który jest zamontowany na stronie koszyka. Po zalogowaniu aplikacja przekierowuje na `/`, gdzie scalenia nie ma. Test po zalogowaniu musi wejść na `/cart`.
- Reguła scalania to `max(konto, gość)`, nie suma (`lib/constants/cart.ts`, `getMergedQuantity`). Test O-1 opisuje to zachowanie. Ma padać, gdy biznes zmieni regułę. Szczegóły: `docs/testy-manualne/2026-12-11-koszyk-po-zalogowaniu.md`.
