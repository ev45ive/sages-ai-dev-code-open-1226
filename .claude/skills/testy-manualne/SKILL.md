---
name: testy-manualne
description: Prowadzi interaktywną sesję testów manualnych aplikacji ShopEasy w przeglądarce (Playwright MCP) z trackerem zdarzeń (kliknięcia, wpisywane dane, nawigacje, wywołania API, autorstwo user/claude). Zapisuje dziennik sesji w docs/testy-manualne/ i na końcu generuje scenariusze testowe. Użyj, gdy użytkownik prosi o sesję testową, manualne testy, scenariusze testowe albo chce odtworzyć przebieg testu. Użyj też przy zgłoszeniu błędu od klienta („nie zgadza się”, „po zalogowaniu…”, bug, reprodukcja). Nie do analizy kodu bez przeglądarki (do tego `analiza-aplikacji`).
argument-hint: "[nazwa-sesji] [auto <ścieżka-scenariusza-lub-kryteriów>]"
---

# Testy manualne

Skill prowadzi sesję testową krok po kroku. Wykonujesz kroki Ty (user) albo ja (claude). Każde zdarzenie w przeglądarce rejestruje tracker, a wynik zapisuje się w dzienniku sesji.

## Zasoby skilla

| Plik | Rola |
|------|------|
| [tracker.js](tracker.js) | Kod trackera (wersja 2). Wstrzykiwany przez `browser_evaluate`. |
| [szablony/sesja.md](szablony/sesja.md) | Szablon dziennika sesji. |
| [szablony/scenariusz.md](szablony/scenariusz.md) | Szablon scenariusza testowego. |

Wynik trafia do `docs/testy-manualne/<YYYY-MM-DD>-<slug>.md` (sesja) i `docs/testy-manualne/scenariusze/<slug>.md` (scenariusze).

## Zasady

