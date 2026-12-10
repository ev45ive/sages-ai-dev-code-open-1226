# Checklist: Model danych

## Wspólne

- [ ] Każdy fakt ma źródło (`plik:linia` lub komenda). Przypuszczenia oznaczone „Założenie:”.
- [ ] AS-IS oddzielone od propozycji (propozycje tylko w Ustaleniach).
- [ ] Niewiadome zapisane jako `P#` z adresatem.
- [ ] Nagłówek pliku zaktualizowany (postęp, decyzje, następny krok, commit), indeks zaktualizowany.
- [ ] Brak dostępu do `docs/ai-sessions/`, wartości `.env*` i danych z `*.db`.

## Specyficzne

- [ ] Każda encja w zakresie ma definicję biznesową, a nie tylko nazwę z kodu.
- [ ] Sprawdzono, czy każda encja jest faktycznie używana poza seedem.
- [ ] Każda relacja ma krotność, opcjonalność i zachowanie przy usuwaniu (`onDelete` lub „Założenie: domyślne”).
- [ ] Liczby mają jednostki (grosze, sztuki, ms).
- [ ] Defaulty sprawdzone pod kątem sensu (np. default FK wskazuje istniejący rekord).
- [ ] Reguły z kodu (zod, domena, ID wymagań) powiązane z polami. Rozbieżności klient ↔ serwer ↔ DB wypisane.
- [ ] Stany i statusy: dla każdego przejścia wskazano, kto i gdzie je wyzwala, albo zaznaczono brak mechanizmu.
- [ ] Diagramy Mermaid mają poprawną składnię (`erDiagram`, `stateDiagram-v2`).

## Antywzorce

- Przepisanie schematu bez znaczenia biznesowego.
- Pominięcie reguł żyjących tylko w kodzie.
- Pominięcie stanu poza bazą.
- Mieszanie stanu obecnego z propozycją zmian schematu.
