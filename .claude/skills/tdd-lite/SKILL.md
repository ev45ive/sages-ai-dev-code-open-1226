---
name: tdd-lite
description: Lekkie TDD per kryterium akceptacji (AC) - minimalny RED, commit WIP, minimalny GREEN, commit WIP - powtarzane dla każdego AC w zakresie. Używane przez agenta `implementer` w workflow spec → AC → implementacja → verifier. Wejście to plik AC (`docs/specyfikacje/<slug>-ac-*/02-kryteria-akceptacji.md`) i lista AC. Nie do pisania specyfikacji (`specyfikacja`) ani testów eksploracyjnych (`testy-manualne`).
---

# tdd-lite

Implementacja „od AC do zielonego testu” małymi krokami. Każde AC to osobna pętla RED → GREEN z dwoma commitami WIP. Bez refaktoryzacji „przy okazji”.

## Wejście

| Pole | Przykład | Wymagane |
|------|----------|----------|
| Plik AC | `docs/specyfikacje/ulubione-katalog-ac-v1/02-kryteria-akceptacji.md` | tak |
| AC w zakresie | `FR-05.AC-1, FR-05.AC-3` | tak |
| Specyfikacja źródłowa | `docs/specyfikacje/ulubione-katalog-v1/` | tak |
| Gałąź robocza | `feature/ulubione-ac` (już utworzona i aktywna) | tak |
| Poziom testu per AC | z `03-metody-weryfikacji.md` albo od orkiestratora | nie |
| Niespójności z verifiera | `N-1: FR-05.AC-1, implementacja, ...` | przy powrocie do RED |

W `ac-workflow` te pola są w JSON z handoffu (`finding` to niespójność, `failedChecks` to czerwone CHECK). Brak wymaganego pola albo aktywna gałąź inna niż `feature/*` → zakończ bez zmian i zgłoś to w raporcie.

## Wybór poziomu testu

| AC dotyczy | Poziom | Gdzie |
|------------|--------|-------|
| Czystej logiki bez I/O (limity, wyliczenia, walidacje w `lib/constants/`, `lib/format.ts`, `lib/validations/`) | unit (Vitest) | `<moduł>.test.ts` obok modułu, zasady: `.claude/rules/unit-vitest.md` |
| Zachowania widocznego dla użytkownika (UI, nawigacja, stan po przeładowaniu, logowanie) | E2E (Playwright) | `e2e/<obszar>.spec.ts`, zasady: `.claude/rules/e2e-playwright.md` |

- **Logika z bazą** (`lib/cart.ts`, `lib/orders.ts` z Prismą) nie ma jeszcze testów integracyjnych. Jeśli AC jest obserwowalne w UI, użyj E2E. Jeśli nie, status `BLOCKED: wymaga testów integracyjnych`.
- Jedno AC może mieć test na obu poziomach (reguła w unit + zachowanie w E2E), ale RED zaczynaj od najtańszego, który sprawdza AC.
- Uruchamianie: unit `npm run test:unit -- <plik> -t "<AC-ID>"`, E2E `npm run test:e2e -- <plik> -g "<AC-ID>"`.
- Tytuł testu zaczyna się od ID AC: `test('FR-05.AC-1: konto zawiera ulubione gościa po zalogowaniu', ...)`. Dzięki temu da się go uruchomić filtrem `-g "FR-05.AC-1"` i powiązać z AC.

## Pętla dla jednego AC

```mermaid
flowchart TD
    A[Przeczytaj AC + sekcję spec + potrzebny kod] --> B{AC jednoznaczne?}
    B -->|nie| X[Status AC-SPEC, bez zmian, następne AC]
    B -->|tak| C[RED: najmniejszy test sprawdzający AC]
    C --> D[Uruchom test]
    D -->|pada z właściwego powodu| E[commit wip red]
    D -->|przechodzi od razu| F[commit wip test, status ALREADY_GREEN]
    D -->|pada z innego powodu: składnia, setup| C2[Popraw test, maks. 2 próby, potem BLOCKED]
    E --> G[GREEN: najmniejsza zmiana kodu]
    G --> H[Test AC + testy z tego samego pliku + typecheck]
    H -->|zielono| I[commit wip green, status GREEN]
    H -->|czerwono| G2[Popraw, maks. 3 próby, potem BLOCKED]
```

