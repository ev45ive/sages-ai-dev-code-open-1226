# Sesja testów manualnych: ulubione-lista-i1-verifier

> Written for: zespół testujący ShopEasy (dziennik sesji, aktualizowany po każdej turze).

Tryb: auto

## Rola i cel

| Pole | Wartość |
|------|---------|
| Rola testująca | Verifier (niezależny tester, Claude Code), tryb auto |
| Rola użytkownika w aplikacji | Gość, potem zalogowany użytkownik (konto testowe) |
| Cel | Weryfikacja AC FR-08.AC-1, AC-3, AC-4, FR-09.AC-1, FR-10.AC-1, AC-3, FR-11.AC-1, FR-12.AC-1, FR-13.AC-1 (commit bdbc22fdec5c086d102b734e35b5dc7ff4adb229) |
| Środowisko | lokalnie, http://localhost:3000, Windows 11, Playwright MCP |
| Data | 2026-12-11 |

## Dane testowe

| Dane | Wartość | Źródło |
|------|---------|--------|
| Konto testowe | test@shopeasy.pl (hasło: zgodnie z CLAUDE.md, nie zapisywać) | CLAUDE.md |
| AC | docs/specyfikacje/ulubione-lista-ac-v1/02-kryteria-akceptacji.md | wejście |

## Stan wyjściowy (przed testami)

Fakty (K-1, seq 4-10, snapshot po zalogowaniu, GET /api/cart):

- Ulubione konta (kolejność na liście od góry): 1. Świeca sojowa ZenLight Lawendowa (39,99 zł), 2. Powerbank UltraCharge 20000 (149,99 zł), 3. Sneakersy UrbanRun Pro (279,99 zł, „Niedostępny”), 4. T-shirt bawełniany BasicTee (49,99 zł).
- Koszyk konta (GET /api/cart, 200): T-shirt bawełniany BasicTee, ilość 2. Brak innych pozycji.
- Przeglądarka: gość, brak sesji (przekierowanie na /login przy wejściu na /account/favorites).
- Założenie: stan ulubionych/koszyka gościa w przeglądarce nie był sprawdzany przed logowaniem (brak sposobu w UI poza katalogiem).

## Plan

1. K-1 FR-12.AC-1: gość otwiera adres listy.
2. K-2 FR-09.AC-1: menu konta na Profil / Historia zamówień / Program lojalnościowy.
3. K-3 FR-08.AC-1: zawartość listy vs katalog, zdjęcie/nazwa/cena, klik nazwy.
4. K-4 FR-08.AC-3: produkt ze stanem 0.
5. K-5 FR-08.AC-4: kolejność, nowo dodany jako pierwszy.
6. K-6 FR-10.AC-1: usunięcie serca na liście.
7. K-7 FR-13.AC-1: Dodaj do koszyka z listy.
8. K-8 FR-10.AC-3 + FR-11.AC-1: usunięcie ostatniego produktu, pusta lista.
9. Sprzątanie: przywrócenie ulubionych (w oryginalnej kolejności) i koszyka.

## Wykonane kroki

