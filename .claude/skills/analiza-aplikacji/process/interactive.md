# Tryb interaktywny

Analiza w turach. Użytkownik wybiera zakres przez AskUserQuestion (pytania wielokrotnego wyboru). Po każdej turze stan jest zapisany, a użytkownik decyduje, co dalej (w tym: zakończ).

## Zasady AskUserQuestion

- Maksymalnie 4 pytania na wywołanie i 2–4 opcje na pytanie. „Other” jest dodawane automatycznie, więc nie twórz takiej opcji.
- `header` ma maksymalnie 12 znaków.
- Pytanie musi być zrozumiałe samodzielnie, bo użytkownik może nie widzieć wcześniejszego tekstu. Podaj w nim numer tury i kontekst (rodzaj, obszar).
- Opcję rekomendowaną daj jako pierwszą z dopiskiem „(Recommended)”.
- Odpowiedź „Other” traktuj jako polecenie użytkownika: zinterpretuj ją, a w razie niejasności dopytaj.

## Krok 0: Start i wznowienie

1. Przeczytaj [catalog.md](../catalog.md) i indeks `docs/analizy/README.md` (jeśli istnieje).
2. Jeśli w indeksie są pliki ze statusem `W toku` lub `Wstrzymana`, wywołaj AskUserQuestion (1 pytanie, single):
   - „Wznów: <plik>” (maksymalnie 2–3 najnowsze), „Nowa analiza”.
   - Wznowienie → [handoff.md#wznawianie](handoff.md) → przejdź do kroku 5 („Co dalej?”) z kontekstem pliku.
3. Jeśli indeks nie ma mapy obszarów → [area-discovery.md](area-discovery.md), zapisz mapę w indeksie.

## Krok 1: Rodzaj i obszary (1 wywołanie, 2 pytania)

| Pytanie | multiSelect | Opcje |
|---------|-------------|-------|
| Rodzaj analizy | `false` | Rodzaje `ready` z katalogu. Rodzaje `todo` wymień w treści pytania. |
| Obszary | `true` | Obszary z mapy. Oznacz w `description` te już przeanalizowane danym rodzajem. |

Pomiń pytania, na które odpowiedź przyszła w argumentach wywołania.
Wybrano rodzaj `todo` → zasada 7 z [SKILL.md](../SKILL.md).

## Krok 2: Konfiguracja (1 wywołanie)

Przeczytaj `analyses/<id>/procedure.md` → sekcja „Pytania konfiguracyjne” i zadaj je w jednym wywołaniu (maksymalnie 4 pytania). Jeśli procedura ma pytania zależne od obszaru (np. wybór ścieżki w przepływach), wygeneruj opcje na podstawie kodu obszaru.

## Krok 3: Zapis zakresu

Dla każdego wybranego obszaru utwórz lub otwórz plik `docs/analizy/<prefiks>-<obszar>.md` ([handoff.md](handoff.md)):
- nowy plik: nagłówek z [templates/handoff-header.md](../templates/handoff-header.md),
- dopisz wiersz tury (status `W toku`), decyzję `D#` z wyborami z kroków 1–2 i nagłówek sekcji tury z zakresem,
- zaktualizuj indeks.

Dopiero potem zaczynasz analizę.

## Krok 4: Analiza

1. Wykonaj kroki z `procedure.md` dla wybranych poziomów i sekcji.
2. Zapisuj wynik do pliku wg `template.md` **po każdej sekcji lub obszarze**, a nie dopiero na końcu.
3. Niewiadome → `P#` w nagłówku pliku.
4. Na koniec przejdź `checklist.md`. Niespełnione punkty zapisz w sekcji tury („Checklist: niespełnione”), z powodem.
5. Ustaw status tury `Zakończona`, zaktualizuj „Następny krok” i indeks.

## Krok 5: Podsumowanie i „Co dalej?”

W czacie podaj: plik(i) jako link, 3–5 najważniejszych ustaleń i liczbę otwartych pytań. Potem AskUserQuestion (1 pytanie, single):

| Opcja | Działanie |
|-------|-----------|
| Kolejna tura | Wróć do kroku 1 (nowy rodzaj lub obszar). Bieżące pliki zostają ze statusem `Wstrzymana`. |
| Odpowiem na pytania | Krok 6 |
| Pogłęb obecny zakres | Wróć do kroku 2 dla tego samego rodzaju i obszaru, pokazując tylko niewybrane wcześniej poziomy i sekcje |
| Zakończ analizę | Krok 7 |

## Krok 6: Pytania otwarte

1. Weź otwarte `P#` (maksymalnie 4 na wywołanie). Dla każdego zbuduj pytanie z 2–4 opcjami wynikającymi z kodu (np. „Tak, … / Nie, … / Do decyzji PO”), z krótkim kontekstem w treści pytania.
2. Zapisz odpowiedzi: `P#` → `Odpowiedziane (D#)`, nowe `D#`. Jeśli odpowiedź zmienia ocenę ustalenia `U#`, zaktualizuj jego priorytet lub opis.
3. Gdy pytań jest więcej, kolejna porcja. Na koniec wróć do kroku 5.

## Krok 7: Zakończenie

1. W każdym pliku z tej sesji: status `Wstrzymana` (lub `Zakończona`, jeśli checklista spełniona i użytkownik nie planuje kolejnych tur), „Następny krok”, „Jak wznowić”, decyzja `D#` o zakończeniu.
2. Zaktualizuj indeks.
3. W czacie: lista plików, stan i jak wznowić.
