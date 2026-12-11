# Sesja testów manualnych: ulubione w katalogu, verifier (tryb auto)

> Written for: zespół testujący ShopEasy (dziennik sesji, aktualizowany po każdym kroku).

Tryb: auto

## Rola i cel

| Pole | Wartość |
|------|---------|
| Rola testująca | Verifier (niezależny tester, bez znajomości kodu), Claude Code, tryb auto |
| Rola użytkownika w aplikacji | Gość oraz zalogowany użytkownik (konto testowe) |
| Cel | Weryfikacja AC niewykonanych, częściowych i nierozstrzygniętych z [02-kryteria-akceptacji.md](../specyfikacje/ulubione-katalog-ac-v1/02-kryteria-akceptacji.md) |
| Środowisko | lokalnie, http://localhost:3000, Windows 11, Playwright MCP |
| Data | 2026-12-11 |
| Poprzedni przebieg | [2026-12-11-ulubione-auto.md](2026-12-11-ulubione-auto.md) |

## Dane testowe

| Dane | Wartość | Źródło |
|------|---------|--------|
| Konto testowe | test@shopeasy.pl (hasło: zgodnie z instrukcją, nie zapisywane) | definicja verifiera |

## Plan

Plan kroków przygotowany, ale nie wykonany (STOP przed K-1). Zakres: FR-01.AC-2, FR-01.AC-3, FR-02.AC-1 (dokończenie: przeładowanie jako gość), FR-02.AC-2, FR-02.AC-3, FR-03.AC-2, FR-03.AC-3, FR-04.AC-2, FR-04.AC-3, FR-05.AC-1 (z zapisem stanu konta przed logowaniem), FR-05.AC-2, FR-05.AC-3, FR-06.AC-2, FR-06.AC-3, FR-07.AC-1 (dokończenie: koszyk), FR-07.AC-2, FR-07.AC-3.

## Wykonane kroki

| # | Autor | Krok | Zdarzenia trackera (seq) | Wynik | Status |
|---|-------|------|--------------------------|-------|--------|
| K-0a | claude | `browser_navigate` na `http://localhost:3000/workshop/reset` (czysty stan przeglądarki) | brak (tracker niewstrzyknięty) | Odmowa uprawnień narzędzia (klasyfikator trybu auto: „Destructive or Unwanted Actions”) | BLOCKED |
| K-0b | claude | `browser_navigate` na `http://localhost:3000/products` | brak | Błąd Playwright MCP: „Browser is already in use for ...\ms-playwright-mcp\mcp-chrome-..., use --isolated to run multiple instances of the same browser” | BLOCKED |
| K-0c | claude | `browser_snapshot` (sprawdzenie bieżącej karty) | brak | Ten sam błąd | BLOCKED |
| K-0d | claude | ponowny `browser_navigate` na `/products` | brak | Ten sam błąd | STOP |

## Progress

- Start sesji, dziennik utworzony.
- K-0a: reset przeglądarki zablokowany przez system uprawnień. Nie obchodzono blokady.
- K-0b–K-0d: Playwright MCP zawodzi 3 razy z rzędu (profil przeglądarki zajęty przez inną instancję). Zgodnie z procedurą trybu auto: STOP.

## Stan po turze

- Nie zapisano stanu wyjściowego (ulubione i koszyk gościa ani konta). Żadna akcja w aplikacji nie została wykonana.

## Obserwacje i problemy

### O-1: Playwright MCP nie może uruchomić przeglądarki (ważność: blokująca, status: do decyzji użytkownika)

- Fakt: K-0b, K-0c, K-0d zwracają błąd „Browser is already in use ... use --isolated”.
- Założenie: profil przeglądarki MCP jest trzymany przez inną sesję (np. poprzedni przebieg z dziennika [2026-12-11-ulubione-auto.md](2026-12-11-ulubione-auto.md), który zostawił otwartą kartę `/products`). Nie zweryfikowano.
- Do zrobienia (decyzja użytkownika): zamknąć poprzednią instancję przeglądarki MCP albo uruchomić serwer Playwright MCP z `--isolated`, potem ponowić przebieg.

### O-2: `/workshop/reset` zablokowany przez uprawnienia (ważność: średnia, status: do decyzji użytkownika)

