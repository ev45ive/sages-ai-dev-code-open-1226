# Przepływy i scenariusze: Katalog — przeglądanie i filtrowanie

> Plik roboczy i handoff analizy (skill `analiza-aplikacji`).
> Rodzaj: `flow-scenarios` · Obszar: `katalog` · Ścieżka: `przegladanie-filtrowanie` · Tryb: interaktywny
> Rozpoczęto: 2026-12-10 · Ostatnia aktualizacja: 2026-12-10 · Commit: `7c66ccc`
> Weryfikacja: statyczna (kod i konfiguracja, bez uruchamiania aplikacji)

## Status i postęp

**Status pliku:** Wstrzymana

| Tura | Zakres | Konfiguracja (poziomy / sekcje) | Status | Data |
|------|--------|----------------------------------|--------|------|
| 1 | Ścieżka „Przeglądanie i filtrowanie” `/products` | Warstwy: Biznesowa, Diagram sekwencji · Scenariusze: Alternatywne · Dodatkowe: Reguły biznesowe | Zakończona | 2026-12-10 |

**Następny krok:** odpowiedzi na P1–P4; opcjonalnie pogłębienie (Mapa techniczna, Dane i stany, scenariusze „Błędy walidacji” — zwłaszcza U3) albo kolejna ścieżka obszaru: `wyszukiwanie` (KAT-03), `karta-produktu`, `strona-glowna`.

**Jak wznowić:** uruchom `/analiza-aplikacji` i wybierz ten plik albo poproś o kontynuację analizy z tego pliku.

## Źródła

- `app/(shop)/products/page.tsx`
- `components/products/FilterBar.tsx`, `components/products/ProductCard.tsx`
- `lib/products.ts`
- `prisma/schema.prisma` (Category, Product, ProductVariant)

## Decyzje

| # | Data | Decyzja |
|---|------|---------|
| D1 | 2026-12-10 | Tura 1: rodzaj `flow-scenarios`, obszar `katalog`, ścieżka `przegladanie-filtrowanie`. Warstwy: Biznesowa + Diagram sekwencji. Scenariusze: Alternatywne. Dodatkowe: Reguły biznesowe. |
| D2 | 2026-12-10 | Analiza zakończona przez użytkownika po turze 1. Plik wstrzymany: P1–P4 otwarte, pogłębienie i kolejne ścieżki możliwe po wznowieniu. |

## Pytania otwarte

| # | Tura | Pytanie | Do kogo | Status |
|---|------|---------|---------|--------|
| P1 | 1 | Czy „Najnowsze” ma oznaczać datę dodania produktu? Model `Product` nie ma pola daty, sort to `id desc` (U4) | PO | Otwarte |
| P2 | 1 | Czy filtr ceny (`priceMin`/`priceMax`, obsłużony w `lib/products.ts`) ma być dostępny w UI, czy kod jest do usunięcia? (U2) | PO | Otwarte |
| P3 | 1 | Czy istnieje specyfikacja wymagań katalogu (KAT-01…) dla filtrowania, sortowania i paginacji? W kodzie są tylko KAT-03 i KAT-05 | PO / analityk | Otwarte |
| P4 | 1 | Potwierdzić w przeglądarce (Playwright MCP): czy wejście na `/products?page=2` wraca po ~300 ms na stronę 1 i czy wejście na `/products` dodaje wpis historii? Wymaga > 20 produktów w bazie (U1, A8) | Tester | Otwarte |

---

## Tura 1: Biznesowa + Diagram sekwencji / Alternatywne / Reguły biznesowe

### 1.1 Zakres (karta ścieżki)

