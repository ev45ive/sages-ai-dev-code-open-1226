---
name: analiza-aplikacji
description: Prowadzi analizy istniejącej aplikacji (wymagania funkcjonalne, przepływy i scenariusze, kontrakty API, model danych oraz kolejne z otwartego katalogu) dla wybranych obszarów i zapisuje je w docs/analizy/. Dwa tryby - interaktywny (tury z AskUserQuestion, decyzje, pytania otwarte, wznawianie) i automatyczny (pełna analiza bez pytań). Użyj, gdy użytkownik prosi o analizę lub udokumentowanie obszaru aplikacji (dokumentacja AS-IS, przepływ, kontrakt API, model danych), wznowienie wcześniejszej analizy albo dodanie nowego rodzaju analizy. Nie do reprodukcji błędów ani testów w przeglądarce (analiza statyczna) — do tego `testy-manualne`.
argument-hint: "[auto] [rodzaj-analizy] [obszar]"
---

# Analiza aplikacji

Skill prowadzi analizę **AS-IS** wybranego obszaru aplikacji według procedur z katalogu i zapisuje wynik jako plik-handoff, do którego można wrócić.

## Zasoby skilla

| Plik | Kiedy czytać |
|------|--------------|
| [catalog.md](catalog.md) | Zawsze na starcie: lista rodzajów analiz i ich status (`ready` / `todo`) |
| [process/interactive.md](process/interactive.md) | Tryb interaktywny (domyślny) |
| [process/auto.md](process/auto.md) | Tryb automatyczny (argument `auto`) |
| [process/area-discovery.md](process/area-discovery.md) | Wykrywanie obszarów aplikacji (gdy indeks nie ma mapy obszarów lub jest nieaktualny) |
| [process/handoff.md](process/handoff.md) | Zawsze przed zapisem: nazwy plików, struktura, reguły aktualizacji, indeks, wznawianie |
| [templates/handoff-header.md](templates/handoff-header.md) | Przy tworzeniu nowego pliku wynikowego |
| `analyses/<id>/procedure.md` | Po wyborze rodzaju analizy: kroki, pytania konfiguracyjne, domyślne ustawienia trybu auto |
| `analyses/<id>/template.md` | Przy zapisie sekcji tury |
| `analyses/<id>/checklist.md` | Na koniec każdej tury: samokontrola kompletności |
| [analyses/_new-analysis/](analyses/_new-analysis/) | Szkielet przy dodawaniu nowego rodzaju analizy |

Czytaj tylko pliki potrzebne w danym kroku.

## Argumenty wywołania

- Brak argumentów → tryb interaktywny od początku (z wykrywaniem analiz do wznowienia).
- Pierwszy token `auto` → tryb automatyczny. Dalej: `<rodzaj-analizy>` (ID z katalogu lub jego prefiks pliku) i opcjonalnie `<obszar>` (slug obszaru lub `wszystkie`).
- `<rodzaj-analizy> [obszar]` bez `auto` → tryb interaktywny z wypełnionymi wyborami (pomija odpowiadające pytania).

## Zasady obowiązujące zawsze

1. **Fakt ze źródłem.** Każde stwierdzenie wskazuje źródło (`plik:linia`, wynik komendy). Wszystko niepotwierdzone oznaczaj „Założenie:”.
2. **AS-IS oddzielone od propozycji.** Stan obecny opisujesz w sekcjach tury, a propozycje zmian trafiają wyłącznie do „Ustaleń”. Nie zmieniaj kodu aplikacji.
3. **Analiza statyczna.** Źródłem jest kod i konfiguracja. Nie uruchamiaj aplikacji ani przeglądarki (decyzja projektu). W pliku zaznacz „Weryfikacja: statyczna”.
4. **Bezpieczeństwo** (wg CLAUDE.md): nigdy nie czytaj `docs/ai-sessions/` (wykluczaj z Grep/Glob), nie czytaj wartości z `.env*` ani plików `*.db`, nie uruchamiaj komend modyfikujących środowisko (install, seed, reset bazy, push).
5. **Brak danych → pytanie.** Czego nie da się ustalić z kodu, zapisz jako pytanie otwarte `P#` (w trybie interaktywnym możesz też zapytać od razu).
6. **Zapis po każdym kroku.** Plik wynikowy i indeks aktualizujesz po każdym kroku (zakres, decyzje, wyniki, pytania), żeby przerwanie w dowolnym momencie nie gubiło stanu.
7. **Rodzaj `todo`.** Jeśli wybrany rodzaj analizy ma w katalogu status `todo`, powiedz o tym i zaproponuj: (a) utworzenie procedury ze szkieletu `_new-analysis/` razem z użytkownikiem, (b) wybór innego rodzaju. Nie improwizuj analizy bez procedury.
8. Styl wyniku: po polsku, zwięźle, tabele i listy, diagramy w Mermaid.

## Przebieg (skrót)

```
start → wznowienie? → wybór rodzaju + obszarów → konfiguracja (poziomy/sekcje)
      → zapis zakresu → analiza wg procedure.md → zapis wyników → checklist
      → [interaktywny] pytanie „co dalej?” → kolejna tura | pytania otwarte | pogłębienie | zakończ
      → [auto] podsumowanie i koniec
```

Szczegóły: [process/interactive.md](process/interactive.md), [process/auto.md](process/auto.md).

## Rozszerzanie

- **Nowy rodzaj analizy:** skopiuj `analyses/_new-analysis/` do `analyses/<id>/`, wypełnij 3 pliki, zmień status w [catalog.md](catalog.md) na `ready`.
- **Nowe sekcje w istniejącej analizie:** dopisz opcję w „Pytania konfiguracyjne” w `procedure.md`, sekcję w `template.md` i punkt w `checklist.md`.
- **Zmiana procesu** (pętla, tryby, format handoffu): tylko pliki w `process/` i `templates/`.