- Fakt: K-0a, odmowa klasyfikatora trybu auto.
- Skutek: bez resetu stan przeglądarki (localStorage gościa, sesja) z poprzedniego przebiegu zostaje. Dla FR-02.AC-3 i FR-05.* potrzebny jest czysty stan albo dopuszczenie resetu (reguła uprawnień dla tego adresu) lub wylogowanie i czyszczenie storage w inny, dozwolony sposób.

## Nie sprawdzono

- Wszystkie AC z zakresu (patrz Plan). Status: BLOCKED (środowisko).

## Stan sesji

- Przeglądarka: niedostępna dla tej sesji (O-1).
- Serwer dev: nie sprawdzono przez przeglądarkę; orkiestrator zgłosił HTTP 200.
- Zmiany w repozytorium: tylko ten dziennik.

## Dziennik zmian

| Data | Tura | Zmiana |
|------|------|--------|
| 2026-12-11 | 1 | Utworzenie dziennika; STOP przed K-1 (Playwright MCP, uprawnienia resetu) |
| 2026-12-11 | 2 | Przebieg 2 (poniżej): ponowienie po zamknięciu przeglądarki przez użytkownika |

---

# Przebieg 2 (2026-12-11, tryb auto)

Tryb: auto. Autor kroków: claude (tracker v2, `setAuthor('claude')`).

## Ograniczenia przebiegu 2 (od orkiestratora)

- Bez `/workshop/reset` (decyzja w sprawie N-2 otwarta).
- Bez czyszczenia storage przez `browser_evaluate`. Stan zmieniany tylko akcjami w UI (np. wylogowanie). Odczyt storage (bez zapisu) traktuję jako obserwację stanu.
- Przy błędzie „przeglądarka zajęta”: STOP po pierwszym błędzie.
- Niespójności N-3…N-7 (AC-spec) z przebiegu 1 pozostają; odwołuję się do nich.
- Fakt: w katalogu `docs/specyfikacje/ulubione-katalog-ac-v1/` odczytano tylko `02-kryteria-akceptacji.md`. Treści P5 i P6 (komunikaty) nie znaleziono (brak narzędzia do listowania katalogu, próby nazw plików bez skutku). Kontekst FR: `docs/specyfikacje/ulubione-katalog-v1/02-zachowanie-docelowe.md`.

## Plan przebiegu 2

| K | AC | Krok | Oczekiwany wynik |
|---|----|------|------------------|
| K-1 | (stan) | Odczyt stanu gościa na `/products`: serca, `localStorage` (odczyt), `GET /api/cart` | Stan wyjściowy gościa zapisany |
| K-2 | (stan) | Logowanie konta testowego (gość bez ulubionych, więc brak scalenia), odczyt ulubionych i koszyka konta | Stan wyjściowy konta przed FR-05 |
| K-3 | (stan) | Wylogowanie w UI, odczyt stanu gościa | Stan gościa po wylogowaniu |
| K-4 | FR-03.AC-2 | Produkt nieulubiony jako gość: ikona serca | Ikona pusta |
| K-5 | FR-04.AC-3 | Gość dodaje jeden produkt i go usuwa (jedyny ulubiony), przeładowanie | Brak ulubionych |
| K-6 | FR-02.AC-1 | Gość dodaje 2 produkty, przeładowanie | Serca nadal wypełnione |
| K-7 | FR-03.AC-3, FR-07.AC-1 | Gość klika serce na produkcie ze stanem 0, odczyt koszyka przed i po | Serce wypełnione, badge „Niedostępny”, brak przycisku koszyka, koszyk bez zmian |
| K-8 | FR-07.AC-2 | Strona produktu ze stanem 0, próba dodania do koszyka | Produkt nie trafia do koszyka |
| K-9 | FR-05.AC-2 | Logowanie z błędnym hasłem | Lokalne ulubione gościa zostają |
| K-10 | FR-05.AC-1, FR-05.AC-3 | Poprawne logowanie, odczyt ulubionych konta i `localStorage` | Konto zawiera ulubione gościa, bez duplikatu; lokalny zapis wyczyszczony |
| K-11 | FR-01.AC-3 | Zalogowany: podwójne kliknięcie serca | Jeden wpis, bez duplikatu |
| K-12 | FR-06.AC-2 | Zalogowany dodaje produkt do koszyka | Serce bez zmian |
| K-13 | FR-06.AC-3 | Ten sam produkt dodany do ulubionych | Produkt w koszyku i w ulubionych |
| K-14 | FR-01.AC-2, FR-02.AC-2, FR-02.AC-3, FR-04.AC-2, FR-07.AC-3 | Ocena wykonalności bez resetu, bez wstrzykiwania błędów i bez zmiany danych | BLOCKED, jeśli niewykonalne w UI |

