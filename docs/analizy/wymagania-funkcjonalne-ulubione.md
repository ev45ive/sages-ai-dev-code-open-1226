# Wymagania funkcjonalne: Ulubione

> Plik roboczy i handoff analizy (skill `analiza-aplikacji`).
> Rodzaj: `functional-requirements` · Obszar: `ulubione` · Tryb: auto (szkic z fazy CLOSE `ac-workflow`)
> Rozpoczęto: 2026-12-11 · Ostatnia aktualizacja: 2026-12-11 · Commit: `687c2a8`
> Weryfikacja: statyczna. Zachowanie listy potwierdzono osobno: [dziennik verifiera](../testy-manualne/2026-12-11-ulubione-lista-i1-verifier.md), `e2e/favorites-list.spec.ts`.

## Status i postęp

**Status pliku:** Wstrzymana

| Tura | Zakres | Konfiguracja (poziomy / sekcje) | Status | Data |
|------|--------|----------------------------------|--------|------|
| 1 | Lista ulubionych na koncie | Lista funkcji, reguły, role i dostęp, przypadki brzegowe, śledzenie, luki | Zakończona | 2026-12-11 |

**Następny krok:** odpowiedź na P1, potem tura 2 (serca w katalogu, FR-01…FR-07).

**Jak wznowić:** uruchom `/analiza-aplikacji` i wybierz ten plik.

## Źródła

- Trasa: `/account/favorites` (`app/(shop)/account/favorites/page.tsx`)
- UI: `components/favorites/FavoritesList.tsx`, `app/(shop)/account/layout.tsx`
- Logika: `lib/favorites.ts`, `lib/actions/favorites.ts`, `store/favorites.ts`
- Model: `FavoriteProduct` (`prisma/schema.prisma:86`)

## Decyzje

| # | Data | Decyzja |
|---|------|---------|
| D1 | 2026-12-11 | Zakres: tylko obszar zmieniony w pilocie (lista na koncie). Kryteria akceptacji nie są powielane, źródłem jest [ulubione-lista-ac-v1](../specyfikacje/ulubione-lista-ac-v1/02-kryteria-akceptacji.md). |

## Pytania otwarte

| # | Tura | Pytanie | Do kogo | Status |
|---|------|---------|---------|--------|
| P1 | 1 | Jaki komunikat po nieudanym zapisie ulubionych? (P6 w specyfikacji) | Mateusz Kulesza | Otwarte |

---

## Tura 1: lista ulubionych na koncie

**Zakres:** wyświetlanie, usuwanie, dodawanie do koszyka, przeniesienie ulubionych gościa. Aktorzy: zalogowany, gość (tylko przekierowanie). Poza zakresem: serca w katalogu.

### 1.1 Lista funkcji

| # | Funkcja | Aktor | Gdzie w UI | Punkt wejścia | ID wymagań |
|---|---------|-------|------------|---------------|------------|
| F1 | Lista ulubionych produktów | zalogowany | Moje konto → Ulubione | `getDbFavoriteProducts()` (`lib/actions/favorites.ts`) | FR-08, FR-09 |
| F2 | Usunięcie z ulubionych | zalogowany | serce na liście | `setDbFavorite(id, false)` | FR-10 |
| F3 | Pusta lista z linkiem do sklepu | zalogowany | lista | `FavoritesList.tsx:88-97` | FR-11 |
| F4 | Przeniesienie ulubionych gościa na konto | zalogowany | automatycznie po wejściu na listę | `mergeGuestFavorites()` | FR-05, FR-12 |
| F5 | Dodanie do koszyka z listy | zalogowany | przycisk na karcie | `useCart().addItem()` | FR-13 |

```mermaid
sequenceDiagram
    actor G as Gość
    participant P as proxy.ts
    participant L as Lista ulubionych
    participant A as Server Actions
    G->>P: /account/favorites
    P-->>G: /login?next=/account/favorites
    G->>L: po zalogowaniu
    L->>A: mergeGuestFavorites(ids z localStorage)
    A-->>L: success
    L->>L: czyści ulubione gościa
    L->>A: getDbFavoriteProducts()
    A-->>L: lista z konta razem z przeniesionymi
```

