# Procedura: Kontrakty API

## Metadane

| Pole | Wartość |
|------|---------|
| ID | `api-contracts` |
| Nazwa | Kontrakty API |
| Perspektywa | techniczna |
| Prefiks pliku | `api` |
| Rodzaj dokumentu | Specyfikacja API (tabelaryczna, opcjonalnie szkic OpenAPI) |
| Odbiorca | Developer frontend/backend, tester, integrator |

## Cel

Opisać wszystkie serwerowe punkty wejścia obszaru: route handlery REST, Server Actions oraz reguły ochrony tras. Dla każdego: wejście, wyjście, błędy, autoryzacja, efekty uboczne i kto go wywołuje.

## Źródła w repo

| Źródło | Co z niego wyciągnąć |
|--------|----------------------|
| `app/api/**/route.ts` | Metody HTTP (`export async function GET/POST/...`), parsowanie body i query, `NextResponse`/`Response` ze statusami |
| `lib/actions/*.ts` (`'use server'`) | Sygnatury akcji, typ zwracany (`{ error }` / dane), `revalidatePath`, `redirect` |
| `lib/validations/*.ts` | Schematy zod wejścia |
| `proxy.ts` | `matcher`, przekierowania, wymagania sesji |
| `lib/session*.ts` | Jak odczytywany jest użytkownik, cookie |
| `hooks/**`, `components/**`, `app/**` | Wywołujący: `fetch('/api/...')`, import akcji |
| `lib/*.ts` | Delegacja do logiki domenowej, efekty uboczne |

Wyszukiwanie: Glob `app/api/**/route.ts`, Grep `'use server'`, Grep `fetch\(['\"\`]/api/` oraz importy z `@/lib/actions/`.

## Pytania konfiguracyjne (AskUserQuestion)

```yaml
- question: "Kontrakty API (<obszar>): jakie punkty wejścia obejmujemy?"
  header: "Wejścia"
  multiSelect: true
  options:
    - label: "Route handlery REST"
      description: "app/api/**/route.ts: metody, ścieżki, statusy"
    - label: "Server Actions"
      description: "lib/actions/*.ts: sygnatury, wynik, revalidate/redirect"
    - label: "Ochrona tras"
      description: "proxy.ts: matcher, przekierowania, wymagania sesji"
- question: "Kontrakty API (<obszar>): jakie aspekty opisujemy dla każdego wejścia?"
  header: "Aspekty"
  multiSelect: true
  options:
    - label: "Wejście / wyjście"
      description: "Parametry, body, schemat zod, kształt odpowiedzi, przykłady"
    - label: "Błędy"
      description: "Statusy HTTP / pola error, komunikaty dosłownie, warunki"
    - label: "Autoryzacja"
      description: "Wymagana sesja, skąd userId, co przy braku sesji"
    - label: "Efekty uboczne"
      description: "Zapisy DB, maile, płatności, revalidate, cookie"
- question: "Kontrakty API (<obszar>): co jeszcze uwzględnić?"
  header: "Dodatkowe"
  multiSelect: true
  options:
    - label: "Mapa wywołań"
      description: "Kto wywołuje dany endpoint/akcję (komponent, hook)"
    - label: "Idempotencja"
      description: "Skutki powtórzenia wywołania, podwójny submit"
    - label: "Szkic OpenAPI"
      description: "YAML OpenAPI 3 dla route handlerów (bez Server Actions)"
    - label: "Brak dodatkowych"
      description: "Tylko wybrane aspekty"
```

## Domyślne w trybie auto

- Wejścia: wszystkie 3. Aspekty: wszystkie 4. Dodatkowe: Mapa wywołań, Idempotencja (bez szkicu OpenAPI).

## Kroki

| # | Krok | Wynik (sekcja szablonu) | Warunek |
|---|------|-------------------------|---------|
| 1 | Inwentarz wejść obszaru (endpointy, akcje, reguły proxy) | Inwentarz | zawsze |
| 2 | Dla każdego wejścia: sygnatura, walidacja (zod / ręczna), odpowiedź | Karta wejścia: we/wy | Wejście / wyjście |
| 3 | Wszystkie gałęzie błędów: status/pole error, komunikat, warunek | Karta wejścia: błędy | Błędy |
| 4 | Odczyt sesji, źródło `userId`, zachowanie przy braku sesji, granica akcja ↔ domena | Karta wejścia: autoryzacja | Autoryzacja |
| 5 | Zapisy, wywołania usług, revalidate, cookie (w kolejności) | Karta wejścia: efekty | Efekty uboczne |
| 6 | Grep wywołujących | Mapa wywołań | Mapa wywołań |
| 7 | Analiza powtórzeń (upsert vs create, unique, sprawdzenia stanu) | Idempotencja | Idempotencja |
| 8 | YAML OpenAPI dla route handlerów | Szkic OpenAPI | Szkic OpenAPI |
| 9 | Ustalenia `U#`, pytania `P#` | Ustalenia | zawsze |

## Wskazówki i pułapki

- Server Actions to publiczne endpointy POST. Sprawdź, czy każda akcja sama odczytuje użytkownika z sesji, a nie przyjmuje `userId` z argumentu.
- Moduły domenowe przyjmujące `userId` nie mogą mieć `'use server'` (zasada architektury z CLAUDE.md). Naruszenie to ustalenie o wysokim priorytecie.
- Niespójny format błędów (raz `{ error }`, raz `throw`, raz status HTTP) to ustalenie.
- Endpointy tylko dla trybu warsztatowego lub debug (np. zależne od `WORKSHOP_MODE`) oznacz osobno.
- Nie czytaj wartości z `.env*`. Opisuj tylko nazwy zmiennych, od których zależy zachowanie.
