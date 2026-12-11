# Sesja testów manualnych: ulubione-lista-i0-verifier

> Written for: zespół testujący ShopEasy (dziennik sesji verifiera, tryb auto).

Tryb: auto

## Rola i cel

| Pole | Wartość |
|------|---------|
| Rola testująca | Verifier (Claude Code), bez znajomości kodu |
| Rola użytkownika w aplikacji | Gość, potem zalogowany użytkownik (konto testowe) |
| Cel | Weryfikacja AC listy ulubionych (`/account/favorites`) dla commita a600968e82bb754fd4944230f38c44a69d3ecc89 |
| Środowisko | lokalnie, http://localhost:3000, Windows 11, Playwright MCP |
| Data | 2026-12-11 |

Źródło AC: `docs/specyfikacje/ulubione-lista-ac-v1/02-kryteria-akceptacji.md`. Zakres: FR-08.AC-1, AC-3, AC-4, FR-09.AC-1, FR-10.AC-1, AC-3, FR-11.AC-1, FR-12.AC-1, FR-13.AC-1.

## Dane testowe

| Dane | Wartość | Źródło |
|------|---------|--------|
| Konto testowe | test@shopeasy.pl (hasło zgodnie z CLAUDE.md, nie zapisywane) | CLAUDE.md |
| Stan wyjściowy: ulubione konta (z katalogu `/products`, przyciski „Usuń z ulubionych”, `aria-pressed`) | T-shirt bawełniany BasicTee, Świeca sojowa ZenLight Lawendowa, Sneakersy UrbanRun Pro (Niedostępny), Powerbank UltraCharge 20000 | K-2, snapshot katalogu |
| Stan wyjściowy: koszyk | T-shirt bawełniany BasicTee x2 (GET /api/cart, 200) | K-2 |
| Stan wyjściowy sesji przeglądarki | gość (przekierowanie na logowanie) | K-1 |

## Plan

| K | Opis | AC |
|---|------|----|
| K-1 | Gość otwiera `/account/favorites`, loguje się | FR-12.AC-1 |
| K-2 | Zapis stanu wyjściowego (katalog, `/api/cart`) | wszystkie |
| K-3 | Po zalogowaniu otwarcie listy | FR-08.AC-1, AC-3, AC-4, FR-10.AC-1, AC-3, FR-11.AC-1, FR-13.AC-1 |
| K-4 | Menu konta: Profil, Historia zamówień, Program lojalnościowy | FR-09.AC-1 |

## Wykonane kroki

| K | Autor | Krok | Zdarzenia (seq) | Wynik | Status |
|---|-------|------|-----------------|-------|--------|
| K-1 | claude | Gość: `GET /account/favorites` | brak (przed trackerem) | przekierowanie na `/login?next=%2Faccount%2Ffavorites` | PASS (część 1) |
| K-1b | claude | Logowanie kontem testowym | 3, 4 (POST /api/auth/login 200) | po zalogowaniu adres `/account/favorites`, ale strona to **404 „This page could not be found.”**; RSC GET /account/favorites 404 (seq 5, 6); fetch `/account/favorites` = 404 | FAIL |
| K-2 | claude | Stan wyjściowy: `/products` (ulubione) i `GET /api/cart` | seq: tracker utracony po pełnym przeładowaniu, zapis ręczny | ulubione 4 produkty, koszyk T-shirt x2 | PASS (zapisano) |
| K-3 | claude | Otwarcie listy ulubionych | seq 5, 6 | 404, brak listy, kart, serc, komunikatu pustej listy, przycisków koszyka | FAIL |
| K-4 | claude | `/account/profile`, `/account/orders`, `/account/loyalty`: linki w menu konta | brak | menu: Profil, Historia zamówień, Program lojalnościowy; brak pozycji „Ulubione” na żadnej z 3 stron | FAIL |

Uwaga: tracker wstrzyknięty raz (K-1). Po kolejnych pełnych przeładowaniach (`browser_navigate`) nie wstrzykiwałem go ponownie, bo strona listy nie istnieje, a pozostałe kroki to odczyt DOM. Zdarzenia z sessionStorage: seq 1–6.

## Wyniki per AC

| AC | Wynik | Dowód |
|----|-------|-------|
| FR-08.AC-1 | FAIL | K-3: `/account/favorites` = 404 (seq 5, 6). Lista nie istnieje. |
| FR-08.AC-3 | FAIL | K-3: brak listy. Produkt „Sneakersy UrbanRun Pro” ze stanem 0 jest w ulubionych (K-2), ale nie ma gdzie sprawdzić oznaczenia. |
| FR-08.AC-4 | FAIL | K-3: brak listy, kolejności nie da się sprawdzić. Nie dodawałem produktów do ulubionych (AC wymaga listy do obserwacji wyniku). |
| FR-09.AC-1 | FAIL | K-4: brak „Ulubione” w menu na Profil, Historia zamówień, Program lojalnościowy. |
| FR-10.AC-1 | FAIL | K-3: brak listy i serca na liście. |
| FR-10.AC-3 | FAIL | K-3: brak listy. |
| FR-11.AC-1 | FAIL | K-3: trasa zwraca 404 niezależnie od stanu konta. Konta bez ulubionych nie przygotowywałem (nie zmieniam danych, a trasa nie istnieje). |
| FR-12.AC-1 | FAIL | K-1: gość trafia na logowanie (OK), po zalogowaniu na `/account/favorites`, ale tam 404 zamiast listy. |
| FR-13.AC-1 | FAIL | K-3: brak listy i przycisku „Dodaj do koszyka” na liście. |

## Stan po turze

- Brak zmian danych: nie dodawałem ani nie usuwałem ulubionych, nie zmieniałem koszyka.
- Koszyk po przebiegu: bez zmian (T-shirt x2, odczyt przed wylogowaniem, GET /api/cart 200).
- Ulubione po przebiegu: bez zmian (4 produkty jak w stanie wyjściowym).

## Obserwacje i problemy

### P-1: Trasa `/account/favorites` zwraca 404 (ważność: wysoka, status: potwierdzone)

- Fakt: po zalogowaniu `/account/favorites` zwraca 404 (seq 5, 6; fetch status 404). Powoduje FAIL wszystkich AC zależnych od listy.
- Klasa: implementacja (funkcji nie ma).

### P-2: Brak pozycji „Ulubione” w menu konta (ważność: wysoka, status: potwierdzone)

- Fakt: menu konta ma 3 pozycje (Profil, Historia zamówień, Program lojalnościowy) na 3 stronach (K-4).
- Klasa: implementacja.

### O-1: Zachowanie `next` po logowaniu (ważność: niska, status: potwierdzone)

- Fakt: przekierowanie gościa na `/login?next=%2Faccount%2Ffavorites` i powrót po logowaniu działają.

## Nie sprawdzono

- FR-08.AC-2, FR-10.AC-2, FR-12.AC-2 (poza zakresem wejścia).
- Wszystkie AC wymagające widoku listy (po wdrożeniu trasy przetestować od nowa).

## Stan sesji

- Przeglądarka: karta `/login`, wylogowany (stan wyjściowy: gość przywrócony przez UI, przycisk „Wyloguj”).
- Serwer dev: działał (nie uruchamiałem).
- Zmiany w repozytorium: brak zmian w kodzie (tylko ten dziennik).

## Dziennik zmian

| Data | Tura | Zmiana |
|------|------|--------|
| 2026-12-11 | 1 | Utworzenie dziennika i przebieg weryfikacji AC |