1. **Zrozum AC.** Przeczytaj AC, odpowiednią sekcję specyfikacji i tylko ten kod, który jest potrzebny. AC niejednoznaczne lub sprzeczne ze specyfikacją → status `AC-SPEC` z opisem. Nie interpretuj go sam.
2. **RED.** Jeden test, jedna główna asercja odpowiadająca AC. Test ma paść, bo zachowania brakuje (asercja), a nie przez błąd składni, importu czy danych.
3. **Commit RED.** Tylko pliki testów: `wip(red): FR-05.AC-1 <krótki opis po angielsku>`.
4. **GREEN.** Najmniejsza zmiana kodu, która przechodzi test. Bez refaktoryzacji, bez zmian poza zakresem AC. Pomysły „przy okazji” wpisz do raportu jako sugestie.
5. **Sprawdzenie.** Test AC, pozostałe testy z tego samego pliku oraz `npm run typecheck`. Na koniec zakresu: `npm run test:unit` i pełne `npm run test:e2e`.
6. **Commit GREEN.** `wip(green): FR-05.AC-1 <krótki opis po angielsku>`.
7. Następne AC.

Test przechodzi od razu (zachowanie już jest): commit `wip(test): FR-xx.AC-n characterise existing behaviour`, status `ALREADY_GREEN`. To nie jest błąd, tylko informacja dla orkiestratora.

## Zasady kodu (wg CLAUDE.md)

- Komentarze, identyfikatory, logi, commity: po angielsku. Teksty w UI i błędy: po polsku.
- Zachowuj identyfikatory wymagań (BR-xx, KOS-xx…) w komentarzach edytowanego kodu.
- Logika domenowa w `lib/<domena>.ts` z jawnym `userId`, bez `'use server'`. Punkty wejścia w `lib/actions/`.
- Pieniądze w groszach. Nowy kod zgodny z `.prettierrc.json`. Nie formatuj całych plików.

## Commity i środowisko

- Commity WIP bez pytania **tylko na gałęzi `feature/*`** (wyjątek z CLAUDE.md). Nigdy `main`, nigdy `push`, bez `--amend` i `--no-verify`. `git add` z listą plików i `git commit` to osobne komendy (hook sprawdza pliki przed commitem). W commicie dodaj linię atrybucji zgodnie z instrukcją środowiska, jeśli ją masz.
- Nie zmieniasz gałęzi, nie robisz merge, rebase ani `reset --hard`.
- Zakaz bez zgody: `npm install`, `prisma db push`, `migrate`, `seed`, `setup`, `format`. Gdy GREEN wymaga zmiany schematu lub zależności → `BLOCKED` z dokładnym opisem potrzebnej komendy.
- Egzekwuje to hook `scripts/hooks/implementer-guard.mjs`. Odmowa hooka to sygnał do zgłoszenia, a nie do obejścia.

## Raport (odpowiedź końcowa)

```markdown
## tdd-lite: <slug>, gałąź <feature/...>

| AC | Poziom | Test (plik › tytuł) | Commit RED | Commit GREEN | Status |
|----|--------|---------------------|------------|--------------|--------|
| FR-05.AC-1 | E2E | e2e/favorites.spec.ts › FR-05.AC-1: ... | abc1234 | def5678 | GREEN |

Statusy: GREEN, ALREADY_GREEN, BLOCKED (powód), AC-SPEC (co niejasne).

### Zmienione pliki
- ...

### Uruchomione sprawdzenia
| Komenda | Wynik |
|---------|-------|

### Sugestie poza zakresem
- ...
```
