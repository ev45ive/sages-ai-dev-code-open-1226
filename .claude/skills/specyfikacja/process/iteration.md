# Iteracja: wersje, changelog, statusy

## Numeracja wersji

| Wersja | Znaczenie |
|--------|-----------|
| `v0.1` | Pierwszy szkic (start lub `auto`) |
| `v0.x` | Kolejne zmiany przed zatwierdzeniem; `x` rośnie przy każdej zmianie zapisanej w pliku |
| `v1.0` | Specyfikacja zatwierdzona do realizacji |
| `v1.x` | Zmiany po zatwierdzeniu (MVP → iteracje) |

Podbij wersję, gdy zmienia się zatwierdzona sekcja, dodajesz/usuwasz FR, AC, US lub zmienia się reguła (BR).

## Wpis w CHANGELOG.md

```markdown
## v0.3 — 2026-12-11
- Zmieniono: FR-02 (limit koszyka z 5 na 7 pozycji) — źródło: D4
- Dodano: US-05, AC US-05.AC-1..3 — źródło: rozmowa, tura 3
- Usunięto: FR-07 [usunięte v0.3] — źródło: P2 rozstrzygnięte jako D5
- Otwarte: P4, P6
```

Każdy wpis ma źródło (D#, P#, plik, tura). Data w formacie ISO.

## Statusy sekcji i dokumentu

Sekcja: `szkic` → `do przeglądu` → `zatwierdzona`. Zmiana zatwierdzonej sekcji → `szkic` w nowej wersji.

Dokument: `draft` → `do przeglądu` → `zatwierdzona` → `wdrożona` → `zweryfikowana` (wg [catalog.md](../catalog.md)).

## Zasady

1. Nie zmieniaj ID wymagań. Usunięte oznaczaj jako `[usunięte vX]`.
2. Zmiana nazwy lub znaczenia wymagania = nowe ID, a stare oznacz jako usunięte.
3. Rozstrzygnięcie `P#` zapisuj jako `D#` z odniesieniem do pytania. `P#` nie kasujesz, zmieniasz status na `rozstrzygnięte → D#`.
4. Każda wersja `v1.0+` ma w `00-README.md` datę i zakres zmian od poprzedniej wersji zatwierdzonej.
