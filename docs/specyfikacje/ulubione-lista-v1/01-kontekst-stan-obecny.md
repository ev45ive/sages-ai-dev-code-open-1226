# 1. Kontekst i stan obecny (AS-IS)

- Obszar: konto użytkownika.
- Cel funkcji: jedno miejsce z ulubionymi produktami.
- Stan obecny:
  - Menu konta ma trzy pozycje: Profil, Historia zamówień, Program lojalnościowy (źródło: `app/(shop)/account/layout.tsx:19-23`).
  - Ulubione zalogowanego są zapisane na koncie razem z datą dodania (źródło: `prisma/schema.prisma:86`). W UI widać je tylko jako serca na kartach produktów (źródło: `components/products/ProductCard.tsx:54-65`).
  - Wejście na adres konta bez logowania przekierowuje na logowanie z powrotem do tego adresu (źródło: `proxy.ts:11-16`, `app/(auth)/login/page.tsx:14,35`).
  - Ulubione gościa są przenoszone na konto dopiero wtedy, gdy na stronie jest co najmniej jedna karta produktu (źródło: `hooks/useFavorites.ts:35-52`, używany tylko w `components/products/ProductCard.tsx:29`).
- Czego brakuje: widoku listy i wejścia do niego z konta.
