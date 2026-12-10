# Wymagania funkcjonalne: Katalog produktów

> Plik roboczy i handoff analizy (skill `analiza-aplikacji`).
> Rodzaj: `functional-requirements` · Obszar: `katalog` · Tryb: interaktywny
> Rozpoczęto: 2026-12-10 · Ostatnia aktualizacja: 2026-12-10 · Commit: `1abba9d`
> Weryfikacja: statyczna (kod i konfiguracja, bez uruchamiania aplikacji)

## Status i postęp

**Status pliku:** Wstrzymana

| Tura | Zakres | Konfiguracja (poziomy / sekcje) | Status | Data |
|------|--------|----------------------------------|--------|------|
| 1 | Katalog: strona główna, lista produktów, szczegóły produktu | Lista funkcji, User stories + AC, Reguły biznesowe, Role i dostęp; AC: lista punktowana | Zakończona | 2026-12-10 |

**Następny krok:** decyzje PO dla P2, P4, P5; opcjonalnie pogłębienie: Walidacje i komunikaty, Przypadki brzegowe, Macierz śledzenia, Luki i niespójności.

**Jak wznowić:** uruchom `/analiza-aplikacji` i wybierz ten plik albo poproś o kontynuację analizy z tego pliku.

## Źródła

- Trasy: `/`, `/products`, `/products/[slug]` (grupa `app/(shop)`)
- Logika: `lib/products.ts`, `components/products/*`
- Model: `Category`, `Product`, `ProductVariant` w `prisma/schema.prisma`
- Powiązana analiza: [przeplyw-katalog-przegladanie-filtrowanie.md](przeplyw-katalog-przegladanie-filtrowanie.md)

## Decyzje

| # | Data | Decyzja |
|---|------|---------|
| D1 | 2026-12-10 | Tura 1: rodzaj `functional-requirements`, obszar `katalog`. Sekcje: Lista funkcji, User stories + AC, Reguły biznesowe, Role i dostęp. Format AC: lista punktowana. Poza zakresem: Walidacje i komunikaty, Przypadki brzegowe, Śledzenie wymagań, Luki i niespójności. |
| D2 | 2026-12-10 | P1: brak oficjalnej listy KAT-xx. Robocze ID KAT-R1…R11 zostają jako baza specyfikacji katalogu. |
| D3 | 2026-12-10 | P3: warianty produktu są w zakresie, do wdrożenia (wyświetlanie, wybór, stan per wariant). U5 → priorytet Wysoki. |
| D4 | 2026-12-10 | P4, P5: użytkownik zostawia otwarte. P2: użytkownik poprosił o wyjaśnienie z kodem i diagramem przed decyzją. |
| D5 | 2026-12-10 | P2 po wyjaśnieniu (U9, U11): decyzja po stronie PO, pytanie pozostaje otwarte. |
| D6 | 2026-12-10 | Użytkownik zakończył sesję po turze 1. Plik wstrzymany: otwarte P2, P4, P5; niewybrane sekcje do ewentualnej tury 2. |

## Pytania otwarte

| # | Tura | Pytanie | Do kogo | Status |
|---|------|---------|---------|--------|
| P1 | 1 | Czy istnieje lista oficjalnych wymagań KAT-xx? W kodzie są tylko KAT-03 i KAT-05 (por. P3 w pliku przepływu) | PO / analityk | Odpowiedziane (D2) |
| P2 | 1 | Jakie jest kryterium „Polecanych produktów”? Dziś: pierwsze 8 dostępnych wg `id` = alfabetycznie po slugu (U9, U11) | PO | Otwarte (D5) |
| P3 | 1 | Czy warianty produktu (`ProductVariant`) są w zakresie — wyświetlanie, wybór, stan per wariant? (U5) | PO | Odpowiedziane (D3) |
| P4 | 1 | Czy wyszukiwanie ma ignorować wielkość liter i polskie znaki? Założenie: SQLite LIKE rozróżnia wielkość liter dla znaków spoza ASCII — do weryfikacji testem | PO / developer | Otwarte |
| P5 | 1 | Czy po dodaniu do koszyka wymagane jest potwierdzenie (komunikat, licznik w nagłówku)? (U4) | PO / UX | Otwarte |

---

## Tura 1: Lista funkcji, user stories, reguły, dostęp

