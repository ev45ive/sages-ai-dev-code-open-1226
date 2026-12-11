# Szablon: plik wyjaśnienia (tymczasowy)

Tworzony tylko na żądanie użytkownika („Pokaż wyjaśnienie”) przed zatwierdzeniem sekcji. Zapisuj w katalogu tymczasowym (scratchpad). Usuwany po podjęciu decyzji. Język: polski.

```markdown
# <Sekcja N> — co zatwierdzasz (<slug>)

Plik specyfikacji: `docs/specyfikacje/<slug>/<plik sekcji>` (wersja vX.Y)

## 1. O co chodzi
2–3 zdania: co użytkownik widzi i robi; czego dotyczy sekcja.

## 2. Stan obecny (źródło)
- `plik:linia` — co tam jest

## 3. Wymagania / zmiany
| ID | Wymaganie | Priorytet | Źródło |
|----|-----------|-----------|--------|

## 4. Diagram
```mermaid
stateDiagram-v2
    ...
```

## 5. Decyzje do podjęcia
| Pytanie (A# / D# / P#) | Propozycja | Uzasadnienie |
|------------------------|------------|--------------|

## 6. Co zatwierdzasz
- Zatwierdź: ...
- Popraw: wskaż, które A# / D# zmienić
- Odłóż: sekcja zostaje TBD
```

Zasady:
- Każde twierdzenie o kodzie ma `plik:linia` albo wynik grepa.
- Założenia oznaczone „Założenie: …” i ID (A#).
- Tylko to, co potrzebne do decyzji; bez powtarzania całej sekcji.
