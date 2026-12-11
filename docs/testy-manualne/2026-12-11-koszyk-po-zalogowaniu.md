# Sesja testów manualnych: koszyk po zalogowaniu

> Written for: zespół testujący ShopEasy (dziennik sesji, aktualizowany po każdej turze).

## Rola i cel

| Pole | Wartość |
|------|---------|
| Rola testująca | Tester manualny + asystent AI (Claude Code) |
| Rola użytkownika w aplikacji | Gość, a następnie zalogowany użytkownik (konto testowe) |
| Cel | Odtworzyć zgłoszenie klienta „Po zalogowaniu ilość w koszyku się nie zgadza” i ustalić, na którym etapie scalania koszyka gościa z koszykiem konta ilość się rozjeżdża. |
| Środowisko | Lokalnie, http://localhost:3000, Windows 11, Playwright MCP |
| Data | 2026-12-11 |

## Dane testowe

| Dane | Wartość | Źródło |
|------|---------|--------|
| Konto testowe | test@shopeasy.pl (hasło: zgodnie z CLAUDE.md, nie zapisywać) | CLAUDE.md, sekcja „Komendy” |
| Produkt A | T-shirt bawełniany BasicTee (`product-tshirt-basictee`), 49,99 zł | strona `/products` |
| Produkt B | Świeca sojowa ZenLight Lawendowa (`product-swieca-zenlight-lawendowa`), 39,99 zł | strona `/products` |
| Produkt C | Donica ceramiczna TerraForm L, 59,99 zł | strona `/products` (w koszyku konta, nie dodawany w sesji) |

## Plan

1. Gość: dodać produkt A dwa razy, odczytać ilość.
2. Gość: dodać produkt B dwa razy, odczytać stan `localStorage`.
3. Zalogować się i odczytać koszyk po scaleniu (UI, `GET /api/cart`).
4. Porównać ilości: koszyk gościa, wynik scalania, UI.
5. Ewentualnie: powtórzyć z produktem już obecnym w koszyku konta (A z ilością 1 na koncie, gość A ×2).

## Wykonane kroki

| # | Autor | Krok | Zdarzenia trackera (seq) | Wynik | Status |
|---|-------|------|--------------------------|-------|--------|
| 1 | claude | Gość: dodanie produktu A dwa razy | 3–4 | `localStorage` `shopeasy-guest-cart`: BasicTee, quantity 2 | OK |
| 2 | claude | Gość: dodanie produktu B dwa razy | 5–8 (ok.) | `localStorage`: BasicTee 2, Świeca 2; `/cart` (gość): „Koszyk (4 szt.)”, 179,96 zł | OK |
| 3 | claude | Logowanie na test@shopeasy.pl (formularz był wstępnie wypełniony) | 9–10 (`POST /api/auth/login`: 200) | Przekierowanie na `/` | OK |
| 4 | claude | Przejście do `/cart` po zalogowaniu (link w nawigacji, bez przeładowania) | 47–52 | `localStorage` `shopeasy-guest-cart`: pusty (scalenie wykonane). UI: „Koszyk (6 szt.)”, 299,94 zł | Błąd do wyjaśnienia (patrz O-1) |

## Stan po turze

- Koszyk gościa przed logowaniem: BasicTee ×2, Świeca ×2 (4 szt., 179,96 zł).
- Koszyk konta po logowaniu (UI): Donica TerraForm L ×2, Świeca ×2, BasicTee ×2 (6 szt., 299,94 zł).
- Stan bazy: koszyk konta testowego został zmieniony przez scalenie (dodane BasicTee ×2 i Świeca ×2). Donica ×2 była w koszyku konta wcześniej (wniosek z listy pozycji, patrz O-1).

## Obserwacje i problemy

### O-1: Scalenie koszyka używa maksimum, nie sumy (ważność: wysoka, status: do potwierdzenia)

- Fakt: `lib/constants/cart.ts:28-31`, `getMergedQuantity` zwraca `min(max(existing, incoming), limit)`. Ilości z koszyka gościa i konta nie są sumowane.
- Fakt: `lib/cart.ts:84-107`, `mergeCart` tworzy lub aktualizuje pozycje wyłącznie z listy gościa. Donica ×2 nie pochodzi z koszyka gościa, więc była w koszyku konta przed logowaniem (wniosek z listy pozycji, bez odczytu bazy).
- Fakt: w trackerze po zalogowaniu było ok. 10 wywołań `POST /` (Server Actions), a po pierwszym scaleniu `localStorage` był pusty, więc kolejne wywołania nie powinny dublować ilości.
- Założenie: zgłoszenie „ilość się nie zgadza” dotyczy sytuacji, w której klient oczekiwał sumy (np. konto miało A ×1, gość dodał A ×2, a po logowaniu jest A ×2, a nie ×3). Nie potwierdzone, bo nie mamy zgłoszenia z konkretnymi liczbami.
- Do zrobienia: ustalić z klientem lub w specyfikacji, czy scalanie ma sumować, czy brać maksimum. Potem odtworzyć scenariusz z produktem obecnym na koncie.

## Nie sprawdzono

- Stan koszyka konta przed logowaniem (nie odczytano go przed scaleniem, więc Donica ×2 to wniosek, nie obserwacja).
- Scenariusz z tym samym produktem po obu stronach (A na koncie ×1 + gość A ×2).
- Checkout i zgodność ilości z kasą.
- Zapisy o `POST /` (które Server Action odpowiada za które wywołanie).

## Stan sesji

- Przeglądarka: otwarta, zalogowany użytkownik test@shopeasy.pl, strona `/cart`.
- Tracker: wersja 2, wstrzyknięty ponownie po każdym przeładowaniu (`/cart`, `/login`). Zdarzenia w `sessionStorage`, klucz `shopeasy-test-tracker`.
- Serwer dev: odpowiada na http://localhost:3000 (uruchomiony poza sesją).
- Zmiany w repozytorium: brak zmian w kodzie. Utworzony tylko ten dziennik.
- Zmiany w danych: koszyk konta testowego (patrz „Stan po turze”). Nie czyściłem go.

## Dziennik zmian

| Data | Tura | Zmiana |
|------|------|--------|
| 2026-12-11 | 1 | Utworzenie dziennika sesji |
| 2026-12-11 | 2 | Kroki 1–4: gość A ×2, gość B ×2, logowanie, koszyk po scaleniu. Obserwacja O-1 |
