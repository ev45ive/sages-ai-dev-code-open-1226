# Sesja testów manualnych: ulubione (kryteria FR-01…FR-07, tryb auto)

> Written for: zespół testujący ShopEasy (dziennik sesji, aktualizowany po każdej turze).

## Rola i cel

| Pole | Wartość |
|------|---------|
| Rola testująca | Tester manualny + asystent AI (Claude Code), tryb auto |
| Rola użytkownika w aplikacji | Gość oraz zalogowany użytkownik (konto testowe) |
| Cel | Weryfikacja minimalnych kryteriów akceptacji ulubionych: FR-01…FR-07 z [02-zachowanie-docelowe.md](../specyfikacje/ulubione-katalog-v1/02-zachowanie-docelowe.md) |
| Środowisko | lokalnie, http://localhost:3000, Windows 11, Playwright MCP |
| Data | 2026-12-11 |

## Dane testowe

| Dane | Wartość | Źródło |
|------|---------|--------|
| Konto testowe | test@shopeasy.pl (hasło: zgodnie z CLAUDE.md, nie zapisywane) | CLAUDE.md |
| Produkty | T-shirt bawełniany BasicTee (49,99 zł), Świeca sojowa ZenLight Lawendowa (39,99 zł), Sneakersy UrbanRun Pro (279,99 zł, stan 0), Powerbank UltraCharge 20000 (149,99 zł) | `/products` (snapshot) |

Założenie: formularz logowania był już wypełniony danymi konta testowego. Nie sprawdzałem, skąd się wzięły.

## Plan

1. K-1 (FR-02, FR-03): gość dodaje BasicTee do ulubionych, serce się wypełnia.
2. K-2 (FR-04): gość ponownie klika BasicTee, produkt zostaje usunięty.
3. K-3 (FR-07): gość dodaje Sneakersy (stan 0) do ulubionych.
4. K-4 (FR-02): gość dodaje Świecę (dane do sprawdzenia scalenia w K-7).
5. K-5: stan koszyka gościa przed logowaniem (punkt odniesienia dla FR-06).
6. K-6: logowanie konta testowego.
7. K-7 (FR-05): stan ulubionych konta po zalogowaniu.
8. K-8 (FR-01, FR-06): zalogowany dodaje Powerbank, koszyk ma się nie zmienić.

## Wykonane kroki

| # | Autor | Krok | Zdarzenia trackera (seq) | Wynik | Status |
|---|-------|------|--------------------------|-------|--------|
| K-1 | claude | Gość klika „Dodaj do ulubionych” na BasicTee | 29 (click, ikona serca) | Przycisk: „Usuń z ulubionych”, `aria-pressed=true`; screenshot: wypełnione czerwone serce | PASS (FR-02, FR-03) |
| K-2 | claude | Gość ponownie klika BasicTee | brak wpisu (tracker nie był wstrzyknięty po zmianie strony na tym etapie; źródło: snapshot r4) | Przycisk wraca do „Dodaj do ulubionych”, `aria-pressed=false` | PASS (FR-04) |
| K-3 | claude | Gość klika serce na Sneakersy (stan 0, badge „Niedostępny”) | brak wpisu (źródło: snapshot r5) | `aria-pressed=true`; badge „Niedostępny” zostaje | PASS (FR-07) |
| K-4 | claude | Gość klika serce na Świecy | brak wpisu (źródło: snapshot r6) | `aria-pressed=true` | PASS (FR-02) |
| K-5 | claude | Gość otwiera `/cart` | brak wpisu | „Twój koszyk jest pusty” | OK (punkt odniesienia) |
| K-6 | claude | Logowanie konta testowego (`/login`) | 34 (click), 35 (POST `/api/auth/login`, 200), 38 (navigation `/`) | Przekierowanie na `/`, w nagłówku nazwa konta | PASS |
| K-7 | claude | Stan ulubionych konta na `/products` (odczyt, bez zmian) | odczyt DOM (bez zdarzeń) | BasicTee: pressed; Świeca: pressed; Sneakersy: pressed; pozostałe: nie | ZAPYTANIE (FR-05, patrz O-1) |
| K-8 | claude | Konto klika serce na Powerbank, odczyt koszyka przed i po | odczyt DOM i `GET /api/cart` (bez zmian w koszyku) | Powerbank: pressed; koszyk przed i po: BasicTee ×2 (1 pozycja) | PASS (FR-01, FR-06) |

Uwaga: tracker został wstrzyknięty ponownie po przeładowaniu (seq 1 do 33 z pierwszej części sesji; po logowaniu zdarzenia 34–94). Kliknięcia K-2 do K-4 i K-8 nie mają wpisów, bo po zmianie strony tracker nie był wstrzykiwany przed nimi. Wynik sprawdzony odczytem DOM.

