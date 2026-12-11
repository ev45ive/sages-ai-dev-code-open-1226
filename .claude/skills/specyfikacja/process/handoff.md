# Handoff: struktura plików i wznawianie

## Struktura katalogu

```
docs/specyfikacje/<slug>/
├── 00-README.md      ← nagłówek: rodzaj, status, wersja, właściciel, decyzje D#, indeks sekcji
├── 01-…md … 0N-…md   ← sekcje wg template.md rodzaju (numeracja z template.md)
├── pytania.md        ← P# otwarte/rozstrzygnięte, D# decyzje, Założenia
└── CHANGELOG.md      ← wpisy wersji
```

Slug: małe litery, cyfry, myślniki (`koszyk-v1`, `checkout-mvp`). Nie zmieniaj sluga po utworzeniu.

## Nazwy sekcji

Numer z `template.md` + krótka nazwa: `01-cel-kontekst.md`, `02-persony.md`, `03-zakres.md`. Jeden plik na sekcję.

## Indeks w 00-README.md

Tabela sekcji z kolumnami: plik, status, wersja, ostatnia zmiana. Aktualizuj po każdej turze.

## Wznawianie

1. Wczytaj `00-README.md`: rodzaj, status, wersja, indeks.
2. Wczytaj `pytania.md` i `CHANGELOG.md` (ostatni wpis).
3. Pokaż użytkownikowi: co jest zatwierdzone, co w szkicu, ile `P#` otwartych.
4. Zaproponuj następną sekcję wg indeksu (pierwsza `szkic`/`TBD`).

Nie zaczynaj od nowa i nie nadpisuj zatwierdzonych sekcji.

## Zapis

- Zapisuj po każdej turze, nie na końcu.
- Przy zmianie pliku aktualizuj jednocześnie indeks w `00-README.md` i wpis w `CHANGELOG.md`.