| Krok | Status | Zdarzenia (seq) | Uwagi |
|------|--------|-----------------|-------|
| K-1 | PASS | 3-10 | Wejście gościa na /account/favorites: przekierowanie na /login?next=%2Faccount%2Ffavorites; po POST /api/auth/login (200) strona /account/favorites z listą. |
| K-2 | PASS | (tracker zgubiony po nawigacji, dowód: DOM) | FR-09.AC-1: na /account/profile, /account/orders, /account/loyalty menu zawiera „Ulubione” -> /account/favorites; klik z /account/loyalty otwiera listę. |
| K-3 | PASS | (DOM) | FR-08.AC-1: lista = 4 produkty z początku; katalog /products ma 4 wypełnione serca dla tych samych produktów i żadnego innego; każda karta ma zdjęcie (załadowane, alt = nazwa), nazwę, cenę; klik nazwy Powerbanka -> /products/powerbank-ultracharge-20000. |
| K-4 | PASS | (DOM) | FR-08.AC-3: Sneakersy UrbanRun Pro na liście z „Niedostępny”, bez przycisku „Dodaj do koszyka” (przyciski: tylko serce). Strona produktu: „Produkt niedostępny / Niedostępny w magazynie”. Założenie: stan = 0 wnioskowany z komunikatu, liczby stanu nie widać w UI. |
| K-5 | PASS | (DOM) | FR-08.AC-4: dodano serce przy Spodnie dresowe ComfortFit (katalog), lista: Spodnie, Świeca, Powerbank, Sneakersy, T-shirt (Spodnie pierwsze). |
| K-6 | PASS | (DOM, marker window) | FR-10.AC-1: marker window.__noReload sprzed kliknięcia istnieje po kliknięciu serca (brak przeładowania); lista bez Spodni od razu (POST /account/favorites 200); po przeładowaniu Spodni nie ma; w katalogu serce Spodni „Dodaj do ulubionych”, pressed=false. Stan Spodni przywrócony do wyjściowego. |
| K-7 | PASS | (DOM, GET /api/cart) | FR-13.AC-1: Świeca nie była w koszyku; po „Dodaj do koszyka” na liście GET /api/cart: Świeca ilość 1 (T-shirt 2 bez zmian); Świeca nadal na liście. Sprzątanie: Świeca usunięta z koszyka w UI (/cart), koszyk = T-shirt x2. |
| K-8 | PASS | (DOM, marker window) | FR-10.AC-3: usunięto po kolei 4 produkty z listy bez przeładowania (marker window.__noReload zachowany); po usunięciu ostatniego (T-shirt) od razu: „Nie masz jeszcze ulubionych produktów.” + link „Przejdź do sklepu →” (/products), brak listy produktów. |
| K-9 | PASS | (DOM) | FR-11.AC-1: po przeładowaniu /account/favorites (0 ulubionych) tekst „Nie masz jeszcze ulubionych produktów.”, link „Przejdź do sklepu →” -> /products (klik otwiera /products), 0 kart produktów. |

## Podsumowanie

PASS: 9, FAIL: 0, BLOCKED: 0, SKIP: 0 (AC: FR-08.AC-1, AC-3, AC-4, FR-09.AC-1, FR-10.AC-1, AC-3, FR-11.AC-1, FR-12.AC-1, FR-13.AC-1).

## Stan po turze (sprzątanie)

- Ulubione przywrócone w UI przez serca w katalogu, dodane od najstarszego: T-shirt, Sneakersy, Powerbank, Świeca. Lista po przeładowaniu: Świeca, Powerbank, Sneakersy (Niedostępny), T-shirt, jak na starcie. Założenie: znaczniki czasu dodania są nowe, kolejność zgodna ze stanem wyjściowym.
- Koszyk (GET /api/cart, 200): T-shirt x2, jak na starcie.
- Wylogowano w UI (Wyloguj), przeglądarka na /login jako gość.

## Obserwacje i problemy

### O-1: aktywna pozycja menu bez adresu w drzewie dostępności (ważność: niska, status: do potwierdzenia)

- Fakt: w snapshotach Playwright aktywna pozycja menu (np. „Ulubione” na /account/favorites, „Produkty” na /products) ma `/url: ""`, nieaktywne mają adres. Dotyczy też istniejących pozycji (Program lojalnościowy, Koszyk), więc to wzorzec aplikacji, nie specyficzny dla funkcji.
- Założenie: wzorzec zamierzony (aktywny link bez href). Poza zakresem AC.

### O-2: przed hydratacją serca w katalogu są puste (ważność: niska, status: do potwierdzenia)

- Fakt: tuż po załadowaniu /products serca pokazują „Dodaj do ulubionych”, po ok. 1-2 s zmieniają się na „Usuń z ulubionych” dla produktów ulubionych (snapshoty r12 -> r13, r17 -> r18). Poza zakresem weryfikowanych AC.

## Nie sprawdzono

- FR-08.AC-2 i FR-10.AC-2, FR-12.AC-2 (poza zakresem wejścia).
- Liczbowy stan magazynowy Sneakersów (UI pokazuje tylko „Niedostępny”).
- Tracker (v2) działał tylko do pierwszej nawigacji pełnej strony (seq 1-10); dalej dowody z DOM, znacznika `window.__noReload` i `GET /api/cart`.

## Stan sesji

- Przeglądarka: /login, gość.
- Serwer dev: działał, nie uruchamiany przez verifiera.
- Zmiany w repozytorium: poza tym dziennikiem brak.

## Dziennik zmian

| Data | Tura | Zmiana |
|------|------|--------|
| 2026-12-11 | 1 | Utworzenie dziennika i przebieg auto (K-1…K-9) |