**Zakres:** strona główna (polecane), lista produktów (filtr kategorii, „Tylko dostępne”, sortowanie, wyszukiwanie, paginacja), karta produktu, dodanie do koszyka z katalogu (punkt wejścia — logika koszyka należy do obszaru `koszyk`). Aktorzy: gość, zalogowany klient. Poza zakresem: zarządzanie katalogiem (brak w aplikacji — grep `admin|role` w `app/`, `lib/`, `schema.prisma`, `proxy.ts` trafia tylko w strony auth/workshop), koszyk `/cart`, checkout, filtr ceny (obsłużony w `lib/products.ts`, brak UI — patrz [przeplyw-katalog…](przeplyw-katalog-przegladanie-filtrowanie.md) U2).
**Źródła:** [app/(shop)/page.tsx](../../app/(shop)/page.tsx), [app/(shop)/products/page.tsx](../../app/(shop)/products/page.tsx), [app/(shop)/products/[slug]/page.tsx](../../app/(shop)/products/[slug]/page.tsx), [lib/products.ts](../../lib/products.ts), [components/products/](../../components/products), [hooks/useCart.ts](../../hooks/useCart.ts), [hooks/cart-limit.ts](../../hooks/cart-limit.ts), [lib/actions/cart.ts](../../lib/actions/cart.ts), [lib/cart.ts](../../lib/cart.ts), [proxy.ts](../../proxy.ts), [prisma/schema.prisma:61-90](../../prisma/schema.prisma#L61-L90)

### 1.1 Lista funkcji

| # | Funkcja | Aktor | Gdzie w UI | Punkt wejścia (akcja / API) | ID wymagań |
|---|---------|-------|------------|-----------------------------|------------|
| F1 | Polecane produkty na stronie głównej (max 8) + linki „Przeglądaj produkty”, „Zarejestruj się” | gość, zalogowany | `/` | Server Component → `getFeaturedProducts(8)` ([page.tsx:6](../../app/(shop)/page.tsx#L6), [lib/products.ts:21-28](../../lib/products.ts#L21-L28)) | — |
| F2 | Lista produktów z licznikiem „Znaleziono N produktów” i pustym stanem | gość, zalogowany | `/products`, link „Produkty” w nagłówku ([Header.tsx:16](../../components/layout/Header.tsx#L16)) | `getProducts()`, `getCategories()` ([products/page.tsx:17-26](../../app/(shop)/products/page.tsx#L17-L26)) | — |
| F3 | Filtr kategorii | gość, zalogowany | `/products` → select „Kategoria” | URL `?category=<slug>` ([FilterBar.tsx:43-45](../../components/products/FilterBar.tsx#L43-L45), [lib/products.ts:44-46](../../lib/products.ts#L44-L46)) | — |
| F4 | Filtr „Tylko dostępne” | gość, zalogowany | `/products` → checkbox | URL `?inStock=1` ([FilterBar.tsx:51-53](../../components/products/FilterBar.tsx#L51-L53), [lib/products.ts:53-55](../../lib/products.ts#L53-L55)) | — |
| F5 | Sortowanie (Najnowsze, Cena ↑/↓, Nazwa A-Z) | gość, zalogowany | `/products` → select „Sortowanie” | URL `?sort=` ([FilterBar.tsx:93-103](../../components/products/FilterBar.tsx#L93-L103), [lib/products.ts:65-69](../../lib/products.ts#L65-L69)) | — |
| F6 | Wyszukiwanie po nazwie, opisie, nazwie kategorii | gość, zalogowany | `/products` → pole „Szukaj” | URL `?q=` z debounce 300 ms ([FilterBar.tsx:55-64](../../components/products/FilterBar.tsx#L55-L64), [lib/products.ts:56-63](../../lib/products.ts#L56-L63)) | KAT-03 |
| F7 | Paginacja (20 / strona) | gość, zalogowany | `/products` → „← Poprzednia”, „Następna →” | URL `?page=` ([products/page.tsx:29-37](../../app/(shop)/products/page.tsx#L29-L37), [lib/products.ts:15](../../lib/products.ts#L15)) | — |
| F8 | Karta produktu: kategoria, nazwa, cena, opis, stan magazynowy, zdjęcie, breadcrumb, tytuł strony | gość, zalogowany | `/products/[slug]` | `getProduct(slug)`, `generateMetadata` ([[slug]/page.tsx:8-21](../../app/(shop)/products/[slug]/page.tsx#L8-L21)) | KAT-05 (stan) |
| F9 | Dodanie 1 szt. do koszyka z kafelka produktu | gość, zalogowany | `/`, `/products` → „Dodaj do koszyka” | `useCart.addItem(…, 1)` → gość: store zustand; zalogowany: Server Action `addToDbCart` ([ProductCard.tsx:35-46](../../components/products/ProductCard.tsx#L35-L46), [useCart.ts:87-116](../../hooks/useCart.ts#L87-L116)) | KAT-05, BR-01 |
| F10 | Dodanie wybranej ilości do koszyka z karty produktu | gość, zalogowany | `/products/[slug]` → select „Ilość:” + „Dodaj do koszyka” | j.w. ([AddToCartButton.tsx:31-43](../../components/products/AddToCartButton.tsx#L31-L43)) | KAT-05, BR-01 |

### 1.2 User stories i kryteria akceptacji

#### US-1.1: Polecane produkty na stronie głównej
> Jako odwiedzający chcę zobaczyć polecane produkty na stronie głównej, aby szybko zacząć zakupy. (Założenie: korzyść biznesowa — brak specyfikacji)

- Gdy użytkownik wchodzi na `/`, system pokazuje maksymalnie 8 produktów ze stanem > 0, w kolejności `id` rosnąco. (źródło: [page.tsx:6](../../app/(shop)/page.tsx#L6), [lib/products.ts:21-28](../../lib/products.ts#L21-L28))
- Gdy produkt ma stan 0, nie pojawia się wśród polecanych. (źródło: [lib/products.ts:23](../../lib/products.ts#L23))
- Gdy dostępnych produktów jest 0, sekcja „Polecane produkty” renderuje pustą siatkę, bez komunikatu. (źródło: [page.tsx:24-29](../../app/(shop)/page.tsx#L24-L29))

#### US-1.2: Lista produktów z paginacją
> Jako odwiedzający chcę przeglądać wszystkie produkty, aby wybrać coś do kupienia. (Założenie: korzyść)

- Gdy użytkownik wchodzi na `/products` bez parametrów, system pokazuje do 20 produktów (także niedostępnych), sortowanie „Najnowsze” (`id` malejąco), oraz tekst „Znaleziono {total} produktów”. (źródło: [products/page.tsx:19-25,51](../../app/(shop)/products/page.tsx#L19-L51), [lib/products.ts:15,36,69](../../lib/products.ts#L15-L69))
- Gdy wyników jest więcej niż 20, system pokazuje „Strona {n} z {N}” oraz linki „← Poprzednia” (od strony 2) i „Następna →” (do przedostatniej), zachowując `category`, `sort`, `q`, `inStock`. (źródło: [products/page.tsx:29-37,62-76](../../app/(shop)/products/page.tsx#L29-L76), [lib/products.ts:87-89](../../lib/products.ts#L87-L89))
- Gdy brak wyników, system pokazuje „Brak produktów spełniających kryteria wyszukiwania.” (źródło: [products/page.tsx:52-53](../../app/(shop)/products/page.tsx#L52-L53))
- Gdy `page` jest nieliczbowe, 0 lub ujemne, `skip` wychodzi `NaN`/ujemny. Założenie: Prisma rzuca błąd → błąd strony (szczegóły: [przeplyw-katalog…](przeplyw-katalog-przegladanie-filtrowanie.md) U3). (źródło: [products/page.tsx:23](../../app/(shop)/products/page.tsx#L23), [lib/products.ts:76](../../lib/products.ts#L76))

#### US-1.3: Filtrowanie po kategorii i dostępności
> Jako klient chcę zawęzić listę do kategorii i produktów dostępnych, aby nie przeglądać rzeczy, których nie kupię. (Założenie: korzyść)

- Gdy użytkownik wybiera kategorię, system przechodzi na `/products?category=<slug>` (bez `page`) i pokazuje tylko produkty tej kategorii. (źródło: [FilterBar.tsx:29-45](../../components/products/FilterBar.tsx#L29-L45), [lib/products.ts:44-46](../../lib/products.ts#L44-L46))
- Gdy użytkownik wybiera „Wszystkie kategorie”, parametr `category` jest usuwany. (źródło: [FilterBar.tsx:44,79](../../components/products/FilterBar.tsx#L44-L79))
- Gdy użytkownik zaznacza „Tylko dostępne”, system dodaje `inStock=1` i pokazuje tylko produkty ze stanem > 0; odznaczenie usuwa parametr. (źródło: [FilterBar.tsx:51-53](../../components/products/FilterBar.tsx#L51-L53), [products/page.tsx:24](../../app/(shop)/products/page.tsx#L24), [lib/products.ts:53-55](../../lib/products.ts#L53-L55))
- Gdy `category` w URL to nieistniejący slug, system pokazuje „Znaleziono 0 produktów” i komunikat pustego stanu (bez błędu). (źródło: [lib/products.ts:45](../../lib/products.ts#L45), [products/page.tsx:51-53](../../app/(shop)/products/page.tsx#L51-L53))

#### US-1.4: Sortowanie
> Jako klient chcę sortować produkty po cenie lub nazwie, aby łatwiej porównywać oferty. (Założenie: korzyść)

- Gdy użytkownik wybiera opcję sortowania, system ustawia `sort` (`newest` / `price_asc` / `price_desc` / `name_asc`), resetuje `page` i sortuje odpowiednio po `id desc` / `price asc` / `price desc` / `name asc`. (źródło: [FilterBar.tsx:47-49,99-102](../../components/products/FilterBar.tsx#L47-L102), [lib/products.ts:65-69](../../lib/products.ts#L65-L69))
- Gdy `sort` w URL ma nieznaną wartość, system sortuje jak „Najnowsze” (fallback ternarów). (źródło: [lib/products.ts:65-69](../../lib/products.ts#L65-L69))

#### US-1.5: Wyszukiwanie (KAT-03)
> Jako klient chcę wyszukać produkt po frazie, aby szybko go znaleźć. (Założenie: korzyść)

- Gdy użytkownik wpisuje frazę, po 300 ms bez zmian system ustawia `q` (pusta fraza usuwa parametr) i resetuje `page`. (źródło: [FilterBar.tsx:55-64](../../components/products/FilterBar.tsx#L55-L64))
- Gdy fraza ma ≥ 2 znaki, system zwraca produkty, których nazwa, opis lub nazwa kategorii zawiera frazę. (źródło: [lib/products.ts:56-63](../../lib/products.ts#L56-L63))
- Gdy fraza ma 1 znak, system ignoruje ją bez komunikatu i pokazuje listę jak bez wyszukiwania (parametr `q` zostaje w URL). (źródło: [lib/products.ts:57](../../lib/products.ts#L57))
- Gdy nic nie pasuje, system pokazuje „Brak produktów spełniających kryteria wyszukiwania.” (źródło: [products/page.tsx:52-53](../../app/(shop)/products/page.tsx#L52-L53))
- Założenie: wielkość liter — `contains` w Prisma na SQLite (LIKE) jest niewrażliwy na wielkość liter tylko dla ASCII, więc „ł”/„Ł” itp. mogą nie pasować. Niezweryfikowane (P4).

#### US-1.6: Karta produktu
> Jako klient chcę zobaczyć szczegóły produktu, aby zdecydować o zakupie. (Założenie: korzyść)

- Gdy użytkownik wchodzi na `/products/<slug>` istniejącego produktu, system pokazuje breadcrumb „Strona główna / Produkty / {nazwa}”, kategorię, nazwę, cenę (`formatPrice`, grosze → zł), opis, zdjęcie (lub „Brak zdjęcia” dla pustego `imageUrl`), tytuł strony „{nazwa} | ShopEasy”. (źródło: [[slug]/page.tsx:8-53](../../app/(shop)/products/[slug]/page.tsx#L8-L53))
- Gdy stan > 0, system pokazuje „W magazynie: {stock} szt.” oraz wybór ilości 1…min(10, stock). (źródło: [[slug]/page.tsx:51](../../app/(shop)/products/[slug]/page.tsx#L51), [AddToCartButton.tsx:57](../../components/products/AddToCartButton.tsx#L57))
- Gdy stan = 0, system pokazuje „Produkt niedostępny” oraz „Niedostępny w magazynie” zamiast przycisku (KAT-05). (źródło: [[slug]/page.tsx:51](../../app/(shop)/products/[slug]/page.tsx#L51), [AddToCartButton.tsx:25-29](../../components/products/AddToCartButton.tsx#L25-L29))
- Gdy slug nie istnieje, system zwraca stronę 404 (`notFound()`), tytuł „Produkt nie znaleziony”. (źródło: [[slug]/page.tsx:11,21](../../app/(shop)/products/[slug]/page.tsx#L11-L21))
- Warianty (`ProductVariant`) są pobierane, ale nie są wyświetlane ani wybierane. (źródło: [lib/products.ts:96](../../lib/products.ts#L96), [[slug]/page.tsx](../../app/(shop)/products/[slug]/page.tsx) — brak odwołań do `variants`)

#### US-1.7: Dodanie produktu do koszyka z kafelka (gość i zalogowany)
> Jako klient chcę dodać produkt do koszyka prosto z listy, aby nie wchodzić w szczegóły. (Założenie: korzyść)

- Gdy stan = 0, kafelek pokazuje odznakę „Niedostępny” zamiast przycisku (KAT-05, UI). (źródło: [ProductCard.tsx:83-86](../../components/products/ProductCard.tsx#L83-L86))
- Gdy zalogowany klik „Dodaj do koszyka”, system wywołuje `addToDbCart(id, 1)`; przy sukcesie odświeża koszyk z `GET /api/cart`. (źródło: [useCart.ts:93-97](../../hooks/useCart.ts#L93-L97), [lib/actions/cart.ts:23-30](../../lib/actions/cart.ts#L23-L30))
- Gdy gość klika „Dodaj do koszyka”, system zapisuje pozycję w store zustand (`localStorage`). (źródło: [useCart.ts:100-115](../../hooks/useCart.ts#L100-L115))
- Gdy w koszyku jest już 5 różnych produktów i dodawany jest nowy, system pokazuje „Osiągnięto limit pozycji dla konta standardowego (5). Usuń produkt lub przejdź na konto Premium.” (BR-01; gość: klient, zalogowany: serwer). (źródło: [useCart.ts:101-106](../../hooks/useCart.ts#L101-L106), [lib/cart.ts:47-53](../../lib/cart.ts#L47-L53))
- Gdy suma ilości przekroczyłaby limit, system pokazuje: zalogowany — „Maksymalnie {min(10,stock)} szt. tego produktu (dostępne: {stock}).”; gość — „Maksymalnie 10 szt. tego produktu.” (gość bez uwzględnienia stanu). (źródło: [lib/cart.ts:35-37](../../lib/cart.ts#L35-L37), [lib/constants/cart.ts:23-25](../../lib/constants/cart.ts#L23-L25), [cart-limit.ts:6-8,31-40](../../hooks/cart-limit.ts#L6-L40))
- Gdy zalogowany dodaje produkt ze stanem 0 (np. stan zmienił się po renderze), serwer zwraca „Produkt jest chwilowo niedostępny.” (KAT-05). (źródło: [lib/cart.ts:25-28](../../lib/cart.ts#L25-L28))
- Gdy produkt nie istnieje, serwer zwraca „Produkt nie istnieje.” (źródło: [lib/cart.ts:22-23](../../lib/cart.ts#L22-L23))
- Gdy klient uważa użytkownika za zalogowanego, a sesja wygasła, serwer zwraca „Zaloguj się, aby dodać do koszyka.” i produkt nie trafia do żadnego koszyka. (źródło: [lib/actions/cart.ts:24-25](../../lib/actions/cart.ts#L24-L25), [useCart.ts:42-44](../../hooks/useCart.ts#L42-L44))
- Błąd wyświetla się na kafelku i znika po 3 s. Sukces nie ma komunikatu. (źródło: [ProductCard.tsx:28-33,79-81](../../components/products/ProductCard.tsx#L28-L81))

#### US-1.8: Dodanie wybranej ilości z karty produktu
> Jako klient chcę dodać od razu kilka sztuk produktu, aby nie klikać wielokrotnie. (Założenie: korzyść)

- Gdy użytkownik wybiera ilość (1…min(10, stock)) i klika „Dodaj do koszyka”, system dodaje wybraną ilość wg reguł z US-1.7. (źródło: [AddToCartButton.tsx:31-62](../../components/products/AddToCartButton.tsx#L31-L62))
- Gdy dodanie się nie powiedzie, system pokazuje komunikat błędu pod wyborem ilości (bez automatycznego znikania; czyszczony przy kolejnej próbie). (źródło: [AddToCartButton.tsx:32,65-67](../../components/products/AddToCartButton.tsx#L32-L67))
- Gdy suma (w koszyku + wybrana) przekracza limit, system odrzuca całe dodanie (nie dodaje „do limitu”). (źródło: [lib/cart.ts:35-37](../../lib/cart.ts#L35-L37), [cart-limit.ts:36-39](../../hooks/cart-limit.ts#L36-L39))

### 1.3 Reguły biznesowe

| ID | Reguła (atomowa, testowalna) | Źródło ID (oficjalne / robocze) | Gdzie egzekwowana | Źródło |
|----|------------------------------|---------------------------------|-------------------|--------|
| KAT-03 | Wyszukiwanie dopasowuje frazę do nazwy produktu, opisu lub nazwy kategorii. | oficjalne (komentarz w kodzie) | serwer | [lib/products.ts:56-63](../../lib/products.ts#L56-L63) |
| KAT-03a | Fraza krótsza niż 2 znaki nie filtruje wyników. | oficjalne KAT-03 („min. 2 znaki”) | serwer | [lib/products.ts:57](../../lib/products.ts#L57) |
| KAT-05 | Produktu ze stanem 0 nie można dodać do koszyka. | oficjalne (komentarz) | serwer (zalogowany); dla gościa tylko UI (patrz U2) | [lib/cart.ts:25-28](../../lib/cart.ts#L25-L28), [ProductCard.tsx:83](../../components/products/ProductCard.tsx#L83), [AddToCartButton.tsx:25](../../components/products/AddToCartButton.tsx#L25) |
| BR-01 | Koszyk zawiera maksymalnie 5 różnych produktów. | oficjalne (komentarz, CLAUDE.md) — reguła obszaru `koszyk`, wywoływana z katalogu | serwer + klient (gość) | [lib/cart.ts:13,47-53](../../lib/cart.ts#L13-L53), [useCart.ts:100-106](../../hooks/useCart.ts#L100-L106) |
| KAT-R1 | Lista produktów zawiera także produkty niedostępne (stan 0), chyba że włączono filtr „Tylko dostępne”. | robocze | serwer | [lib/products.ts:53-55](../../lib/products.ts#L53-L55) |
| KAT-R2 | Filtr „Tylko dostępne” zwraca wyłącznie produkty ze stanem > 0. | robocze | serwer | [lib/products.ts:54](../../lib/products.ts#L54) |
| KAT-R3 | Polecane produkty: maksymalnie 8, tylko ze stanem > 0, kolejność `id` rosnąco. | robocze | serwer | [lib/products.ts:21-28](../../lib/products.ts#L21-L28), [page.tsx:6](../../app/(shop)/page.tsx#L6) |
| KAT-R4 | Strona listy zawiera maksymalnie 20 produktów. | robocze | serwer | [lib/products.ts:15,76-77](../../lib/products.ts#L15-L77) |
| KAT-R5 | Domyślne sortowanie to „Najnowsze” = `id` malejąco; nieznana wartość `sort` działa jak domyślna. | robocze | serwer | [lib/products.ts:36,65-69](../../lib/products.ts#L36-L69) |
| KAT-R6 | Filtr kategorii dopasowuje dokładnie po `slug` kategorii. | robocze | serwer | [lib/products.ts:44-46](../../lib/products.ts#L44-L46) |
| KAT-R7 | Każda zmiana filtra, sortowania lub frazy resetuje numer strony. | robocze | klient | [FilterBar.tsx:31-32](../../components/products/FilterBar.tsx#L31-L32) |
| KAT-R8 | Jednorazowo można dodać od 1 do min(10, stan) sztuk produktu. | robocze (zgodne z CLAUDE.md „Max min(10, stock)”) | UI (select) + serwer (zalogowany); gość: limit 10 bez stanu | [AddToCartButton.tsx:57](../../components/products/AddToCartButton.tsx#L57), [lib/cart.ts:35](../../lib/cart.ts#L35), [cart-limit.ts:6-8](../../hooks/cart-limit.ts#L6-L8) |
| KAT-R9 | Łączna ilość produktu w koszyku po dodaniu nie może przekroczyć min(10, stan); przekroczenie odrzuca całe dodanie. | robocze — reguła obszaru `koszyk` | serwer (zalogowany), klient (gość, limit 10) | [lib/cart.ts:35-37](../../lib/cart.ts#L35-L37), [cart-limit.ts:31-40](../../hooks/cart-limit.ts#L31-L40) |
| KAT-R10 | Żądanie karty produktu o nieistniejącym slugu kończy się 404. | robocze | serwer | [[slug]/page.tsx:21](../../app/(shop)/products/[slug]/page.tsx#L21) |
| KAT-R11 | Ceny przechowywane i prezentowane z groszy (Int), formatowane przez `formatPrice`. | robocze | serwer/UI | [schema.prisma:73](../../prisma/schema.prisma#L73), [ProductCard.tsx:76](../../components/products/ProductCard.tsx#L76), CLAUDE.md („Pieniądze”) |

### 1.5 Role i dostęp

| Operacja | Gość | Zalogowany | Mechanizm | Źródło |
|----------|------|------------|-----------|--------|
| Widok `/`, `/products`, `/products/[slug]` | ✅ | ✅ | Brak ochrony — `proxy.ts` chroni tylko `/account`, `/checkout` | [proxy.ts:4,21-23](../../proxy.ts#L4-L23) |
| Filtrowanie, sortowanie, wyszukiwanie, paginacja | ✅ | ✅ | Parametry URL czytane w Server Component | [products/page.tsx:15-26](../../app/(shop)/products/page.tsx#L15-L26) |
| Dodanie do koszyka | ✅ koszyk w `localStorage`, limity tylko po stronie klienta | ✅ Server Action `addToDbCart`, użytkownik z sesji | Rozpoznanie: `GET /api/auth/session` przy montowaniu `useCart` | [useCart.ts:39-47,93-115](../../hooks/useCart.ts#L39-L115), [lib/actions/cart.ts:23-30](../../lib/actions/cart.ts#L23-L30) |
| Wywołanie `addToDbCart` bez sesji | — | błąd „Zaloguj się, aby dodać do koszyka.” | `getSessionUser()` | [lib/actions/cart.ts:24-25](../../lib/actions/cart.ts#L24-L25) |
| Zarządzanie katalogiem (CRUD produktów, kategorii) | ❌ | ❌ | Brak funkcji w aplikacji; dane tylko z seeda | grep `admin\|role`; [prisma/seed.ts](../../prisma/seed.ts) |

### 1.9 Ustalenia

| # | Typ | Opis | Źródło | Priorytet |
|---|-----|------|--------|-----------|
| U1 | ryzyko (wydajność) | Każdy `ProductCard` tworzy własną instancję `useCart` → każdy kafelek wywołuje `GET /api/auth/session`, a dla zalogowanego także `GET /api/cart` i (gdy jest koszyk gościa) `mergeGuestCart`. Do 20 kafelków na stronie = do 20× każde żądanie, równoległe scalanie. Propozycja: jeden provider/store dla stanu sesji i koszyka. | [ProductCard.tsx:26](../../components/products/ProductCard.tsx#L26), [useCart.ts:39-47,64-77](../../hooks/useCart.ts#L39-L77) | Średni |
| U2 | luka (KAT-05, klient ≠ serwer) | Dla gościa KAT-05 i limit min(10, stan) nie są egzekwowane w logice — `addItem` nie sprawdza `stock`, limit gościa to stałe 10. Ochrona tylko przez UI (ukryty przycisk, select). Checkout i tak usuwa/przycina pozycje (CLAUDE.md „Checkout” kroki 2–3), więc skutek to późny komunikat zamiast natychmiastowego. | [useCart.ts:100-115](../../hooks/useCart.ts#L100-L115), [cart-limit.ts:5-8](../../hooks/cart-limit.ts#L5-L8) | Niski |
| U3 | niespójność UI | `loading` z `useCart` to ładowanie koszyka z DB, nie stan dodawania: przycisk pokazuje „Dodawanie…” i jest zablokowany podczas początkowego pobierania koszyka, a w trakcie `addToDbCart` jest aktywny (możliwe podwójne kliknięcie; serwer ogranicza skutki limitami). | [useCart.ts:93-95,158](../../hooks/useCart.ts#L93-L158), [ProductCard.tsx:91-94](../../components/products/ProductCard.tsx#L91-L94) | Niski |
| U4 | luka (brak specyfikacji) | Brak potwierdzenia sukcesu dodania do koszyka (brak komunikatu, brak licznika koszyka w nagłówku). | [ProductCard.tsx:35-46](../../components/products/ProductCard.tsx#L35-L46), [AddToCartButton.tsx:31-43](../../components/products/AddToCartButton.tsx#L31-L43), [Header.tsx](../../components/layout/Header.tsx) (brak `useCart`) | Niski (P5) |
| U5 | luka | Warianty produktu (`ProductVariant`: label, value, stock) są w modelu i są pobierane, ale niewidoczne i niewybieralne; koszyk nie ma pola wariantu. | [schema.prisma:83-90](../../prisma/schema.prisma#L83-L90), [lib/products.ts:96](../../lib/products.ts#L96) | Wysoki (D3: warianty w zakresie, do wdrożenia) |
| U6 | niespójność | Fraza 1-znakowa jest cicho ignorowana — użytkownik widzi pełną listę bez informacji o minimum 2 znaków. | [lib/products.ts:57](../../lib/products.ts#L57) | Niski |
| U7 | niespójność komunikatów | Niedostępność opisana 5 różnymi tekstami: „Niedostępny” (kafelek), „Produkt niedostępny” i „Niedostępny w magazynie” (karta — oba naraz), „Produkt jest chwilowo niedostępny.” (serwer), „Ten produkt nie jest dostępny” (koszyk). | [ProductCard.tsx:85](../../components/products/ProductCard.tsx#L85), [[slug]/page.tsx:51](../../app/(shop)/products/[slug]/page.tsx#L51), [AddToCartButton.tsx:27](../../components/products/AddToCartButton.tsx#L27), [lib/cart.ts:27](../../lib/cart.ts#L27), [cart-messages.ts:5](../../hooks/cart-messages.ts#L5) | Niski |
| U8 | ryzyko | Stan zalogowania ustalany raz przy montowaniu. Po wygaśnięciu sesji (TTL 30 min) dodanie kończy się błędem „Zaloguj się…”, a produkt nie trafia też do koszyka gościa. | [useCart.ts:42-44](../../hooks/useCart.ts#L42-L44), [lib/actions/cart.ts:25](../../lib/actions/cart.ts#L25) | Niski |
| U9 | luka (brak specyfikacji) | „Polecane produkty” = pierwsze 8 dostępnych wg `id` — brak kryterium biznesowego (promowane, bestsellery). Seed nadaje `id = product-<slug>`, więc w praktyce to 8 pierwszych dostępnych alfabetycznie po slugu: donica, ekspres, klawiatura, kurtka, mysz, noże, powerbank, słuchawki. Poza polecanymi zawsze: spodnie, świeca, t-shirt (+ sneakersy, stan 0). | [lib/products.ts:21-28](../../lib/products.ts#L21-L28), [prisma/seed.ts:52-175](../../prisma/seed.ts#L52-L175) | Niski (P2) |
| U11 | niespójność / korekta | Seed ustawia jawne `id: product-<slug>` (nie `cuid()`). Skutki: „Najnowsze” (`id desc`) = alfabetycznie malejąco po slugu (t-shirt, świeca, spodnie, …), a nie wg daty ani kolejności dodania. Produkty dodane poza seedem dostałyby `cuid()` (`c…`) i wmieszały się w kolejność alfabetyczną. Koryguje założenie z [przeplyw-katalog…](przeplyw-katalog-przegladanie-filtrowanie.md) U4 („zależy od formatu cuid”). | [prisma/seed.ts:175](../../prisma/seed.ts#L175), [schema.prisma:69](../../prisma/schema.prisma#L69), [lib/products.ts:26,69](../../lib/products.ts#L26-L69) | Niski |
| U10 | powiązane | Ustalenia z analizy przepływu tego obszaru nadal aktualne dla wymagań: filtr ceny bez UI (U2), brak walidacji `page` (U3), „Najnowsze” = `id desc` (U4), brak testów (U7). | [przeplyw-katalog…](przeplyw-katalog-przegladanie-filtrowanie.md) | — |

### 1.10 Checklist: niespełnione

**Poza zakresem tej tury:** Walidacje i komunikaty (1.4), Przypadki brzegowe (1.6), Macierz śledzenia (1.7), Luki i niespójności (1.8 — częściowo pokryte w Ustaleniach).

| Punkt checklisty | Powód |
|------------------|-------|
| Komunikaty błędów — informacja klient/serwer w osobnej tabeli | Sekcja „Walidacje i komunikaty” niewybrana; komunikaty przytoczone dosłownie w AC z oznaczeniem klient/serwer. |
| Każde ID z kodu obszaru w katalogu reguł | Spełnione dla obszaru (KAT-03, KAT-05, BR-01). ID z innych obszarów (BR-05, BR-06, BR-09, CHK-xx, REG-03, KOS-02) pominięte celowo. |