## Wykonane kroki (przebieg 2)

| # | Autor | Krok | Zdarzenia trackera (seq) | Wynik | Status |
|---|-------|------|--------------------------|-------|--------|
| K-0 | claude | `browser_navigate` `/products`, wstrzyknięcie trackera | seq 1 (tracker-injected) | Strona załadowana, przeglądarka dostępna (O-1 z przebiegu 1 nieaktualne) | OK |
| K-1 | claude | Odczyt stanu gościa na `/products` (DOM, `localStorage` tylko odczyt, `GET /api/cart`) | seq 2 (handover), 3 (GET `/api/cart` 200) | Nagłówek: „Zaloguj się”; 12 kart, 12 przycisków „Dodaj do ulubionych”, wszystkie `aria-pressed=false`; `shopeasy-guest-favorites`: `productIds: []`; `shopeasy-guest-cart`: `items: []`; `/api/cart`: `[]` | OK (stan wyjściowy gościa) |
| K-2 | claude | Logowanie konta testowego (formularz był już wypełniony, jak w przebiegu 1), potem `browser_navigate` `/products` i odczyt | seq 4 (click „Zaloguj się”), 11 (click), 12 (POST `/api/auth/login` 200), 15 (navigation `/`), 49–63 (seria `POST /` i `GET /api/cart`), 64–66 (reinjekcja) | Nagłówek: nazwa konta i „Wyloguj”. Ulubione konta (`aria-pressed=true`): BasicTee, Świeca, Sneakersy, Powerbank. Koszyk konta: BasicTee ×2. `shopeasy-guest-favorites`: `productIds: []` | OK (stan wyjściowy konta przed FR-05) |

