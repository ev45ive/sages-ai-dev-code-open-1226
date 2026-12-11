# 2. Zachowanie docelowe (TO-BE)

Numeracja FR jest wspólna z [ulubione-katalog-v1](../ulubione-katalog-v1/02-zachowanie-docelowe.md). FR-08 uszczegóławia tamten wpis, FR-09 i dalsze są nowe.

| ID | Wymaganie | Priorytet | Źródło |
|----|-----------|-----------|--------|
| FR-08 | Zalogowany użytkownik ma na koncie stronę „Ulubione” ze wszystkimi swoimi ulubionymi produktami, od ostatnio dodanego. | MUST | D1; Założenie: A1, A2 |
| FR-09 | Menu konta zawiera pozycję „Ulubione”. | MUST | D1 |
| FR-10 | Kliknięcie serca na liście usuwa produkt z ulubionych i z listy. | MUST | FR-04; Założenie: A3 |
| FR-11 | Pusta lista pokazuje komunikat i link do katalogu. | SHOULD | Założenie: A4 (wzorzec: Historia zamówień) |
| FR-12 | Gość otwierający listę trafia na logowanie, a po nim na listę, która zawiera też ulubione przeniesione z przeglądarki. | MUST | FR-05, `proxy.ts:11-16`; Założenie: A5 |
| FR-13 | Produkt dostępny można dodać do koszyka prosto z listy. Pozostaje on w ulubionych. | SHOULD | FR-06; Założenie: A6 |

## Poza zakresem

- Serce na stronie produktu (P7), licznik ulubionych w nagłówku, lista dla gościa, stronicowanie listy.
