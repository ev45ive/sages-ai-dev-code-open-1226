# sages-ai-dev-code-open-1226

Demo sklepu internetowego **ShopEasy** oparty o Next.js 16, React 19, Prisma 7 i SQLite.

## Wymagania

- Node.js 24 i npm 11 (używane podczas przygotowania projektu)
- Windows, macOS lub Linux

## 1. Instalacja i konfiguracja (jedna komenda)

```bash
npm run setup
```

Skrypt `scripts/setup.mjs` jest idempotentny. Wykonuje kolejno:

1. `npm install` — tylko gdy zmieniły się `package.json` lub `package-lock.json`.
2. Tworzy `.env` z `.env.example` i generuje `SESSION_SECRET` — tylko gdy brak lub jest krótszy niż 32 znaki.
3. `prisma generate` — tylko gdy zmienił się `prisma/schema.prisma` lub klient nie istnieje.
4. `prisma db push` — tylko gdy brak pliku `workshop.db` lub zmienił się schemat.
5. `npm run seed` — tylko gdy baza nie zawiera produktów.

Stan zapisywany jest w `node_modules/.setup-state.json`. Kolejne uruchomienia pomijają kroki bez zmian.

Flagi:
- `npm run setup -- --force` — wykonuje kroki install / generate / db push od nowa (nie usuwa danych).
- `npm run setup -- --reseed` — czyści bazę i ponownie ją zasiewa. **Usuwa zamówienia, koszyki i użytkowników.**

`WORKSHOP_MODE="true"` w `.env` jest wymagane przez seed. Konto testowe z seeda: `test@shopeasy.pl` / `Test1234!`.

Ręczne odpowiedniki (gdyby było potrzebne):

```bash
cp .env.example .env
npx prisma generate
npx prisma db push
npm run seed
```

## 3. Uruchomienie deweloperskie

```bash
npm run dev
```

Aplikacja działa pod adresem [http://localhost:3000](http://localhost:3000).

## 4. Build i uruchomienie produkcyjne

```bash
npm run build
npm run start
```

## 5. Weryfikacja

1. Otwórz [http://localhost:3000](http://localhost:3000). Strona główna pokazuje sekcję „Polecane produkty”.
2. Otwórz [http://localhost:3000/products](http://localhost:3000/products). Lista powinna zawierać 12 produktów; „Sneakersy UrbanRun Pro” jest oznaczone jako niedostępne.
3. Kliknij „Dodaj do koszyka” przy dowolnym dostępnym produkcie, a potem wejdź na [http://localhost:3000/cart](http://localhost:3000/cart). Koszyk powinien pokazać dodany produkt.

## Skrypty

| Skrypt | Opis |
| --- | --- |
| `npm run dev` | Serwer deweloperski (`next dev`) |
| `npm run build` | Build produkcyjny |
| `npm run start` | Uruchomienie zbudowanej aplikacji |
| `npm run seed` | Wypełnienie bazy danymi testowymi |
| `npm run lint` | ESLint |
| `npm run typecheck` | Sprawdzenie typów TypeScript |
