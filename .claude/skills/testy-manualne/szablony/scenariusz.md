# Scenariusz: <ID> <tytuł>

> Written for: tester manualny ShopEasy (scenariusz do powtórzenia).

| Pole | Wartość |
|------|---------|
| ID | <np. SC-KOSZYK-01> |
| Źródło | <nazwa sesji, zdarzenia trackera seq> |
| Obszar | <np. koszyk, logowanie, checkout> |
| Reguła biznesowa | <np. BR-01: max 5 różnych produktów> lub brak |
| Priorytet | <wysoki / średni / niski> |

## Warunki wstępne

- <np. aplikacja działa na http://localhost:3000>
- <np. koszyk pusty, użytkownik zalogowany na konto testowe (dane wg CLAUDE.md)>

## Dane

| Dane | Wartość |
|------|---------|
| <np. produkt> | <nazwa, cena> |

## Kroki

| # | Działanie | Oczekiwany wynik | Wynik z sesji |
|---|-----------|------------------|---------------|
| 1 | <np. kliknij „+” przy produkcie w koszyku> | <np. ilość 2, POST /api/cart 200> | <OK / Błąd, seq> |

## Kryteria zaliczenia

- [ ] <warunek 1>
- [ ] <warunek 2>

## Uwagi

- <np. zdarzenia z trackera sprzed wersji 2 nie zawierają selektorów>