- Fakty ze źródłem (krok, zdarzenie trackera `seq`, odpowiedź API) oddzielaj od założeń. Założenia oznaczaj „Założenie:”.
- Nie czytaj ani nie przeszukuj `docs/ai-sessions/`.
- Nie czytaj ani nie wypisuj wartości z `.env*` ani z `workshop.db`. Konto testowe: nazwa i hasło z CLAUDE.md, w dzienniku tylko nazwa konta.
- Zmiany w kodzie aplikacji nie są częścią tego skilla. Znalezione problemy zapisujesz jako obserwacje (O-#) lub problemy (P-#).
- Tracker rejestruje wszystkie wartości wpisywane w pola, łącznie z hasłami (decyzja użytkownika). Nie kopiuj tych wartości do dziennika ani do scenariuszy.
- Commity i push tylko za zgodą użytkownika.
- Dla każdej kolejnej tury używaj `AskUserQuestion`, nie zgaduj (tryb interaktywny; tryb auto — patrz niżej).

## Tryb auto

Tryb auto uruchamia się, gdy użytkownik podaje `auto` (argument skilla albo słowa „tryb auto”) oraz scenariusz lub kryteria akceptacji. Skill nie pyta w trakcie przebiegu: sam wykonuje kroki w przeglądarce i zapisuje progress do tego samego dziennika sesji co tryb interaktywny.

### Wejście

Źródło testu, w kolejności pierwszeństwa:
1. Plik scenariusza: `docs/testy-manualne/scenariusze/<slug>.md` (lub wskazany przez użytkownika).
2. Kryteria akceptacji podane w argumencie albo w pliku specyfikacji wskazanym przez użytkownika (np. `docs/specyfikacje/<slug>/`). Z kryteriów (Given/When/Then albo punkty) buduje plan kroków.
3. Brak obu źródeł: jedno pytanie `AskUserQuestion` przed startem (przed wejściem w tryb auto). Nie zgaduj scenariusza.

Każdy krok planu dostaje ID (`K-1`, `K-2`…), oczekiwany wynik i kryterium, do którego się odnosi (`AC-#` albo numer kroku scenariusza).

### Przebieg

1. Start jak w kroku 1 i 2 procesu (dziennik z szablonu, `Tryb: auto` w nagłówku, sprawdzenie portu 3000, otwarcie strony przez Playwright MCP).
2. Wstrzyknięcie trackera, potem `setAuthor('claude')` na cały przebieg. Przed każdym krokiem zapisz w dzienniku wiersz `K-#` ze statusem `w toku`.
3. Dla każdego kroku: wykonaj akcję, pobierz zdarzenia trackera od ostatniego `seq`, porównaj wynik z oczekiwanym.
4. Status kroku: `PASS` (wynik zgodny), `FAIL` (wynik niezgodny; opisz różnicę i dodaj problem P-#), `BLOCKED` (nie da się wykonać; opisz przyczynę), `SKIP` (krok nie dotyczy stanu, z uzasadnieniem).
5. Po każdym kroku zapisz wynik do pliku dziennika (nie na końcu). Tabela `K-#` z kolumnami: krok, status, zdarzenia (`seq`), uwagi. Sekcja „Progress” aktualizuje się przy każdym kroku.
6. Po przejściu wszystkich kroków lub po zatrzymaniu: `window.__st.dump()` (filtr po `type`/`author`), stan koszyka przez `GET /api/cart` jeśli dotyczy, podsumowanie: liczba PASS/FAIL/BLOCKED/SKIP, lista P-# i O-#.
7. Scenariusz źródłowy (jeśli był plik) aktualizujesz tylko sekcją „Ostatni przebieg auto” (data, wynik, link do dziennika). Nie zmieniasz kroków scenariusza bez zgody.

### Zatrzymanie (jedyne przypadki, w których skill kończy się przed czasem)

Zatrzymaj przebieg, zapisz stan do dziennika jako `STOP` i zapytaj `AskUserQuestion`, co dalej, gdy:
- narzędzia Playwright MCP są niedostępne lub zawodzą 2–3 razy z rzędu (zasady przeglądarki),
- brakuje danych logowania albo konto testowe nie działa (nie zakładaj hasła ani nie tworz konta),
- krok wymaga komendy modyfikującej środowisko (`setup`, `seed`, `--reseed`, migracja, push) — bez zgody,
- strona nie odpowiada lub serwer na porcie 3000 nie wystartował,
- krok wymaga zmiany kodu aplikacji — skill jej nie wykonuje, zapisuje P-#.

Błąd samej aplikacji (FAIL) nie jest powodem do zatrzymania: zapisz P-# i przejdź dalej, o ile kolejne kroki są niezależne. Jeśli kolejny krok zależy od nieudanego, oznacz go `BLOCKED`.

### Zasady trybu auto

- Brak `AskUserQuestion` w trakcie przebiegu (poza zatrzymaniem z listy powyżej).
- Ten sam format dziennika, tracker i zasady prywatności co w trybie interaktywnym (bez haseł w dzienniku, bez `docs/ai-sessions/`).
- Założenia (np. brak danych w kroku) oznaczaj „Założenie:” i zapisuj w dzienniku, nie wykonuj ich po cichu.

## Proces

```mermaid
flowchart TD
    A[Start: nazwa sesji] --> B[Kopia szablonu sesji.md do docs/testy-manualne/]
    B --> C[Sprawdzenie portu 3000, ewentualnie npm run dev w tle]
    C --> D[Wstrzyknięcie tracker.js, wersja 2]
    D --> E[AskUserQuestion: kroki multi-select]
    E --> F[AskUserQuestion: wykonawca user albo claude]
    F -->|claude| G[setAuthor claude, wykonanie kroku, setAuthor user]
    F -->|user| H[Czekanie na turę użytkownika]
    G --> I[Zapis kroku w dzienniku]
    H --> J[AskUserQuestion: tura skończona?]
    J -->|nie| H
    J -->|tak| K[dump trackera, zapis zdarzeń i obserwacji]
    I --> L{Kolejne kroki?}
    K --> L
    L -->|tak| E
    L -->|nie| M[Generowanie scenariuszy z dziennika]
```

### 1. Start

1. Nazwa sesji: argument skilla albo pytanie `AskUserQuestion`. Slug małymi literami, myślniki.
2. Skopiuj `szablony/sesja.md` do `docs/testy-manualne/<YYYY-MM-DD>-<slug>.md` i wypełnij rolę, cel, środowisko i dane testowe (bez wartości haseł).
3. Adres aplikacji: pole `baseUrl` z `.worktree.json`, a gdy pliku nie ma, `http://localhost:3000`. W worktree zastępuje on port 3000 wszędzie w tym skillu. Sprawdź go (np. `Invoke-WebRequest`). Jeśli nie odpowiada, uruchom `npm run dev` w tle. Nie uruchamiaj `setup`, `seed`, `--reseed` ani migracji bez zgody.
4. Otwórz stronę przez `mcp__playwright__browser_navigate` (nie zamykaj przeglądarki).

### 2. Wstrzyknięcie trackera

Wczytaj `tracker.js` i przekaż całą funkcję do `mcp__playwright__browser_evaluate`. Tracker wstrzykuj:
- na starcie sesji,
- po każdym pełnym przeładowaniu strony (`browser_navigate` do innego adresu lub F5). Po przeładowaniu zmienne w pamięci znikają, dane zostają w `sessionStorage`.

Tracker jest idempotentny: jeśli `window.__stInstalled` istnieje, zwraca `already-installed`. Po zmianie wersji trackera przeładuj stronę przed wstrzyknięciem.

### 3. Wybór kroków

Zapytaj `AskUserQuestion` (multiSelect), które kroki wykonać w tej turze. Zaproponuj kroki wynikające z dziennika i planu. Potem zapytaj o wykonawcę (user albo claude). Pytaj o wykonawcę osobno dla każdej tury, nie zakładaj.

### 4. Wykonanie

- **Claude:** przed akcją `browser_evaluate` z `window.__st.setAuthor('claude')`, wykonaj krok, po nim `setAuthor('user')`. Zdarzenia z tury zostaną oznaczone jako `claude`.
- **User:** nie wykonuj kroków w przeglądarce. Czekaj na pytanie o zakończenie tury.

### 5. Koniec tury

Po odpowiedzi „Tak, skończyłem” (`AskUserQuestion`):
1. `browser_evaluate`: `window.__st.dump()`. Pamiętaj, że przy dużej liczbie zdarzeń odpowiedź jest długa. Przefiltruj po `type` i `author` (np. `click`, `input`, `navigation`, `api` bez `/api/auth/session`).
2. Sprawdź stan przez `GET /api/cart` lub migawkę, jeśli stan jest ważny dla kroku.
3. Zapisz w dzienniku: tabelę zdarzeń (czas UTC, akcja, wynik, `seq`), stan po turze, obserwacje.
4. Zapytaj `AskUserQuestion`, czy kontynuować, i wróć do kroku 3.

### 6. Scenariusze

Gdy użytkownik zakończy sesję, z dziennika generuj scenariusze w `szablony/scenariusz.md`. Jeden plik na scenariusz. Dla każdego kroku wpisz zdarzenie trackera jako źródło. Zapytaj `AskUserQuestion`, które scenariusze zapisać.

## Co zapisywać do dziennika

- Rola i cel sesji, środowisko, dane testowe (bez wartości haseł).
- Plan i wykonane kroki z autorem i wynikiem.
- Zdarzenia z trackera jako tabela, z numerem `seq`.
- Obserwacje i problemy (O-#, P-#) z ważnością i statusem.
- Dziennik zmian (tura, data, opis).