## Stan po turze

- Gość (przed logowaniem): ulubione: Świeca, Sneakersy; koszyk pusty (GET /cart, strona).
- Konto (po zalogowaniu, odczyt `/products`): ulubione: BasicTee, Świeca, Sneakersy, Powerbank; koszyk: BasicTee ×2 (`GET /api/cart`, 200).

## Obserwacje i problemy

### O-1: Ulubione konta po zalogowaniu nie są jednoznaczne (ważność: wysoka dla FR-05, status: do potwierdzenia)

- Fakt: gość odznaczył BasicTee (K-2) przed logowaniem, a po zalogowaniu BasicTee jest ulubiony na koncie (K-7).
- Fakt: gość miał Świecę i Sneakersy; po zalogowaniu są ulubione na koncie (K-7).
- Założenie: BasicTee był już ulubiony na koncie przed sesją (stan z poprzednich testów). Nie sprawdziłem stanu konta przed logowaniem, więc nie mogę tego potwierdzić.
- Do zrobienia: sprawdzić stan ulubionych konta przed logowaniem (tę samą sesją), a potem ponownie po scaleniu.

### O-2: Dokumentacja AS-IS nie zgadza się z UI (ważność: średnia, status: do potwierdzenia)

- Fakt: sekcja 01 specyfikacji zakłada, że w kodzie nie ma ulubionych (grep w `app/`, `components/`, `lib/`, `hooks/`, `store/`, `prisma/`, `types/`). Na `/products` każda karta ma przycisk „Dodaj do ulubionych” (snapshot r2).
- Do zrobienia: zaktualizować sekcję 01 specyfikacji (stan obecny) po potwierdzeniu.

### O-3: Wiele wywołań `/api/auth/session` przy ładowaniu `/products` (ważność: niska, status: do potwierdzenia)

- Fakt: w zdarzeniach trackera seq 3–26 jest 24 wywołania `GET /api/auth/session` (200) podczas jednego załadowania `/products`.
- Do zrobienia: sprawdzić, czy to zamierzone (np. wiele komponentów wywołuje sesję).

### O-4: Serie wywołań `POST /` po zalogowaniu (ważność: niska, status: do potwierdzenia)

- Fakt: po zalogowaniu (seq 72–94) jest kilkanaście wywołań `POST /` (200) i `GET /api/cart` (200). Nie ustaliłem ich celu bez czytania kodu.
- Do zrobienia: ustalić, które akcje je wywołują (np. scalanie koszyka lub ulubionych).

## Nie sprawdzono

- FR-02 (trwałość lokalna): nie przeładowano strony jako gość przed logowaniem, więc nie potwierdzono, że ulubione gościa przetrwały przeładowanie.
- FR-05 (scalenie): brak punktu odniesienia dla stanu konta (O-1). Nie da się rozstrzygnąć bez czystego konta testowego.
- FR-02 (błąd zapisu w przeglądarce): nie testowano (brak przypadku w sekcji 02).

## Wynik kryteriów

| Kryterium | Wynik | Dowód |
|-----------|-------|-------|
| FR-01 zalogowany dodaje z karty | PASS | K-8: pressed; koszyk bez zmian |
| FR-02 gość dodaje lokalnie | CZĘŚCIOWO | K-1, K-4: pressed; brak testu po przeładowaniu |
| FR-03 ikona serca się wypełnia | PASS | K-1: screenshot `docs/testy-manualne/2026-12-11-ulubione-auto-fr03.png` |
| FR-04 ponowne kliknięcie usuwa | PASS | K-2: `aria-pressed=false` |
| FR-05 scalenie po zalogowaniu | NIEROZSTRZYGNIĘTE | K-7, O-1 |
| FR-06 niezależne od koszyka | PASS (1 przypadek) | K-8: koszyk przed i po bez zmian |
| FR-07 stan 0 można dodać | PASS | K-3: pressed; badge zostaje |

## Stan sesji

- Przeglądarka: karta `http://localhost:3000/products`, zalogowany konto testowe.
- Serwer dev: uruchomiony w tle (zadanie `bso2zxm35`), odpowiada na porcie 3000 (HTTP 200).
- Zmiany w repozytorium: brak zmian w kodzie aplikacji. Dodany dziennik i screenshot w `docs/testy-manualne/`.

## Dziennik zmian

| Data | Tura | Zmiana |
|------|------|--------|
| 2026-12-11 | 1 | Utworzenie dziennika, tryb auto, kroki K-1…K-8 |
