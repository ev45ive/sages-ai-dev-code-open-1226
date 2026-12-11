# Checklista: Kryteria akceptacji

## Ogólnie
- [ ] Każde twierdzenie ma źródło (FR/BR, decyzja D#, plik) albo „Założenie:”.
- [ ] Brak szczegółów implementacyjnych (bez nazw komponentów, selektorów, nazw tabel).
- [ ] ID są unikalne i stabilne (`FR-xx.AC-n`); zmiana AC idzie przez nową wersję.

## Sekcje
- [ ] Każdy FR/BR z wejścia ma co najmniej jedno AC (albo wpis w 04-pokrycie).
- [ ] Każde AC ma typ: poprawny, błędny lub brzegowy.
- [ ] Każde AC da się sprawdzić jako tak/nie.
- [ ] Każde AC ma przypisaną metodę weryfikacji w 03.
- [ ] Brak AC bez FR/BR w źródle (w 04 jako luka lub P#).
- [ ] Wariant brzegowy jest, albo brak ma uzasadnienie w tekście.
