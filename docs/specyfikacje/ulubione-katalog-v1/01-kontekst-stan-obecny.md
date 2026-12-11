# 1. Kontekst i stan obecny (AS-IS)

- Obszar: katalog / karta produktu (D3).
- Cel funkcji: użytkownik (gość lub zalogowany) może dodać produkt do ulubionych bezpośrednio z katalogu lub karty produktu (D2, D4).
- Stan obecny:
  - Karta produktu w katalogu ma tylko przycisk „Dodaj do koszyka” i link do strony produktu (źródło: `components/products/ProductCard.tsx:83-96`). Brak przycisku ulubionych.
  - Gdy stan = 0, karta pokazuje badge „Niedostępny” zamiast przycisku (źródło: `components/products/ProductCard.tsx:83-86`).
  - Strona produktu ma komponent z wyborem ilości i przyciskiem „Dodaj do koszyka”, bez ulubionych (źródło: `components/products/AddToCartButton.tsx:45-76`).
  - W kodzie (`app/`, `components/`, `lib/`, `hooks/`, `store/`, `prisma/`, `types/`) nie ma funkcji ulubionych ani wishlisty (źródło: grep, wynik bez trafień poza tekstem `app/(shop)/page.tsx:12`).
- Czego brakuje:
  - Miejsce przechowywania ulubionych (konto użytkownika vs. lokalnie dla gościa) (P2).
  - Czy ulubione są niezależne od koszyka (A1).
  - Czy po dodaniu produktu do ulubionych karta zmienia wygląd (P3).
  - Czy stan ulubionych jest widoczny gdziekolwiek poza katalogiem (P4).

Założenie: ulubione są w pełni osobne od koszyka, nie są jego statusem ani kopią (A1, do potwierdzenia przy sekcji 02).
