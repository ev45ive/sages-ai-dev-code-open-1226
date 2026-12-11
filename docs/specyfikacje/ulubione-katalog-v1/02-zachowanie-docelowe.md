# 2. Zachowanie docelowe (TO-BE) — status: zatwierdzona (v0.2, 2026-12-11)

| ID | Wymaganie | Priorytet | Źródło |
|----|-----------|-----------|--------|
| FR-01 | Zalogowany użytkownik może dodać produkt do ulubionych z karty produktu w katalogu. | MUST | D2, D3, D4 |
| FR-02 | Gość (niezalogowany) może dodać produkt do ulubionych z karty produktu w katalogu. Zapis jest lokalny w przeglądarce. | MUST | D2, D3, D4, D8 |
| FR-03 | Po dodaniu produktu do ulubionych ikona serca na karcie wypełnia się. | MUST | D9 |
| FR-04 | Ponowne kliknięcie serca usuwa produkt z ulubionych (ikona wraca do stanu pustego). | MUST | Założenie: A2 |
| FR-05 | Po zalogowaniu ulubione zapisane lokalnie przez gościa są przeniesione na konto (scalenie, jak koszyk). | MUST | D8 |
| FR-06 | Ulubione są niezależne od koszyka: dodanie lub usunięcie ulubionego nie zmienia koszyka i odwrotnie. | MUST | Założenie: A1 |
| FR-07 | Produkt ze stanem 0 można dodać do ulubionych (widoczny jako „Niedostępny”, bez wpływu na koszyk). | SHOULD | Założenie: A3 |
| FR-08 | Stan ulubionych poza katalogiem (np. strona konta, karta produktu na stronie produktu) — nieokreślone. | — | P4 (TBD) |

## Założenia do potwierdzenia

- **A1** — ulubione osobne od koszyka. Potwierdzone przy zatwierdzeniu sekcji 02.
- **A2** — przełącznik (ponowne kliknięcie usuwa). Potwierdzone przy zatwierdzeniu sekcji 02.
- **A3** — produkt ze stanem 0 może być w ulubionych, bez kupowania. Potwierdzone przy zatwierdzeniu sekcji 02.

## Otwarte

- P4 — widoczność ulubionych poza katalogiem: odłożone, poza zakresem tej wersji do czasu decyzji.