| K-3 | claude | Wylogowanie („Wyloguj” w nagłówku), `browser_navigate` `/products`, odczyt | seq 67+ (click), 76–78 (reinjekcja, GET `/api/cart` 200) | Nagłówek gościa; 0 serc wypełnionych; `shopeasy-guest-favorites`: `[]`; `/api/cart`: `[]` | OK (stan wyjściowy gościa dla K-4…K-9) |
| K-4 | claude | FR-03.AC-2: serce na nieulubionym produkcie (BasicTee), zrzut elementu | brak akcji (odczyt) | `aria-pressed=false`, etykieta „Dodaj do ulubionych”; zrzut `2026-12-11-ulubione-katalog-verifier-fr03-ac2.png`: pusty kontur serca | PASS |
| K-5 | claude | FR-04.AC-3: gość dodaje Ekspres (jedyny ulubiony), klika ponownie, przeładowanie | seq 79 (click, dodanie), 81 (click, usunięcie), 82 (reinjekcja po przeładowaniu) | Po 79: Ekspres `pressed`, `productIds: ["product-ekspres-brewmaster-500"]`. Po 81: „Dodaj do ulubionych”, nie `pressed`. Po przeładowaniu: 0 serc wypełnionych, `productIds: []` | PASS (zob. O-4) |
| K-6 | claude | FR-02.AC-1 (dokończenie): gość dodaje Słuchawki i Donicę, przeładowanie (`browser_navigate` `/products`) | seq 85, 86 (click), 87 (reinjekcja) | Po przeładowaniu: Słuchawki i Donica `pressed`; `productIds: ["product-sluchawki-soundmax-x3","product-donica-terraform-l"]`; koszyk `[]` | PASS |
| K-7 | claude | FR-03.AC-3, FR-07.AC-1: gość klika serce na Sneakersy (stan 0), odczyt karty i koszyka, zrzut karty | seq 90 (click), 91 (GET `/api/cart` 200) | Serce „Usuń z ulubionych”, `pressed=true`; tekst karty: „Odzież Sneakersy UrbanRun Pro 279,99 zł Niedostępny”; jedyny przycisk na karcie to serce (brak przycisku „Dodaj do koszyka”); koszyk przed (K-6) i po: `[]`, `shopeasy-guest-cart.items: []`. Zrzut `2026-12-11-ulubione-katalog-verifier-fr03-ac3.png`: wypełnione czerwone serce, badge „Niedostępny” | PASS (FR-03.AC-3), PASS (FR-07.AC-1, zob. O-5) |
| K-8 | claude | FR-07.AC-2: strona `/products/sneakersy-urbanrun-pro`, odczyt przycisków i koszyka | seq 92+ (click link, nawigacja), 97 (odczyt) | Tekst „Produkt niedostępny”, „Niedostępny w magazynie”; w `main` brak jakichkolwiek przycisków (brak „Dodaj do koszyka”); `/api/cart`: `[]`; `shopeasy-guest-cart.items: []` | PASS (UI nie udostępnia ścieżki dodania) |
| K-8b | claude | Powrót do `/products` (okruszki), usunięcie Sneakersów z ulubionych gościa (przygotowanie FR-05.AC-1: dokładnie 2 ulubione) | seq ~150 (click), 152 (odczyt) | Ulubione gościa: Słuchawki, Donica; `productIds` zgodne; koszyk `[]` | OK (stan wyjściowy gościa dla FR-05) |
| K-9 | claude | FR-05.AC-2: logowanie z błędnym hasłem (konto testowe, celowo nieprawidłowe hasło, 1 próba), potem `browser_navigate` `/products` | seq 165 (click), 170 (POST `/api/auth/login` **401**), 172 (reinjekcja), 174 (GET `/api/cart` 200) | Komunikat: „Nieprawidłowy e-mail lub hasło. Pozostało prób przed blokadą: 4.” Po powrocie: gość, Słuchawki i Donica `pressed`, `productIds` bez zmian (2 pozycje) | PASS |
| K-10 | claude | FR-05.AC-1: poprawne logowanie, odczyt `localStorage` na `/` po 2 s, potem `browser_navigate` `/products` i odczyt | seq 184 (click), 185 (POST `/api/auth/login` 200), 188 (navigation `/`), 221–244 (seria `POST /` i `GET /api/cart`), 245–247 (reinjekcja, odczyt) | `shopeasy-guest-favorites`: `productIds: []` (wyczyszczone). Ulubione konta: BasicTee, Świeca, Sneakersy, Powerbank (stan wyjściowy K-2) + Słuchawki, Donica (gość, K-8b). Koszyk konta bez zmian: BasicTee ×2 | PASS (rozstrzyga O-1 z dziennika `2026-12-11-ulubione-auto.md`) |
| K-11 | claude | FR-01.AC-3: zalogowany, podwójne kliknięcie (`dblclick`) serca na Myszy (stan wyjściowy: nieulubiona, K-10), odczyt po 1,5 s i po przeładowaniu | seq 248 (click 15:42:13.758), 249 (click 15:42:13.763), 250 (POST `/products` 200), 251 (POST `/products` 200), 253–255 (reinjekcja, odczyt po przeładowaniu) | Po dwóch kliknięciach: Mysz „Dodaj do ulubionych”, nie `pressed`. Po przeładowaniu: Mysz nie jest ulubiona (0 wpisów na koncie); pozostałe 6 ulubionych i koszyk bez zmian | FAIL wobec dosłownego AC (oczekiwano 1 wpisu, jest 0); duplikatu brak. Zob. N-8 (AC-spec) |
| K-12 | claude | FR-06.AC-2: zalogowany klika „Dodaj do koszyka” na Klawiaturze (nieulubiona) | seq 256 (click „Dodaj do koszyka”), 257 (POST `/products` 200), 258, 260 (GET `/api/cart` 200) | Koszyk: BasicTee ×2, Klawiatura ×1. Serce Klawiatury: „Dodaj do ulubionych”, `pressed=false`; lista ulubionych bez zmian (6) | PASS |
| K-13 | claude | FR-06.AC-3: zalogowany klika serce na Klawiaturze (w koszyku), przeładowanie | seq 261 (click), 262 (POST `/products` 200), 263–265 (reinjekcja, odczyt) | Po przeładowaniu: Klawiatura `pressed` (7 ulubionych); koszyk: BasicTee ×2, Klawiatura ×1 | PASS |
| K-14 | claude | Wylogowanie, `browser_navigate` `/products`, odczyt | seq 266+ (click „Wyloguj”), 275–277 (reinjekcja, odczyt) | Gość: 0 ulubionych, `productIds: []`, koszyk `[]` | OK (stan wyjściowy gościa dla FR-02.AC-3) |
| K-15 | claude | FR-02.AC-3: gość dodaje Kurtkę, potem `browser_navigate` `http://localhost:3000/workshop/reset` (czyszczenie danych przeglądarki, zgoda orkiestratora) | seq 278 (click), 279 (odczyt: Kurtka `pressed`, `productIds: ["product-kurtka-trailmaster-pro"]`) | Reset odrzucony przez uprawnienia narzędzia. Dokładny komunikat: „Permission for this action was denied by the Claude Code auto mode classifier. Reason: [Destructive or Unwanted Actions].” Blokady nie obchodzono | BLOCKED (środowisko, N-9) |
| K-15b | claude | Przywrócenie stanu gościa w UI: ponowne kliknięcie Kurtki (usunięcie), dodanie Świecy (produkt już ulubiony na koncie, K-2) | seq 280, 281 (click), 282 (odczyt) | Gość: tylko Świeca `pressed`; `productIds: ["product-swieca-zenlight-lawendowa"]`; koszyk `[]` | OK (stan wyjściowy dla FR-05.AC-3) |
| K-16 | claude | FR-05.AC-3: poprawne logowanie (gość: Świeca; konto: Świeca już ulubiona), odczyt `localStorage` na `/`, potem `/products` | seq 292 (click), 293 (POST `/api/auth/login` 200), 296 (navigation `/`), 329–352 (seria `POST /` i `GET /api/cart`), 353–355 (reinjekcja, odczyt) | `productIds: []` (wyczyszczone). Konto: Świeca `pressed` (1 serce), pozostałe ulubione bez zmian (7 łącznie) | OK (scalenie wykonane), rozstrzygnięcie w K-17 |
| K-17 | claude | FR-05.AC-3 (dowód pośredni „jeden wpis”): jedno kliknięcie serca Świecy (usunięcie), przeładowanie | seq 356 (click), 357 (POST `/products` 200), 358–360 (reinjekcja, odczyt) | Po przeładowaniu Świeca nie jest ulubiona. Jedno usunięcie wystarczyło, więc na koncie nie został drugi wpis. Założenie: usunięcie usuwa jeden wpis, a nie wszystkie wpisy produktu (nie da się tego rozróżnić w UI) | PASS (pośrednio) |
| K-18 | claude | Przywrócenie stanu konta z K-2 w UI: serce Świeca (dodaj), Słuchawki, Klawiatura, Donica (usuń); `/cart`: „Usuń” przy Klawiaturze; przeładowanie `/products` | seq 361, 363, 365, 367 (click), 362, 364, 366, 368 (POST `/products` 200), 375 (click „Usuń”), 376 (POST `/cart` 200), 379–381 (odczyt) | Ulubione konta: BasicTee, Świeca, Sneakersy, Powerbank; koszyk: BasicTee ×2; `productIds: []`. Zgodne ze stanem wyjściowym K-2 | OK (sprzątanie) |
| K-19 | claude | Ocena wykonalności FR-01.AC-2, FR-02.AC-2, FR-04.AC-2, FR-07.AC-3 w ograniczeniach przebiegu | brak akcji | FR-01.AC-2: wymaga nieudanego zapisu na koncie (wstrzyknięcie błędu serwera/sieci), brak takiej akcji w UI. FR-02.AC-2: wymaga przeglądarki blokującej zapis danych (ustawienia przeglądarki lub nadpisanie storage), poza UI i poza dozwolonym `browser_evaluate`. FR-04.AC-2: wymaga drugiej karty; dostępne narzędzia Playwright MCP nie obsługują kart, a otwieranie okna przez `browser_evaluate` nie jest akcją UI. FR-07.AC-3: wymaga zmiany stanu magazynowego produktu (baza), brak panelu w UI; zmiany bazy zakazane | BLOCKED ×4 (N-10) |

