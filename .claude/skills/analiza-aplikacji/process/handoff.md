# Pliki wynikowe i handoff

## Nazewnictwo i lokalizacja

| Element | Reguła |
|---------|--------|
| Katalog | `docs/analizy/` |
| Plik analizy | `docs/analizy/<prefiks>-<obszar>.md`: jeden plik na **rodzaj analizy × obszar** (prefiks z [catalog.md](../catalog.md), slug obszaru z mapy obszarów) |
| Przepływy | `docs/analizy/przeplyw-<obszar>-<sciezka>.md`: jeden plik na ścieżkę |
| Indeks | `docs/analizy/README.md`: mapa obszarów + rejestr wszystkich analiz |

Przy wyborze kilku obszarów w jednej turze powstaje lub jest aktualizowany osobny plik dla każdego z nich.

## Struktura pliku analizy

1. Nagłówek handoffu z [templates/handoff-header.md](../templates/handoff-header.md): status, postęp tur, jak wznowić, decyzje, pytania otwarte.
2. Sekcje tur `## Tura N: <zakres>` wg `analyses/<id>/template.md`. Każda tura dopisywana na końcu, poprzednich nie nadpisuj (poza statusem pytań i ustaleń).

## Identyfikatory (numeracja ciągła w obrębie pliku)

| Prefiks | Znaczenie | Gdzie |
|---------|-----------|-------|
| `D#` | Decyzja (zakres, konfiguracja, odpowiedź użytkownika) | Nagłówek → Decyzje |
| `P#` | Pytanie otwarte (status: Otwarte / Odpowiedziane → `D#`) | Nagłówek → Pytania otwarte |
| `U#` | Ustalenie (bug, ryzyko, luka, dług, niespójność) | Sekcja tury → Ustalenia |
| `Założenie:` | Fakt niepotwierdzony | Inline |

## Reguły aktualizacji (po każdym kroku)

| Moment | Co zapisać |
|--------|------------|
| Po wyborze zakresu i konfiguracji | Wiersz w „Postęp” (status `W toku`), decyzja `D#` z wyborami, pusta sekcja tury z zakresem |
| Po każdej sekcji analizy (lub obszarze) | Treść sekcji, nowe `P#`, „Następny krok” |
| Po turze | Status tury `Zakończona`, ustalenia `U#`, wynik checklisty |
| Po odpowiedziach na pytania | `P#` → `Odpowiedziane (D#)`, nowa decyzja `D#` z treścią odpowiedzi |
| Przy zakończeniu | Status pliku `Wstrzymana` lub `Zakończona`, sekcja „Jak wznowić”, aktualizacja indeksu |

Zawsze aktualizuj w nagłówku: datę ostatniej aktualizacji i commit (`git rev-parse --short HEAD`).

## Indeks `docs/analizy/README.md`

Tworzony przy pierwszym uruchomieniu, jeśli nie istnieje.

```markdown
# Analizy aplikacji

> Prowadzone skillem `analiza-aplikacji`. Ostatnia aktualizacja: <data>.

## Rejestr analiz

| Plik | Rodzaj | Obszar | Status | Tury | Otwarte pytania | Aktualizacja |
|------|--------|--------|--------|------|-----------------|--------------|

## Mapa obszarów
(wg process/area-discovery.md)
```

Statusy pliku: `W toku` (tura przerwana), `Wstrzymana` (zakończona przez użytkownika, można wznowić), `Zakończona` (checklista spełniona, brak planowanych tur).

## Wznawianie

1. Odczytaj indeks i wybierz pliki ze statusem `W toku` lub `Wstrzymana`.
2. Z wybranego pliku przeczytaj tylko nagłówek (status, decyzje, pytania). Treść tur czytaj w razie potrzeby.
3. Sprawdź, czy commit się zmienił. Jeśli tak, zaznacz w nowej turze „Stan kodu zmieniony od tury N: <hash> → <hash>” i zweryfikuj kluczowe fakty, na których opierają się otwarte pytania.
4. Kontynuuj od „Następny krok”.

## Pliki niezgodne z konwencją

Jeśli w `docs/analizy/` są analizy o innej nazwie lub strukturze, nie zmieniaj ich nazwy samodzielnie. Zaproponuj użytkownikowi migrację (zmiana nazwy, wpis w indeksie).