| Pole | Wartość |
|------|---------|
| Aktor / persona | Klient sklepu — gość lub zalogowany. Strona nie czyta sesji, więc lista jest dla obu taka sama ([app/(shop)/products/page.tsx:15-26](../../app/(shop)/products/page.tsx#L15-L26)) |
| Cel użytkownika | Znaleźć interesujące produkty przez zawężenie listy (kategoria, dostępność) i ułożenie jej (sortowanie) |
| Warunki wstępne | Baza zasiana kategoriami i produktami (seed: 3 kategorie, 12 produktów — [prisma/seed.ts:38-168](../../prisma/seed.ts#L38-L168)) |
| Start → Koniec | Wejście na `/products` → lista produktów spełniających filtry (ewentualnie kolejna strona wyników) |
| Poza zakresem | Wyszukiwanie tekstowe `q` (KAT-03, osobna ścieżka), karta produktu `/products/[slug]`, dodanie do koszyka z karty na liście (obszar `koszyk`), strona główna `/` |

**Punkty wejścia:**

| Punkt | Źródło |
|-------|--------|
| Link „Produkty” w nagłówku | [components/layout/Header.tsx:16](../../components/layout/Header.tsx#L16) |
| „Przeglądaj produkty”, „Zobacz wszystkie produkty →” na stronie głównej | [app/(shop)/page.tsx:14](../../app/(shop)/page.tsx#L14), [:31](../../app/(shop)/page.tsx#L31) |
| Strona (Server Component) `/products?category&sort&inStock&page&q` | [app/(shop)/products/page.tsx:15](../../app/(shop)/products/page.tsx#L15) |
| Filtry (Client Component, `router.push`) | [components/products/FilterBar.tsx:17](../../components/products/FilterBar.tsx#L17) |
| Logika domenowa / zapytania Prisma | [lib/products.ts:17-91](../../lib/products.ts#L17-L91) |
| `proxy.ts` | Nie dotyczy — chroni tylko `/account`, `/checkout` (CLAUDE.md, „Architektura”) |

Brak Server Actions i route handlerów na tej ścieżce — dane ładuje Server Component bezpośrednio z `lib/products.ts`.

### 1.2 Przepływ: widok biznesowy

1. **Nagłówek / strona główna** → użytkownik klika „Produkty” → system otwiera `/products`.
2. **Lista produktów (stan domyślny)** → system pokazuje nagłówek „Produkty”, pasek filtrów (Kategoria: „Wszystkie kategorie”, Sortowanie: „Najnowsze”, Szukaj: puste, „Tylko dostępne”: odznaczone), licznik „Znaleziono N produktów” i siatkę kart (maks. 20 na stronę). Produkty niedostępne są widoczne z plakietką „Niedostępny” zamiast przycisku ([page.tsx:41-60](../../app/(shop)/products/page.tsx#L41-L60), [FilterBar.tsx:75-127](../../components/products/FilterBar.tsx#L75-L127), [ProductCard.tsx:83-87](../../components/products/ProductCard.tsx#L83-L87), [lib/products.ts:15](../../lib/products.ts#L15)).
3. **Wybór kategorii** → użytkownik wybiera kategorię z listy → URL dostaje `category=<slug>`, numer strony jest kasowany, lista i licznik się odświeżają ([FilterBar.tsx:32](../../components/products/FilterBar.tsx#L32), [:43-45](../../components/products/FilterBar.tsx#L43-L45)).
4. **Zmiana sortowania** → wybór jednej z opcji: „Najnowsze”, „Cena: rosnąco”, „Cena: malejąco”, „Nazwa A-Z” → URL `sort=<wartość>`, strona 1 ([FilterBar.tsx:47-49](../../components/products/FilterBar.tsx#L47-L49), [:99-102](../../components/products/FilterBar.tsx#L99-L102)).
5. **„Tylko dostępne”** → zaznaczenie → URL `inStock=1`, lista zawiera tylko produkty ze stanem > 0; odznaczenie usuwa parametr ([FilterBar.tsx:51-53](../../components/products/FilterBar.tsx#L51-L53), [lib/products.ts:53-55](../../lib/products.ts#L53-L55)).
6. **Łączenie filtrów** → każda kolejna zmiana zachowuje pozostałe parametry (kopiuje bieżące `searchParams`), filtry działają łącznie (AND) ([FilterBar.tsx:29-41](../../components/products/FilterBar.tsx#L29-L41), [lib/products.ts:42-63](../../lib/products.ts#L42-L63)).
7. **Paginacja** (gdy wyników > 20) → „← Poprzednia” / „Strona X z Y” / „Następna →”; linki zachowują `category`, `sort`, `q`, `inStock` ([page.tsx:29-37](../../app/(shop)/products/page.tsx#L29-L37), [:62-76](../../app/(shop)/products/page.tsx#L62-L76)).
8. **Koniec ścieżki** → użytkownik widzi zawężoną listę; dalej może przejść do karty produktu (klik w zdjęcie/nazwę — [ProductCard.tsx:50](../../components/products/ProductCard.tsx#L50), [:68](../../components/products/ProductCard.tsx#L68)) — poza zakresem.

### 1.3 Diagram sekwencji

```mermaid
sequenceDiagram
  actor U as Użytkownik
  participant FB as FilterBar (klient)
  participant R as Next router
  participant P as ProductsPage (RSC)
  participant D as lib/products.ts
  participant DB as Prisma / SQLite

  U->>R: GET /products (link w nagłówku)
  R->>P: render(searchParams)
  par równolegle
    P->>D: getCategories()
    D->>DB: category.findMany(orderBy name asc)
  and
    P->>D: getProducts({category, sort, q, page, inStock})
    D->>DB: product.findMany(where, orderBy, skip, take=20)
    D->>DB: product.count(where)
  end
  DB-->>D: items, total
  D-->>P: {items, total, totalPages, hasNext, hasPrev}
  P-->>U: HTML: FilterBar + licznik + karty + paginacja

  Note over FB,R: Po montażu FilterBar: useEffect (debounce 300 ms)<br/>router.push(buildUrl({q})) — kasuje page (patrz U1)

  U->>FB: zmiana kategorii / sortowania / „Tylko dostępne”
  FB->>FB: buildUrl(overrides): kopia searchParams, delete page
  FB->>R: router.push(/products?...)
  R->>P: ponowny render z nowymi searchParams
  P->>D: getCategories() + getProducts(filtry)
  D->>DB: findMany + count
  P-->>U: zaktualizowana lista

  U->>R: klik „Następna →” (Link buildPageUrl)
  R->>P: render(searchParams + page=N)
  P->>D: getProducts({..., page: N})
  D->>DB: findMany(skip=(N-1)*20) + count
  P-->>U: strona N
```

### 1.6 Reguły biznesowe na ścieżce

Weryfikacja statyczna. Ścieżka tylko czyta dane, więc „serwer” = budowa zapytania w `lib/products.ts`, „klient” = UI filtrów.

| ID | Reguła | Klient (plik) | Serwer (plik) | Zgodne? |
|----|--------|---------------|---------------|---------|
| — (brak ID, P3) | Filtr kategorii po `slug`; „Wszystkie kategorie” = brak filtra | [FilterBar.tsx:43-45](../../components/products/FilterBar.tsx#L43-L45), [:79-84](../../components/products/FilterBar.tsx#L79-L84) | [lib/products.ts:44-46](../../lib/products.ts#L44-L46) | Tak |
| — (P3) | „Tylko dostępne” = `stock > 0` | [FilterBar.tsx:51-53](../../components/products/FilterBar.tsx#L51-L53) | [page.tsx:24](../../app/(shop)/products/page.tsx#L24), [lib/products.ts:53-55](../../lib/products.ts#L53-L55) | Tak |
| — (P3) | Sortowanie: `newest` (domyślne) = `id desc`, `price_asc`, `price_desc`, `name_asc` | [FilterBar.tsx:95-102](../../components/products/FilterBar.tsx#L95-L102) | [lib/products.ts:36](../../lib/products.ts#L36), [:65-69](../../lib/products.ts#L65-L69); parametr rzutowany bez walidacji ([page.tsx:21](../../app/(shop)/products/page.tsx#L21)) | Częściowo — nieznana wartość wpada w `id desc` niejawnie; „Najnowsze” bez pola daty (U4, P1) |
| — (P3) | Paginacja: 20 produktów na stronę | — | [lib/products.ts:15](../../lib/products.ts#L15), [:76-77](../../lib/products.ts#L76-L77); `page` bez walidacji ([page.tsx:23](../../app/(shop)/products/page.tsx#L23)) | Częściowo (U3) |
| — (P3) | Zmiana dowolnego filtra wraca na stronę 1 | [FilterBar.tsx:31-32](../../components/products/FilterBar.tsx#L31-L32) | nie dotyczy | Tak, ale reset działa też przy montażu (U1) |
| — (P3) | Filtry łączone koniunkcją (AND) | — | [lib/products.ts:42-63](../../lib/products.ts#L42-L63) | Tak |
| — (P3) | Paginacja zachowuje filtry | — | [page.tsx:29-37](../../app/(shop)/products/page.tsx#L29-L37) | Tak |
| KAT-05 (pośrednio) | Produkt niedostępny jest widoczny na liście, ale bez możliwości dodania | [ProductCard.tsx:83-87](../../components/products/ProductCard.tsx#L83-L87) | [lib/cart.ts:25](../../lib/cart.ts#L25) (odrzucenie przy dodaniu) | Tak |
| — | Filtr ceny `priceMin` / `priceMax` (grosze) | **brak UI** | [lib/products.ts:6-7](../../lib/products.ts#L6-L7), [:47-52](../../lib/products.ts#L47-L52); strona nie przekazuje parametrów ([page.tsx:19-25](../../app/(shop)/products/page.tsx#L19-L25)) | Nie — martwa funkcja (U2, P2) |

Założenie: brak ID wymagań dla filtrowania/sortowania/paginacji oznacza, że nie mają one formalnej specyfikacji w repo (w kodzie występują tylko KAT-03 i KAT-05 — grep `KAT-\d{2}`).

### 1.7 Scenariusze alternatywne

„Oczekiwane” — brak specyfikacji w repo dla większości przypadków (P3); tam, gdzie brak źródła, wpisano „brak specyfikacji”.

| # | Kategoria | Warunek | Oczekiwane (źródło) | Faktyczne wg kodu | Komunikat UI |
|---|-----------|---------|---------------------|-------------------|--------------|
| A1 | Alternatywne | Wejście bez parametrów | Brak specyfikacji | Wszystkie produkty (także niedostępne), sort `id desc`, strona 1 ([page.tsx:19-25](../../app/(shop)/products/page.tsx#L19-L25), [lib/products.ts:36-38](../../lib/products.ts#L36-L38)) | „Znaleziono N produktów” |
| A2 | Alternatywne | Kategoria + „Tylko dostępne” + sort cena | Brak specyfikacji | AND na `category.slug` i `stock > 0`, `orderBy price`, strona 1 ([lib/products.ts:44-55](../../lib/products.ts#L44-L55), [:65-69](../../lib/products.ts#L65-L69)) | jw. |
| A3 | Alternatywne | Powrót do „Wszystkie kategorie” | Brak specyfikacji | Wartość `__all` → usunięcie `category` z URL ([FilterBar.tsx:44](../../components/products/FilterBar.tsx#L44), [:34-35](../../components/products/FilterBar.tsx#L34-L35)) | — |
| A4 | Alternatywne | Gość vs zalogowany | Brak specyfikacji | Identyczna lista — strona i `lib/products.ts` nie czytają sesji | — |
| A5 | Alternatywne | Brak wyników (np. kategoria bez dostępnych produktów + „Tylko dostępne”) | Brak specyfikacji | Pusta lista, brak paginacji ([page.tsx:52-53](../../app/(shop)/products/page.tsx#L52-L53)) | „Brak produktów spełniających kryteria wyszukiwania.” |
| A6 | Alternatywne | Przejście na kolejną stronę (wyników > 20) | Brak specyfikacji | Link z zachowanymi filtrami i `page=N` ([page.tsx:29-37](../../app/(shop)/products/page.tsx#L29-L37)) | „Strona X z Y” |
| A7 | Alternatywne | Dane z seeda (12 produktów) | CLAUDE.md: „`/products` pokazuje 12 produktów” | 12 < 20 → `totalPages = 1`, paginacja się nie renderuje ([page.tsx:62](../../app/(shop)/products/page.tsx#L62)) | „Znaleziono 12 produktów” |
| A8 | Alternatywne | Wejście z linku / odświeżenie z `page=2` (lub dowolnym `page`) | Brak specyfikacji; Założenie: użytkownik zostaje na stronie 2 | Serwer renderuje stronę 2, ale po montażu `FilterBar` efekt z debounce wywołuje `router.push(buildUrl(...))`, które kasuje `page` → powrót na stronę 1 ([FilterBar.tsx:32](../../components/products/FilterBar.tsx#L32), [:55-64](../../components/products/FilterBar.tsx#L55-L64)). Założenie: zachowanie runtime do potwierdzenia (P4) | — |
| A9 | Alternatywne | Przycisk „Wstecz” po zmianie filtrów | Brak specyfikacji | Lista, kategoria i checkbox odtworzone z URL (props). Pole „Szukaj” trzyma lokalny stan z montażu i nie synchronizuje się z URL ([FilterBar.tsx:26](../../components/products/FilterBar.tsx#L26)). Założenie: komponent nie jest montowany ponownie przy zmianie `searchParams` | — |
| A10 | Alternatywne | Link z nieistniejącym slugiem kategorii (np. stary link) | Brak specyfikacji | 0 wyników (A5); `<select>` ma `value` spoza listy opcji. Założenie: przeglądarka pokaże pierwszą opcję „Wszystkie kategorie”, choć filtr działa | „Brak produktów spełniających kryteria wyszukiwania.” |

### 1.10 Ustalenia

| # | Typ | Opis | Źródło | Priorytet |
|---|-----|------|--------|-----------|
| U1 | bug (do potwierdzenia) | Efekt wyszukiwania w `FilterBar` odpala się także przy montażu i robi `router.push` z usuniętym `page`. Skutki: wejście/odświeżenie z `page=N` wraca na stronę 1; każde wejście na `/products` dodaje wpis historii (`/products` → `/products?`). Propozycja: pomijać push, gdy `searchValue` równa się `currentQuery`, i używać `router.replace` dla wyszukiwania | [FilterBar.tsx:32](../../components/products/FilterBar.tsx#L32), [:55-64](../../components/products/FilterBar.tsx#L55-L64) | Wysoki |
| U2 | luka | `getProducts` obsługuje `priceMin`/`priceMax`, ale strona ich nie przekazuje i nie ma UI — martwa funkcja albo niedokończona funkcjonalność | [lib/products.ts:47-52](../../lib/products.ts#L47-L52), [page.tsx:19-25](../../app/(shop)/products/page.tsx#L19-L25) | Średni (zależy od P2) |
| U3 | ryzyko | `page` z URL bez walidacji: `parseInt('abc')` = `NaN`, `page=0` lub ujemne → `skip` = `NaN` / ujemne. Założenie: Prisma rzuci błąd → błąd 500 zamiast strony 1. `page` > `totalPages` → pusty wynik z komunikatem „Brak produktów…” mimo `total > 0` | [page.tsx:23](../../app/(shop)/products/page.tsx#L23), [lib/products.ts:76](../../lib/products.ts#L76) | Średni |
| U4 | dług | „Najnowsze” = `id desc`; `Product` nie ma pola daty utworzenia. Kolejność zależy od formatu `cuid()`. `sort` rzutowany na typ bez walidacji (fallback działa tylko dzięki ternarom) | [lib/products.ts:65-69](../../lib/products.ts#L65-L69), [prisma/schema.prisma:68-81](../../prisma/schema.prisma#L68-L81), [page.tsx:21](../../app/(shop)/products/page.tsx#L21) | Niski |
| U5 | niespójność UI | Pole „Szukaj” nie synchronizuje się z URL po nawigacji wstecz/naprzód (stan `useState` tylko z wartości początkowej) | [FilterBar.tsx:26](../../components/products/FilterBar.tsx#L26) | Niski |
| U6 | niespójność UI | „Znaleziono {N} produktów” — brak odmiany liczebnika („1 produktów”, „3 produktów”) | [page.tsx:51](../../app/(shop)/products/page.tsx#L51) | Niski |
| U7 | brak testu | Brak testów dla `getProducts` (budowa `where`/`orderBy`/paginacja) — naturalny cel testów integracyjnych | CLAUDE.md („W repozytorium nie ma testów”) | Średni |

### 1.11 Checklist: niespełnione

- „Kolejność operacji serwerowych (walidacja, płatność, zapis, efekty uboczne)” — nie dotyczy: ścieżka tylko odczytuje dane.
- „Każdy wybrany typ scenariusza ma wiersz” — spełnione (Alternatywne: A1–A10).
- „Komunikaty UI przytoczone dosłownie” — spełnione dla komunikatów w scenariuszach; pełna sekcja komunikatów nie była wybrana.
- „Diagram zgodny z mapą techniczną” — mapa techniczna niewybrana; diagram zgodny z przepływem biznesowym (kroki 1–7) i punktami wejścia z 1.1.
- Zachowania runtime A8, A9, A10, U3 — tylko „Założenie:” / P4 (weryfikacja statyczna).

**Weryfikacja:** statyczna (kod), bez uruchamiania aplikacji.
**Poza zakresem tej tury:** warstwy „Mapa techniczna”, „Dane i stany”; scenariusze „Błędy walidacji”, „Sesja i dostęp”, „Awarie i wyścigi”; „Komunikaty UI”, „Efekty uboczne”.
