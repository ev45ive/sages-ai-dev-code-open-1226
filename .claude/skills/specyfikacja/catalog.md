# Katalog rodzajów specyfikacji

Status: `ready` = procedura gotowa, `todo` = wymaga utworzenia procedury ze szkieletu.

| ID | Nazwa | Status | Kiedy używać | Główne sekcje | Wynik |
|----|-------|--------|--------------|---------------|-------|
| `prd-poc` | PRD PoC | ready | Sprawdzenie, czy pomysł da się zrealizować i ma sens; jedna ścieżka end-to-end | cel, persony, zakres, non-goals, FR (MUST), historyjki, AC, założenia, pytania | `docs/specyfikacje/<slug>/` |
| `prd-mvp` | PRD MVP | ready | Najmniejszy produkt do użycia przez realnych użytkowników | jak PoC + metryki, NFR, reguły biznesowe, dane, integracje, fazy dostawy, ryzyka | jw. |
| `feature-spec` | Specyfikacja funkcji | ready | Jedna funkcja w istniejącym obszarze (np. koszyk, checkout) | kontekst, stan obecny (ze źródłem), zachowanie, przepływy, reguły, AC, wyjątki, zależności | jw. |
| `user-stories-ac` | Historyjki + kryteria akceptacji | ready | Lista historyjek dla wybranego obszaru, gotowa do backlogu | obszar, historyjki (US-ID), AC per historyjka (poprawny/błędny/brzegowy), priorytety MoSCoW | jw. |
| `acceptance-criteria` | Kryteria akceptacji dla istniejących FR/BR | ready | Zamiana zatwierdzonych wymagań z innej specyfikacji na sprawdzalne AC z metodą weryfikacji | wejście (źródło), AC `FR-xx.AC-n` (poprawny/błędny/brzegowy), metody weryfikacji, pokrycie | jw. |

## Konwencje identyfikatorów

| Prefiks | Znaczenie | Przykład |
|---------|-----------|----------|
| `FR-` | Wymaganie funkcjonalne | `FR-01` |
| `NFR-` | Wymaganie niefunkcjonalne | `NFR-01` |
| `US-` | Historyjka użytkownika | `US-03` |
| `AC-` | Kryterium akceptacji (w obrębie US) | `US-03.AC-2` |
| `BR-` | Reguła biznesowa | `BR-01` |
| `P#` | Pytanie otwarte | `P3` |
| `D#` | Decyzja | `D2` |

ID są stabilne: po nadaniu nie zmieniamy ich. Usunięte wymaganie oznaczamy jako `[usunięte v0.x]`, nie kasujemy numeru.

## Statusy dokumentu

`draft` → `do przeglądu` → `zatwierdzona` → `wdrożona` → `zweryfikowana`. Zmiana zatwierdzonej specyfikacji wraca do `draft` w nowej wersji.
