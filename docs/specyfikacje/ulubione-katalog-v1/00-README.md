# Dodaj produkt do ulubionych (katalog)

| Pole | Wartość |
|------|---------|
| Rodzaj | feature-spec (Specyfikacja funkcji) |
| Slug | ulubione-katalog-v1 |
| Faza | kolejna |
| Status | draft |
| Wersja | v0.1 |
| Właściciel | TBD |
| Źródła wejściowe | opis w rozmowie; analiza kodu (grep w `app/`, `components/`, `lib/`, `hooks/`, `store/`, `prisma/`, `types/`) |
| Ostatnia zmiana | 2026-12-11 |

## Cel (jedno zdanie)

Zalogowany i niezalogowany użytkownik może dodać produkt z katalogu/karty produktu do ulubionych. Szczegóły do ustalenia w sekcjach.

## Decyzje (D#)

| ID | Decyzja | Źródło |
|----|---------|--------|
| D1 | Rodzaj: feature-spec | wybór w rozmowie (AskUserQuestion) |
| D2 | Funkcja: „dodaj produkt do ulubionych” | odpowiedź w rozmowie |
| D3 | Obszar: katalog / karta produktu | odpowiedź w rozmowie |
| D4 | Aktorzy: gość i zalogowany | odpowiedź w rozmowie |
| D5 | Slug: `ulubione-katalog-v1` | wybór w rozmowie (AskUserQuestion) |
| D6 | Pytania konfiguracyjne: „czy są istniejące reguły do zachowania” = Nie | odpowiedź w rozmowie |
| D7 | Typ zmiany: nowa funkcja (kod nie ma ulubionych; wcześniej wybrano „zmiana istniejącej”) | P1, odpowiedź w rozmowie |
| D8 | Przechowywanie: zalogowany na koncie, gość lokalnie w przeglądarce, przeniesienie po zalogowaniu (jak koszyk) | P2, odpowiedź w rozmowie |
| D9 | Karta produktu: ikona serca wypełnia się po dodaniu do ulubionych | P3, odpowiedź w rozmowie |

## Indeks sekcji

| Plik | Status | Wersja | Ostatnia zmiana |
|------|--------|--------|-----------------|
| 01-kontekst-stan-obecny.md | TBD (odłożona, szkic w pliku) | v0.1 | 2026-12-11 |
| 02-zachowanie-docelowe.md | zatwierdzona | v0.2 | 2026-12-11 |
| 03-przeplywy-stany.md | TBD | v0.1 | 2026-12-11 |
| 04-reguly-biznesowe.md | TBD | v0.1 | 2026-12-11 |
| 05-wyjatki-komunikaty.md | TBD | v0.1 | 2026-12-11 |
| 06-kryteria-akceptacji.md | TBD | v0.1 | 2026-12-11 |
| 07-zaleznosci-nfr.md | TBD | v0.1 | 2026-12-11 |

## Wynik checklisty

Braki (v0.1, sesja zakończona po sekcji 01):
- Sekcje 02–07: TBD, brak FR/AC/przepływów (do wypełnienia).
- Sekcja 01: każde zdanie ma źródło `plik:linia` lub grep; odwołania do komponentów tylko w „Stan obecny” (dozwolone).
- Otwarte P#: P3, P4. Założenie niepotwierdzone: A1.
