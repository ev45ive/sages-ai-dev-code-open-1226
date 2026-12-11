# Pytania, decyzje i założenia

## Pytania otwarte (P#)

| ID | Pytanie | Dotyczy | Właściciel | Status |
|----|---------|---------|------------|--------|
| P4 | Czy stan ulubionych ma być widoczny poza katalogiem (np. strona konta)? | 01, 02 | Mateusz Kulesza | odłożone (TBD) |

## Rozstrzygnięte (P# → D#)

| P# | Odpowiedź | D# |
|----|-----------|----|
| P1 | Nowa funkcja (kod nie ma ulubionych; jedyne trafienie grep to tekst w `app/(shop)/page.tsx:12`) | D7 |
| P2 | Zalogowany: na koncie. Gość: lokalnie w przeglądarce, przeniesienie po zalogowaniu (jak koszyk) | D8 |
| P3 | Tak: ikona serca wypełnia się po dodaniu do ulubionych | D9 |

## Decyzje (D#)

| ID | Decyzja | Data | Źródło |
|----|---------|------|--------|
| D1 | Rodzaj: feature-spec | 2026-12-11 | wybór w rozmowie |
| D2 | Funkcja: „dodaj produkt do ulubionych” | 2026-12-11 | odpowiedź w rozmowie |
| D3 | Obszar: katalog / karta produktu | 2026-12-11 | odpowiedź w rozmowie |
| D4 | Aktorzy: gość i zalogowany | 2026-12-11 | odpowiedź w rozmowie |
| D5 | Slug: `ulubione-katalog-v1` | 2026-12-11 | wybór w rozmowie |
| D6 | Brak istniejących reguł do zachowania | 2026-12-11 | odpowiedź w rozmowie |
| D7 | Typ zmiany: nowa funkcja (zamiast „zmiana istniejącej”) | 2026-12-11 | P1, odpowiedź w rozmowie |
| D8 | Przechowywanie: zalogowany na koncie, gość lokalnie, przeniesienie po zalogowaniu (jak koszyk) | 2026-12-11 | P2, odpowiedź w rozmowie |
| D9 | Karta produktu: ikona serca wypełnia się po dodaniu do ulubionych | 2026-12-11 | P3, odpowiedź w rozmowie |

## Założenia

Każde założenie musi mieć plan weryfikacji (kto i kiedy potwierdzi).

| ID | Założenie | Plan weryfikacji | Status |
|----|-----------|------------------|--------|
| A1 | Założenie: ulubione są osobne od koszyka (nie są nim ani jego statusem). | Mateusz Kulesza, przy sekcji 02 | niepotwierdzone |
