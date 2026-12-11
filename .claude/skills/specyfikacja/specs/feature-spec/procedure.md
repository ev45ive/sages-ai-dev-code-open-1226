# Procedura: Specyfikacja funkcji

Cel: opisać jedną funkcję w istniejącym obszarze (np. koszyk, checkout). Najpierw stan obecny ze źródłem, potem zmiana.

## Pytania konfiguracyjne (AskUserQuestion, maks. 4 na turę)

1. Która funkcja i w którym obszarze? (np. „koszyk: zmiana ilości”) — zadane już w kroku 1 interaktywnego (`process/interactive.md`); pomiń, jeśli odpowiedź jest znana.
2. Co zmienia się względem stanu obecnego? (nowe / zmiana / usunięcie)
3. Kto jest aktorem i w którym miejscu aplikacji (gość / zalogowany)?
4. Czy są już reguły lub limity w kodzie, które trzeba zachować?

## Kolejność sekcji

1. Kontekst i stan obecny (ze źródłem, AS-IS)
2. Zachowanie docelowe
3. Przepływy (Mermaid) i stany
4. Reguły biznesowe
5. Wyjątki i komunikaty błędów (po polsku)
6. Kryteria akceptacji
7. Zależności i wymagania niefunkcjonalne

## Domyślne ustawienia auto

- Stan obecny: czytaj wyłącznie pliki wskazane w źródłach. Każde zdanie ze wskazaniem `plik:linia`.
- Przepływ: jeden główny + wyjątki z źródeł. Brakujące gałęzie → P#.
- Komunikaty błędów: pisz po polsku, oznacz „do zatwierdzenia”.

## Wynik

`docs/specyfikacje/<slug>/` z plikami wg [template.md](template.md).
