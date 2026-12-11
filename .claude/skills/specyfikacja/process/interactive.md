# Tryb interaktywny

Domyślny tryb. Skill prowadzi użytkownika przez tury; każda tura kończy się zapisem.

## 1. Start

1. Przeczytaj [catalog.md](../catalog.md).
2. Sprawdź `docs/specyfikacje/*/00-README.md`. Jeśli są specyfikacje ze statusem innym niż `zweryfikowana`, zaproponuj wznowienie (AskUserQuestion: lista slugów + „nowa”).
3. Przy nowej specyfikacji zapytaj (AskUserQuestion, pomiń pytania, na które podano odpowiedź w argumencie):
   - rodzaj (z `catalog.md`, tylko `ready`),
   - nazwę funkcji i obszar (np. „zmiana ilości” / „koszyk”): pytanie przez AskUserQuestion z opcją „Other” (wpisanie własnej wartości),
   - slug: skill proponuje go sam z nazwy funkcji i obszaru (małe litery, myślniki, np. `koszyk-zmiana-ilosci-v1`) i zatwierdza przez AskUserQuestion (opcje: „Zatwierdź”, „Zmień” — wtedy użytkownik wpisuje własny slug),
   - fazę (PoC / MVP / kolejna), jeśli rodzaj tego wymaga,
   - źródła wejściowe: analiza z `docs/analizy/`, plik, opis w rozmowie, „brak”.

## 2. Konfiguracja

Przeczytaj `specs/<rodzaj>/procedure.md`, sekcję „Pytania konfiguracyjne”. Zadaj je przez AskUserQuestion (maks. 4 na turę). Odpowiedzi zapisz w `00-README.md` jako decyzje `D#`.

## 3. Zapis zakresu

Utwórz `docs/specyfikacje/<slug>/` z plikami wg [handoff.md](handoff.md). Wypełnij `00-README.md` z szablonu [templates/readme.md](../templates/readme.md) i `pytania.md` z [templates/pytania.md](../templates/pytania.md). Wpis w `CHANGELOG.md`: `v0.1 — start, zakres: …`.

## 4. Tura po sekcji

Pętla dla każdej sekcji z `specs/<rodzaj>/template.md`:

1. **Stan wejściowy.** Pokaż, co już jest (źródło) i czego brakuje.
2. **Pytania.** Zadaj 1–3 pytania w AskUserQuestion albo w tekście, gdy odpowiedź jest otwarta. Odpowiedzi → `D#`, brak odpowiedzi → `P#`.
3. **Szkic sekcji.** Napisz sekcję wg `template.md`. Założenia oznacz „Założenie:”.
4. **Zatwierdzenie.** Zapytaj AskUserQuestion o decyzję: „Zatwierdź” / „Popraw (wskaż co)” / „Odłóż” / „Pokaż wyjaśnienie” (opcja czwarta, obok trzech pozostałych). Odłożona sekcja dostaje `TBD` w pliku.
   - **Wyjaśnienie na żądanie.** Plik wyjaśnienia tworzysz tylko, gdy użytkownik wybrał „Pokaż wyjaśnienie”. Wg [templates/wyjasnienie.md](../templates/wyjasnienie.md), w katalogu tymczasowym (scratchpad), z pełną ścieżką w tekście. Po pokazaniu pliku zapytaj znowu: „Zatwierdź” / „Zmień (wskaż co)” / „Wyjaśnij coś innego (wskaż co)”. Pętla trwa, aż użytkownik podejmie decyzję.
   - **Sprzątanie.** Po podjęciu decyzji (zatwierdzenie, zmiana, odłożenie) usuń wszystkie pliki wyjaśnień utworzone w tej turze. Pliki są tymczasowe.
5. **Zapis.** Zapisz sekcję, zaktualizuj `pytania.md` i changelog.
6. **Samokontrola.** Przejdź przez `checklist.md` dla tej sekcji i zgłoś braki.

## 5. Po każdej turze: co dalej?

Zawsze AskUserQuestion, także gdy pytanie jest krótkie. Nie kończ tury pytaniem w zwykłym tekście. Maks. 4 opcje:

- **Następna sekcja** (domyślna; podaj nazwę i numer sekcji z indeksu, np. „01 Kontekst i stan obecny”),
- **Rozstrzygnij pytania P#** (pokaż listę otwartych P#, zapisz odpowiedzi jako D#),
- **Nowa wersja** (podbij v0.x, opisz zmianę w changelogu, zaznacz sekcje do przeglądu),
- **Zakończ** (przejdź do podsumowania).

## 6. Zakończenie

1. Uruchom `checklist.md` dla całej specyfikacji.
2. Zaktualizuj status w `00-README.md` (`draft` → `do przeglądu`, jeśli wszystkie sekcje zapisane).
3. Podaj: co zapisano, liczbę `P#` otwartych, wersję, listę założeń.

## Zasady prowadzenia

- Jedna tura = jedna sekcja lub jedno rozstrzygnięcie. Nie zadawaj wszystkiego naraz.
- Zawsze pokaż, co zmieniasz w pliku, zanim zapiszesz zatwierdzoną sekcję.
- Nie przepisuj zatwierdzonej sekcji bez decyzji użytkownika. Zmiana idzie przez nową wersję.