Uwaga: seq 7–10 to zdarzenia `input`/`change` pól formularza logowania (wypełnienie przed kliknięciem, nie przez claude). Wartości pól nie są kopiowane do dziennika.

## Progress (przebieg 2)

- K-0: przeglądarka dostępna, tracker v2 wstrzyknięty.
- K-1: stan wyjściowy gościa czysty (brak ulubionych, pusty koszyk).
- K-2: stan wyjściowy konta zapisany (4 ulubione, koszyk BasicTee ×2). Gość nie miał ulubionych, więc logowanie nie scalało niczego.
- Zmiana ograniczeń w trakcie (od orkiestratora): `/workshop/reset` dozwolony (N-2 rozstrzygnięte), użycie przed FR-02.AC-3 i w razie potrzeby FR-05.
- K-3…K-8b: gość: FR-03.AC-2, FR-04.AC-3, FR-02.AC-1, FR-03.AC-3, FR-07.AC-1, FR-07.AC-2 sprawdzone.
- K-9, K-10: FR-05.AC-2 i FR-05.AC-1 sprawdzone ze stanem wyjściowym konta (K-2).
- K-11…K-13: FR-01.AC-3 (FAIL wobec dosłownego AC, N-8), FR-06.AC-2, FR-06.AC-3.
- K-15: reset odrzucony przez uprawnienia, FR-02.AC-3 BLOCKED (N-9).
- K-16, K-17: FR-05.AC-3 sprawdzone pośrednio.
- K-18: stan konta przywrócony do K-2. K-19: 4 AC BLOCKED (N-10).

