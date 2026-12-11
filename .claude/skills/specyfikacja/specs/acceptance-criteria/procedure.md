# Procedura: Kryteria akceptacji

Cel: zamienić zatwierdzone FR/BR z istniejącej specyfikacji na kryteria akceptacji (`FR-xx.AC-n`), każde sprawdzalne tak/nie, z przypisaną metodą weryfikacji.

## Pytania konfiguracyjne (AskUserQuestion, maks. 4 na turę)

1. Z której specyfikacji i których wymagań brać AC? (slug w `docs/specyfikacje/` + lista ID FR/BR albo „wszystkie zatwierdzone”)
2. Domyślna metoda weryfikacji: manualna / E2E / unit / mieszana (per AC)?
3. Czy każde AC musi mieć wariant brzegowy? (domyślnie: tak; brak wariantu wymaga uzasadnienia w tekście)

## Kolejność sekcji

1. Wejście: slug źródłowej specyfikacji, jej wersja, lista FR/BR z sekcji źródłowych
2. Kryteria akceptacji: `FR-xx.AC-n` z wariantami poprawny / błędny / brzegowy
3. Metody weryfikacji: AC → metoda → plik scenariusza lub testu (bez nazw komponentów i selektorów)
4. Pokrycie: FR/BR bez AC, AC bez FR/BR, otwarte P#

## Domyślne ustawienia auto

- Brak danych o zachowaniu → P# w `pytania.md`, nie zgadywać AC.
- Nie dopisywać nowych FR/BR. Jeśli AC wymaga wymagania, którego brak w źródle, to P#.
- Stare ID AC nie są zmieniane; usunięte AC oznaczać `[usunięte vX.Y]`.

## Wynik

`docs/specyfikacje/<slug>/` z plikami wg [template.md](template.md). Pliki: `01-wejscie.md`, `02-kryteria-akceptacji.md`, `03-metody-weryfikacji.md`, `04-pokrycie.md`.
