# Sesja testów manualnych: koszyk i logowanie

> Written for: zespół testujący ShopEasy (dziennik sesji, aktualizowany po każdej turze).

## Rola i cel

| Pole | Wartość |
|------|---------|
| Rola testująca | Tester manualny, sesja prowadzona z asystentem AI (Claude Code) |
| Rola użytkownika w aplikacji | Gość (koszyk), następnie zalogowany użytkownik z seeda |
| Cel | Sprawdzić dodawanie produktu do koszyka jako gość, logowanie i scalanie koszyka gościa z koszykiem konta |
| Środowisko | Lokalnie, `http://localhost:3000`, Windows 11, przeglądarka przez Playwright MCP |
| Data | 2026-12-11 |

## Dane testowe

| Dane | Wartość | Źródło |
|------|---------|--------|
| Konto testowe | `test@shopeasy.pl` (hasło: zgodnie z CLAUDE.md, nie zapisane tutaj) | Seed (CLAUDE.md, sekcja „Komendy”) |
| Produkt | Donica ceramiczna TerraForm L, 59,99 zł | Strona główna (`/`) |
| Dostawa | Od 9,99 zł; gratis kurierem od 300 zł | Strona `/cart` |

## Plan (zaplanowane kroki)

1. Sprawdzić, czy aplikacja działa na porcie 3000; jeśli nie, uruchomić w tle.
2. Otworzyć stronę główną.
3. Dodać produkt do koszyka jako gość.
4. Sprawdzić koszyk gościa.
5. Zalogować się kontem testowym.
6. Sprawdzić, czy koszyk gościa został scalony z koszykiem konta.
7. Zaplanowane, jeszcze niewykonane: checkout (dostawa → płatność → sukces), zmiana ilości, limity koszyka (BR-01, max 5 produktów, max `min(10, stock)` sztuk).

## Wykonane kroki

| # | Krok | Wynik | Status |
|---|------|-------|--------|
| 1 | Sprawdzenie portu 3000 | Połączenie odrzucone (serwer nie działał) | OK |
| 2 | `npm run dev` w tle | Serwer odpowiada HTTP 200 na `http://localhost:3000` | OK |
| 3 | Otwarcie strony głównej (Playwright) | Tytuł „ShopEasy”, konsola: 0 błędów, 1 ostrzeżenie (niesprawdzone) | OK |
| 4 | Kliknięcie „Dodaj do koszyka” przy donicy | Koszyk: „Koszyk (1 szt.)”, 59,99 zł | OK |
| 5 | Próba logowania bez wypełnienia pól | Błąd narzędzia (zły schemat wywołania), kliknięto przycisk przy pustych polach: „Nieprawidłowy format e-mail”, „Hasło jest wymagane” | Błąd testera/narzędzia, nie aplikacji |
| 6 | Wypełnienie i wysłanie formularza logowania kontem testowym | Przekierowanie na `/`, w nagłówku „👤 Jan Testowy” | OK |
| 7 | Wejście na `/cart` po zalogowaniu (migawka wykonana od razu) | „Twój koszyk jest pusty” | Stan przejściowy, patrz P-01 |
| 8 | Ponowna migawka `/cart` po 3 s oraz `GET /api/cart` z sesji przeglądarki | Koszyk: „Koszyk (1 szt.)”, donica 59,99 zł; API: HTTP 200, 1 pozycja (`quantity: 1`, `productId: product-donica-terraform-l`) | OK |

## Obserwacje i problemy

### P-01: Pusty koszyk po zalogowaniu – NIE jest błędem (stan ładowania, zamknięte)

- Migawka `/cart` została wykonana zaraz po nawigacji, zanim dane koszyka się załadowały. Po 3 sekundach strona pokazuje „Koszyk (1 szt.)” z donicą.
- Fakt: `GET /api/cart` (sesja zalogowanego użytkownika) zwraca HTTP 200 z 1 pozycją. Produkt został scalony z koszykiem konta, a pozycja ma `createdAt` 10:55:07.857Z, czyli w chwili logowania.
- Wniosek: scalanie koszyka gościa działa. Pusty ekran był wynikiem zbyt wczesnej migawki.
- Uwaga testowa: w tej sesji nie sprawdzono, czy komunikat „Twój koszyk jest pusty” pojawia się przez chwilę jako stan ładowania, czy jako fałszywy stan pusty przed odpowiedzią API. Do sprawdzenia przy kolejnym teście: migawka po czasie oczekiwania lub odczyt `/api/cart` w tym samym momencie.
- Założenie (niepotwierdzone): `userId` w rekordzie (`user-workshop`) odpowiada kontu `test@shopeasy.pl`. Nie zweryfikowano.

### P-02: Komunikaty walidacji przy pustym formularzu logowania (informacja)

- Puste pola dają „Nieprawidłowy format e-mail” i „Hasło jest wymagane”. Komunikaty są po polsku, zgodnie z CLAUDE.md.

