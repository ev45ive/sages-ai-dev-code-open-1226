# Tryb automatyczny

Pełna analiza wybranego rodzaju dla wybranych obszarów, bez pytań w trakcie. Wynik ten sam co w trybie interaktywnym (te same pliki, struktura, ID), więc można go później kontynuować interaktywnie.

## Wejście

Wywołanie: `auto <rodzaj-analizy> [obszar|wszystkie]`.

| Brakuje | Zachowanie |
|---------|------------|
| Rodzaju analizy | Jedno pytanie AskUserQuestion (rodzaj + obszary). Bez rodzaju nie startuj. |
| Obszaru | Domyślnie `wszystkie` obszary z mapy, które nie mają jeszcze pliku tego rodzaju. Podaj listę w czacie przed startem. |
| Rodzaj ma status `todo` | Zatrzymaj się i zgłoś to (zasada 7 w SKILL.md). Nie improwizuj. |

## Konfiguracja

Zamiast pytań konfiguracyjnych użyj sekcji „Domyślne w trybie auto” z `analyses/<id>/procedure.md`. Wybór zapisz jako decyzję `D#` z dopiskiem „(auto, wartości domyślne)”.

Parametry zależne od obszaru (np. ścieżka w przepływach) wybierz wg reguły z procedury i zapisz uzasadnienie wyboru.

## Przebieg

1. Krok 0 z [interactive.md](interactive.md) bez pytania o wznowienie: jeśli plik danego rodzaju i obszaru istnieje, dopisz nową turę obejmującą sekcje jeszcze nieprzeanalizowane. Jeśli wszystkie są zrobione, odśwież je po zmianie commita albo pomiń obszar i zgłoś to.
2. Kroki 3 i 4 z [interactive.md](interactive.md), po kolei dla każdego obszaru. Zapis po każdej sekcji.
3. **Bez pytań w trakcie:** każda niewiadoma staje się `P#`, każde przypuszczenie jest oznaczone „Założenie:”.
4. Po każdym obszarze: checklist, status tury `Zakończona`, status pliku `Wstrzymana` (czeka na odpowiedzi na `P#`) albo `Zakończona` (brak `P#`, checklista spełniona).
5. Zaktualizuj indeks.

## Zatrzymanie

Zatrzymaj się i zapytaj użytkownika tylko, gdy:
- wymagany byłby dostęp zabroniony (`docs/ai-sessions/`, wartości `.env*`, baza `*.db`) albo komenda modyfikująca środowisko,
- problem techniczny uniemożliwia analizę (np. brak kluczowego pliku), a obejście nie jest oczywiste.

Przed zatrzymaniem zapisz bieżący stan do pliku.

## Raport końcowy (czat)

| Obszar | Plik | Status | Ustalenia (liczba, najwyższy priorytet) | Otwarte pytania |
|--------|------|--------|------------------------------------------|-----------------|

Pod tabelą: 3–5 najważniejszych ustaleń w całej analizie oraz propozycja następnego kroku (np. interaktywna sesja odpowiedzi na `P#`).
