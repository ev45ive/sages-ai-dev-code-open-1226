# sages-ai-dev-code-open-1226

Demo sklepu internetowego **ShopEasy** oparty o Next.js 16, React 19, Prisma 7 i SQLite.

## Wymagania

- Node.js 24 i npm 11 (używane podczas przygotowania projektu)
- Windows, macOS lub Linux

## 1. Instalacja

```bash
npm install
```

Skopiuj plik konfiguracyjny i ustaw sekret sesji:

```bash
cp .env.example .env
```

W `.env` ustaw `SESSION_SECRET` na losowy ciąg co najmniej 32 znaków, np.:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Pozostałe zmienne (`WORKSHOP_MODE`, `DATABASE_URL`, `PAYMENT_MOCK_MODE`, `PAYMENT_TIMEOUT_MS`) zostaw z `.env.example`. `WORKSHOP_MODE="true"` jest wymagane przez seed.

## 2. Baza danych

```bash
npx prisma generate
npx prisma db push
npm run seed
```

- `prisma generate` generuje klienta Prisma. Bez tego seed się nie uruchomi.
- `prisma db push` tworzy plik `workshop.db` w katalogu głównym (repo nie zawiera migracji).
- `npm run seed` wypełnia bazę kategoriami, produktami i kontem testowym `test@shopeasy.pl` / `Test1234!`.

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
