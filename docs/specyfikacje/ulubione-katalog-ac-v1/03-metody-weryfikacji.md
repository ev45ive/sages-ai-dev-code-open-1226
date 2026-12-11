# 3. Metody weryfikacji

Metoda domyślna: manualna (D2). Wyniki z dziennika: [docs/testy-manualne/2026-12-11-ulubione-auto.md](../../testy-manualne/2026-12-11-ulubione-auto.md) (tryb auto, kroki K-1…K-8).

| AC | Metoda | Ostatni wynik | Dowód |
|----|--------|---------------|-------|
| FR-01.AC-1 | manualna | PASS | K-8 (Powerbank: `aria-pressed=true`) |
| FR-01.AC-2 | manualna | nie wykonano | P6 |
| FR-01.AC-3 | manualna | nie wykonano | — |
| FR-02.AC-1 | manualna | CZĘŚCIOWO | K-1, K-4: wypełnione; brak przeładowania jako gość |
| FR-02.AC-2 | manualna | nie wykonano | P5 |
| FR-02.AC-3 | manualna | nie wykonano | — |
| FR-03.AC-1 | manualna | PASS | K-1, screenshot `2026-12-11-ulubione-auto-fr03.png` |
| FR-03.AC-2 | manualna | nie wykonano (częściowo widoczne przed K-1) | snapshot r2 |
| FR-03.AC-3 | manualna | nie wykonano | — |
| FR-04.AC-1 | manualna | PASS | K-2: `aria-pressed=false` |
| FR-04.AC-2 | manualna | nie wykonano | — |
| FR-04.AC-3 | manualna | nie wykonano | — |
| FR-05.AC-1 | manualna | NIEROZSTRZYGNIĘTE | K-7, O-1 w dzienniku |
| FR-05.AC-2 | manualna | nie wykonano | — |
| FR-05.AC-3 | manualna | nie wykonano | — |
| FR-06.AC-1 | manualna | PASS | K-8: koszyk BasicTee ×2 przed i po |
| FR-06.AC-2 | manualna | nie wykonano | — |
| FR-06.AC-3 | manualna | nie wykonano | — |
| FR-07.AC-1 | manualna | CZĘŚCIOWO | K-3: serce `pressed`, badge zostaje; koszyk nie sprawdzony |
| FR-07.AC-2 | manualna | nie wykonano | — |
| FR-07.AC-3 | manualna | nie wykonano | — |

Metoda „mieszana” nie została wybrana (D2), więc wszystkie AC mają metodę manualną. Vitest jest w repo od 2026-12-11. Zmiana metody dla AC z czystą logiką wymaga nowej wersji tego pliku.