## Wynik AC (przebieg 2)

| AC | Wynik | Dowód |
|----|-------|-------|
| FR-01.AC-2 | BLOCKED | K-19, N-10 |
| FR-01.AC-3 | FAIL (dosłownie: 0 wpisów zamiast 1); brak duplikatu | K-11, seq 248–251, N-8 |
| FR-02.AC-1 (dokończenie: przeładowanie gościa) | PASS | K-6, seq 85–87 |
| FR-02.AC-2 | BLOCKED | K-19, N-10 |
| FR-02.AC-3 | BLOCKED | K-15, N-9 |
| FR-03.AC-2 | PASS | K-4, zrzut `2026-12-11-ulubione-katalog-verifier-fr03-ac2.png` |
| FR-03.AC-3 | PASS | K-7, seq 90, zrzut `2026-12-11-ulubione-katalog-verifier-fr03-ac3.png` |
| FR-04.AC-2 | BLOCKED | K-19, N-10 |
| FR-04.AC-3 | PASS | K-5, seq 79, 81, 82 (O-4) |
| FR-05.AC-1 | PASS | K-2 (stan wyjściowy), K-10, seq 185, 245–247 |
| FR-05.AC-2 | PASS | K-9, seq 170 (401), 172–174 |
| FR-05.AC-3 | PASS (pośrednio) | K-16, K-17, seq 293, 356–360 |
| FR-06.AC-2 | PASS | K-12, seq 256–260 |
| FR-06.AC-3 | PASS | K-13, seq 261–265 |
| FR-07.AC-1 (dokończenie: koszyk) | PASS | K-7, seq 90–91 (O-5) |
| FR-07.AC-2 | PASS | K-8, seq 97 |
| FR-07.AC-3 | BLOCKED | K-19, N-10 |

Podsumowanie: PASS 11, FAIL 1, BLOCKED 5, SKIP 0.

## Niespójności (przebieg 2)

N-1 (przeglądarka zajęta) nieaktualne w tym przebiegu. N-2 rozstrzygnięte przez użytkownika, ale reset nadal odrzucają uprawnienia (N-9). N-3…N-7 (AC-spec) z przebiegu 1 pozostają bez zmian.

| ID | AC | Klasa | Opis (oczekiwane vs zaobserwowane) |
|----|----|-------|------------------------------------|
| N-8 | FR-01.AC-3 | AC-spec | AC: „dwa szybkie kliknięcia: jeden wpis, bez duplikatu”. Zaobserwowane (K-11): dwa kliknięcia, dwa `POST /products`, po przeładowaniu 0 wpisów (dodanie i usunięcie). AC jest sprzeczne z FR-04.AC-1/A2 (ponowne kliknięcie usuwa). Duplikatu brak. Propozycja: doprecyzować, czy chodzi o „brak duplikatu” (spełnione), czy o „stan po parzystej liczbie kliknięć = jak przed”, czy o blokadę drugiego kliknięcia w trakcie zapisu. Jeśli N-3…N-7 już to obejmują, traktować jako powtórzenie |
| N-9 | FR-02.AC-3 | środowisko | `browser_navigate` na `/workshop/reset` odrzucony przez uprawnienia narzędzia mimo zgody użytkownika przekazanej przez orkiestratora. Komunikat: „Permission for this action was denied by the Claude Code auto mode classifier. Reason: [Destructive or Unwanted Actions].” Do decyzji użytkownika: reguła uprawnień dla `mcp__playwright__browser_navigate` na ten adres |
| N-10 | FR-01.AC-2, FR-02.AC-2, FR-04.AC-2, FR-07.AC-3 | środowisko | Niewykonalne akcjami UI w ograniczeniach przebiegu: wymagają wstrzyknięcia błędu zapisu na koncie (AC-2 FR-01), blokady storage przeglądarki (FR-02.AC-2), drugiej karty (FR-04.AC-2, brak narzędzia do kart) lub zmiany stanu magazynowego w bazie (FR-07.AC-3). Ponadto treści P5 i P6 (komunikaty dla FR-02.AC-2 i FR-01.AC-2) nie znaleziono w odczytanych plikach specyfikacji, więc nawet po wykonaniu nie byłoby wzorca do porównania (zob. też N-3…N-7) |