### Uwagi dotyczące narzędzi

- Przy `browser_fill_form` wymagany jest parametr `target` (referencja z migawki), nie `ref`. Pierwsze wywołanie się nie powiodło i przycisk „Zaloguj się” kliknięto przy pustych polach.

### Nie sprawdzono

- Zawartość ostrzeżenia w konsoli na stronie głównej.
- Zachowanie koszyka po ponownym dodaniu produktu jako zalogowany użytkownik.

## Stan sesji

- Przeglądarka: otwarta karta `http://localhost:3000`, zalogowany `test@shopeasy.pl`. Nie zamykana.
- Serwer dev: uruchomiony w tle przez `npm run dev` (zatrzymać na prośbę).
- Zmiany w repozytorium: brak zmian w kodzie; ten plik to jedyna zmiana.

## Tracker zdarzeń (od tury 5)

- Wstrzyknięty przez `browser_evaluate` do strony `/cart`. Zapisuje do `sessionStorage` pod kluczem `shopeasy-test-tracker` (przetrwa przeładowanie, nie przetrwa zamknięcia karty).
- Rejestruje: `click`, `input`, `change` (wartości pełne, bez maskowania – decyzja użytkownika), `navigation` (pushState, replaceState, popstate), `api` (fetch: metoda, URL, status, czas), `handover` (zmiana autora), `tracker-injected` (każde wstrzyknięcie).
- Autor: pole `author` (`user` lub `claude`). Domyślnie `user`. Ja przełączam na `claude` przed swoją akcją i wracam do `user` po niej, zdarzenia są zapisywane z przełączeniem (`handover`).
- Zdarzenia sprzed wstrzyknięcia trackera (tury 1–4) nie są rejestrowane. Są opisane w tabeli kroków powyżej.
- Ostrzeżenie: hasło testowe trafi do `sessionStorage` jako tekst jawny (wybór użytkownika). Dotyczy tylko konta testowego.
- Odczyt: `window.__st.dump()` w `browser_evaluate`.

## Dziennik zmian

| Data | Tura | Zmiana |
|------|------|--------|
| 2026-12-11 | 1 | Uruchomienie dev servera i otwarcie strony głównej |
| 2026-12-11 | 2 | Dodanie produktu jako gość, logowanie kontem testowym, P-01 |
| 2026-12-11 | 3 | Utworzenie dziennika sesji |
| 2026-12-11 | 4 | Weryfikacja P-01: pusty koszyk był stanem ładowania; `GET /api/cart` zwraca produkt. P-01 zamknięte jako nie-błąd |
| 2026-12-11 | 5a | Zaplanowane kroki (wybór użytkownika, wykonawca: **user**): zwiększenie ilości (+); drugi produkt (BR-01). |
| 2026-12-11 | 7 | Tracker zaktualizowany do wersji 2 (po przeładowaniu `/cart`): pola `testId`, `classes`, `selector`, `path`. Dane z sessionStorage zachowane (57 zdarzeń w chwili wstrzyknięcia) |
| 2026-12-11 | 6 | Odczyt trackera po zakończeniu tury użytkownika (55 zdarzeń, autor: user). Wyniki poniżej |

### Zdarzenia użytkownika (tura 6, tracker, autor: user)

| Czas (UTC) | Akcja | Wynik |
|------------|-------|-------|
| 11:16:26 | Klik „+” przy donicy (`/cart`) | `POST` 200 (68 ms), potem `GET /api/cart` 200 |
| 11:16:27 | Klik „Produkty” w nagłówku | Nawigacja na `/products` (pushState) |
| 11:16:29 | Klik „Dodaj do koszyka” (`/products`) | `POST /products` 200 (48 ms), potem `GET /api/cart` 200 |
| 11:16:31 | Klik „🛒 Koszyk” | Nawigacja na `/cart`, `GET /api/cart` 200 |

Stan koszyka po turze (`GET /api/cart`, weryfikacja):
- Donica ceramiczna TerraForm L: ilość 2, cena 5999 gr, stan 35.
- Świeca sojowa ZenLight Lawendowa: ilość 1, cena 3999 gr, stan 40. Produkt dodany przez użytkownika.

Obserwacje z trackera:
- Na `/products` po nawigacji `GET /api/auth/session` wywołano około 20 razy w ciągu ~200 ms. To wygląda na wielokrotne wywołania sesji przy montowaniu komponentów. Do sprawdzenia, nie potwierdzone jako błąd.
- Przed kliknięciem „Dodaj do koszyka” trackera nie widać zmiany `author`, bo cała tura była po stronie użytkownika.
| 2026-12-11 | 5 | Wdrożenie trackera zdarzeń w sessionStorage (autorstwo user/claude, bez maskowania wartości, bez zapisu do docs/ poza tym plikiem) |
