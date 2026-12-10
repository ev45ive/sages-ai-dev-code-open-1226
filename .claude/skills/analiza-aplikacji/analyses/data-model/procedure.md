# Procedura: Model danych

## Metadane

| Pole | Wartość |
|------|---------|
| ID | `data-model` |
| Nazwa | Model danych |
| Perspektywa | techniczna (z warstwą pojęciową dla biznesu) |
| Prefiks pliku | `model-danych` |
| Rodzaj dokumentu | Słownik encji, ERD, opis atrybutów, cykl życia, semantyka |
| Odbiorca | Developer, analityk, tester |

## Cel

Opisać encje obszaru, ich relacje, reguły, stany i znaczenie pól oraz wskazać rozbieżności między schematem a kodem.

## Źródła w repo

| Źródło | Co z niego wyciągnąć |
|--------|----------------------|
| `prisma/schema.prisma` | Modele, pola, typy, `@default`, `@unique`, `@@unique`, relacje, `onDelete`, enumy |
| `lib/validations/*.ts` | Reguły zod (format, długość, zakresy) |
| `lib/*.ts`, `lib/actions/*.ts` | Zapisy i odczyty (`db.<model>.create/update/delete/find*`), transakcje, inwarianty w logice |
| `lib/constants/*.ts` | Limity i reguły (ID wymagań w komentarzach) |
| `prisma/seed.ts` | Przykładowe dane, konwencje ID, wartości graniczne |
| `store/*.ts`, `lib/session*.ts`, cookies, `global` | Stan poza bazą |
| `app/**`, `components/**` | Jak pola są prezentowane i jakie zachowania od nich zależą |

Wyszukiwanie operacji na modelu: Grep `db\.<model>\.` oraz `<model>` w `lib/`, `app/`, `prisma/`.

## Pytania konfiguracyjne (AskUserQuestion)

```yaml
- question: "Model danych (<obszar>): które poziomy modelu opisujemy?"
  header: "Poziomy"
  multiSelect: true
  options:
    - label: "Pojęciowy"
      description: "Słownik encji językiem biznesu, definicje, użycie w aplikacji"
    - label: "Logiczny (ERD)"
      description: "Diagram Mermaid erDiagram: relacje, krotności, opcjonalność"
    - label: "Fizyczny"
      description: "Tabela atrybutów: typy, null, default, unique/index, onDelete"
    - label: "Reguły: DB vs kod"
      description: "Macierz: gdzie egzekwowana jest każda reguła (DB / zod / domena / UI)"
- question: "Model danych (<obszar>): które sekcje dodatkowe uwzględniamy (część 1)?"
  header: "Sekcje 1"
  multiSelect: true
  options:
    - label: "Cykl życia / statusy"
      description: "stateDiagram dla encji ze statusami, kto wyzwala przejścia"
    - label: "Macierz CRUD"
      description: "Które akcje/endpointy tworzą, czytają, zmieniają i usuwają które encje"
    - label: "Spójność i współbieżność"
      description: "Transakcje, wyścigi, kaskady onDelete, idempotencja"
    - label: "Dane wrażliwe / RODO"
      description: "Klasyfikacja PII, hasła i tokeny, retencja, usuwanie"
- question: "Model danych (<obszar>): które sekcje dodatkowe uwzględniamy (część 2)?"
  header: "Sekcje 2"
  multiSelect: true
  options:
    - label: "Semantyka i konwencje"
      description: "Jednostki, daty, snapshoty vs referencje, znaczenie null/default"
    - label: "Stan poza bazą"
      description: "localStorage, cookie, pamięć serwera"
    - label: "Wydajność / indeksy"
      description: "Najczęstsze zapytania, brakujące indeksy na FK, ryzyko N+1"
    - label: "Brak dodatkowych"
      description: "Tylko wybrane poziomy modelu"
```

## Domyślne w trybie auto

- Poziomy: Pojęciowy, Logiczny (ERD), Fizyczny, Reguły: DB vs kod.
- Sekcje: wszystkie z części 1 i 2 (bez „Brak dodatkowych”). Sekcje bez treści (np. brak statusów) oznacz „nie dotyczy” z uzasadnieniem.

## Kroki

| # | Krok | Wynik (sekcja szablonu) | Warunek |
|---|------|-------------------------|---------|
| 1 | Zakres: encje w zakresie, sąsiedzi (tylko referencje), poza zakresem | Zakres | zawsze |
| 2 | Słownik encji: definicja biznesowa, nazwa w kodzie, gdzie używana; encje wyliczane (np. „dostępność”) | Model pojęciowy | Pojęciowy |
| 3 | ERD + tabela relacji (krotność, opcjonalność, `onDelete`) | Model logiczny | Logiczny |
| 4 | Tabela atrybutów per encja | Model fizyczny | Fizyczny |
| 5 | Reguły: dla każdej reguły sprawdź DB / zod / domena / UI, oznacz zgodność | Reguły DB vs kod | Reguły |
| 6 | Statusy i przejścia: kto i gdzie je zmienia. Brak statusów → dostępność/stan wyliczany | Cykl życia | Cykl życia |
| 7 | Grep operacji `db.<model>.*` → macierz operacja × encja | Macierz CRUD | CRUD |
| 8 | Transakcje (`$transaction`), wyścigi (read-then-write), kaskady, podwójne wywołania | Spójność | Spójność |
| 9 | Klasyfikacja pól: PII / sekret / publiczne, ochrona, retencja | Dane wrażliwe | RODO |
| 10 | Jednostki, defaulty, snapshoty, konwencje ID, niespójności seed vs schema | Semantyka | Semantyka |
| 11 | Dane w localStorage, cookie, `global`: klucze, struktura, TTL | Stan poza bazą | Stan poza bazą |
| 12 | Zapytania (`where`, `orderBy`, `include`) vs indeksy, pętle z zapytaniami | Wydajność | Wydajność |
| 13 | Ustalenia `U#`, pytania `P#` | Ustalenia | zawsze |

## Wskazówki i pułapki

- Sprawdź, czy model jest w ogóle używany (Grep poza seedem). Martwe modele to częste ustalenie.
- Sprawdź, czy wartości defaultów wskazują na istniejące dane (np. default FK).
- Sortowanie po `id` przy `cuid()` lub ręcznych ID nie jest chronologiczne.
- Nie czytaj zawartości bazy (`*.db`). Przykłady danych bierz z seeda.
- Zachowanie Prisma lub bazy, którego nie potwierdzisz w dokumentacji (np. domyślny `onDelete`, case sensitivity `contains` w SQLite), oznacz „Założenie:”.