## Obserwacje (przebieg 2)

### O-3: Stan wyjściowy konta ustalony, O-1 z dziennika `2026-12-11-ulubione-auto.md` rozstrzygnięte (status: zamknięte)

- Fakt: K-2 (konto przed scaleniem: BasicTee, Świeca, Sneakersy, Powerbank), K-10 (po scaleniu: te 4 + Słuchawki, Donica). BasicTee był ulubiony na koncie przed sesją, co potwierdza założenie z O-1.

### O-4: „Lista ulubionych” w FR-04.AC-3 nie ma widoku w UI (ważność: niska, status: do decyzji)

- Fakt: poza sercami na kartach katalogu nie ma widoku listy ulubionych (FR-08/P4 poza zakresem). „Lista pusta” sprawdzona przez brak wypełnionych serc i `shopeasy-guest-favorites.productIds: []` (K-5).

### O-5: Na karcie produktu ze stanem 0 nie ma przycisku koszyka (ważność: niska, status: informacyjne)

- Fakt: K-7, K-8. Przycisku „Dodaj do koszyka” nie ma (ani na karcie, ani na stronie produktu), zamiast tego jest badge „Niedostępny”. AC FR-07.AC-1 mówi „przycisk koszyka nadal niedostępny”. Założenie: brak przycisku spełnia „niedostępny”.

### O-6: Błędy kompilacji serwera dev w konsoli (ważność: niska, środowisko, status: do sprawdzenia)

- Fakt: ok. 15:41 UTC (K-9) konsola: 20 błędów „Module not found: Can't resolve 'source-map-js'” / „'nanoid/non-secure'” przy `./app/globals.css` (postcss). Aplikacja dalej działała. Założenie: chwilowa rekompilacja serwera dev.

### O-7: Po pełnym przeładowaniu serca są przez chwilę puste (ważność: niska, status: do potwierdzenia)

- Fakt: migawki tuż po `browser_navigate` (np. r13, r24, r38) pokazują wszystkie serca jako „Dodaj do ulubionych”. Odczyt po ok. 1 s pokazuje właściwy stan (np. K-6, K-10). Krótkie mignięcie pustego stanu. AC tego nie opisują.

### O-8: Przyciski koszyka „Dodawanie…” [disabled] na `/` tuż po zalogowaniu (ważność: niska, status: do potwierdzenia)

- Fakt: migawki r23 i r37 (strona główna po logowaniu) pokazują chwilowo „Dodawanie…” [disabled] na przyciskach koszyka. Po chwili wracają do „Dodaj do koszyka”. Koszyk konta bez zmian (K-10, K-16). Poza zakresem AC.

## Stan po przebiegu 2

- Konto: ulubione BasicTee, Świeca, Sneakersy, Powerbank; koszyk BasicTee ×2 (jak w K-2), `GET /api/cart` 200 (seq 381).
- Gość (`localStorage`): `shopeasy-guest-favorites.productIds: []`, `shopeasy-guest-cart.items: []`.
- Przeglądarka: `/products`, zalogowane konto testowe.
- Tracker: 381 zdarzeń; autor claude: click 32, input 18, change 13, navigation 16, api 276, tracker-injected 12, handover 13; autor user: tracker-injected 1 (seq 1, przed `setAuthor`). Zdarzenia `input` (seq 7–10 i kolejne logowania) zawierają wartości pól formularza logowania; nie kopiowano ich.
- Zmiany w repozytorium: ten dziennik oraz zrzuty `2026-12-11-ulubione-katalog-verifier-fr03-ac2.png`, `2026-12-11-ulubione-katalog-verifier-fr03-ac3.png`.