### 1.2 Reguły biznesowe

ID robocze: `ULU-R#`.

| ID | Reguła | Gdzie egzekwowana | Źródło |
|----|--------|-------------------|--------|
| ULU-R1 | Użytkownik widzi tylko własne ulubione. | serwer, `userId` z sesji | `lib/favorites.ts` (`getFavoriteProducts`), `lib/actions/favorites.ts` |
| ULU-R2 | Kolejność: od ostatnio dodanego. | serwer | `lib/favorites.ts` (`createdAt: 'desc'`) |
| ULU-R3 | Produkt jest w ulubionych użytkownika najwyżej raz. | baza | `prisma/schema.prisma` (`@@unique([userId, productId])`) |
| ULU-R4 | Produkt ze stanem 0 zostaje na liście, bez możliwości dodania do koszyka. | klient | `FavoritesList.tsx:139-154` |

### 1.3 Role i dostęp

| Operacja | Gość | Zalogowany | Mechanizm | Źródło |
|----------|------|------------|-----------|--------|
| Otwarcie listy | przekierowanie na logowanie | tak | proxy | `proxy.ts:11-16` |
| Odczyt listy (akcja) | pusta tablica | tak | sesja | `lib/actions/favorites.ts` |
| Usunięcie (akcja) | „Zaloguj się, aby zapisać ulubione.” | tak | sesja | `lib/actions/favorites.ts` |

### 1.4 Przypadki brzegowe

| # | Przypadek | Zachowanie wg kodu | Źródło |
|---|-----------|--------------------|--------|
| 1 | Zapis usunięcia się nie udaje | produkt wraca na swoje miejsce, bez komunikatu | `FavoritesList.tsx:63-85` |
| 2 | Przeniesienie ulubionych gościa się nie udaje | zostają w przeglądarce, lista pokazuje tylko konto | `FavoritesList.tsx:53-55` |
| 3 | Usunięcie ostatniego produktu | od razu pusta lista | `FavoritesList.tsx:88-97` |
| 4 | Ten sam produkt u gościa i na koncie | jeden wpis | `lib/favorites.ts` (`upsert`) |

### 1.5 Macierz śledzenia

| ID | Test E2E | Verifier | Status |
|----|----------|----------|--------|
| FR-08 | FR-08.AC-1…4 | AC-1, AC-3, AC-4 | spełnione |
| FR-09 | FR-09.AC-1 | AC-1 | spełnione |
| FR-10 | FR-10.AC-1…3 | AC-1, AC-3 | spełnione |
| FR-11 | FR-11.AC-1 | AC-1 | spełnione |
| FR-12 | FR-12.AC-1…2 | AC-1 | spełnione |
| FR-13 | FR-13.AC-1 | AC-1 | spełnione |

### 1.6 Ustalenia

| # | Typ | Opis | Źródło | Priorytet |
|---|-----|------|--------|-----------|
| U1 | luka | W katalogu błąd sieci przy zapisie ulubionych nie jest obsłużony: serce zostaje w nowym stanie mimo braku zapisu. Lista ma tę obsługę, katalog nie. Założenie: odtworzone z kodu, nie sprawdzone w przeglądarce. | `hooks/useFavorites.ts:63-69` | Wysoki |
| U2 | luka | Nieudane usunięcie z listy nie daje komunikatu (P1). | `FavoritesList.tsx:77-84` | Średni |
| U3 | dług | Przenoszenie ulubionych gościa jest w dwóch miejscach. Po zalogowaniu na stronę bez karty produktu i bez listy nie wykona się wcale, dopóki użytkownik na taką nie wejdzie. | `hooks/useFavorites.ts:35-52`, `FavoritesList.tsx:41-59` | Średni |
| U4 | dług | Każda karta w katalogu osobno pyta o sesję i ulubione. | `components/products/ProductCard.tsx:29`, `hooks/useFavorites.ts:15-33` | Średni |
| U5 | dług | Karta na liście powiela kod karty z katalogu. | `FavoritesList.tsx:107-157` | Niski |

### 1.7 Checklist: niespełnione

- User stories i AC: świadomie nie powielone (D1).

**Poza zakresem tej tury:** walidacje i komunikaty, serca w katalogu.
