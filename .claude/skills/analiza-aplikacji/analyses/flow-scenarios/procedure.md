# Procedura: Przepływy i scenariusze

## Metadane

| Pole | Wartość |
|------|---------|
| ID | `flow-scenarios` |
| Nazwa | Przepływy i scenariusze |
| Perspektywa | biznesowa + techniczna |
| Prefiks pliku | `przeplyw` (pliki: `docs/analizy/przeplyw-<obszar>-<sciezka>.md`) |
| Rodzaj dokumentu | Analiza przepływu AS-IS, diagram sekwencji, tabela scenariuszy |
| Odbiorca | Analityk, developer, tester |

## Cel

Opisać jedną ścieżkę użytkownika od punktu startu do końca: co widzi użytkownik, co dzieje się w systemie, jakie reguły obowiązują i co się dzieje, gdy coś pójdzie nie tak.

## Źródła w repo

| Źródło | Co z niego wyciągnąć |
|--------|----------------------|
| `app/**/page.tsx`, `layout.tsx` | Ekrany ścieżki, przekierowania, dane ładowane po stronie serwera |
| `proxy.ts` | Ochrona tras, przekierowania przy braku sesji |
| `components/<domena>/**` | Akcje użytkownika (przyciski, formularze), stany UI, komunikaty |
| `hooks/*.ts`, `store/*.ts` | Logika klienta, stan lokalny |
| `lib/actions/*.ts`, `app/api/**/route.ts` | Wejścia serwerowe |
| `lib/*.ts`, `lib/constants/*`, `lib/validations/*` | Logika domenowa, reguły, walidacje |
| `lib/email.ts`, `lib/payment.ts` | Efekty uboczne i mocki |

## Wybór ścieżki (parametr zależny od obszaru)

Przed pytaniami konfiguracyjnymi wyznacz kandydatów na ścieżki w obszarze: sekwencje tras (`app/(grupa)/<obszar>/...`), formularze z akcją serwerową, przepływy wieloetapowe (np. checkout: delivery → payment → success). Każda ścieżka dostaje slug (kebab-case, po polsku, bez polskich znaków), np. `checkout`, `dodanie-do-koszyka`, `rejestracja`.

## Pytania konfiguracyjne (AskUserQuestion)

```yaml
- question: "Przepływy (<obszar>): którą ścieżkę użytkownika analizujemy?"
  header: "Ścieżka"
  multiSelect: false
  options:            # wygeneruj 2–4 ścieżki wykryte w obszarze
    - label: "<Ścieżka 1>"
      description: "<start → koniec, kluczowe trasy>"
- question: "Przepływ <ścieżka>: które warstwy opisujemy?"
  header: "Warstwy"
  multiSelect: true
  options:
    - label: "Biznesowa"
      description: "Kroki z perspektywy użytkownika: ekran → akcja → reakcja"
    - label: "Mapa techniczna"
      description: "Krok → plik/funkcja → wejście → efekt"
    - label: "Diagram sekwencji"
      description: "Mermaid sequenceDiagram: UI → akcja/API → domena → DB"
    - label: "Dane i stany"
      description: "Encje czytane/zapisywane, stan klienta, przejścia statusów"
- question: "Przepływ <ścieżka>: które scenariusze poza ścieżką główną?"
  header: "Scenariusze"
  multiSelect: true
  options:
    - label: "Alternatywne"
      description: "Inne poprawne warianty (np. gość vs zalogowany, inne opcje dostawy)"
    - label: "Błędy walidacji"
      description: "Niepoprawne dane, limity, reguły biznesowe"
    - label: "Sesja i dostęp"
      description: "Brak sesji, wygaśnięcie w trakcie, brak uprawnień"
    - label: "Awarie i wyścigi"
      description: "Błąd/timeout usługi zewnętrznej, podwójny submit, zmiana danych w trakcie"
- question: "Przepływ <ścieżka>: co jeszcze uwzględnić?"
  header: "Dodatkowe"
  multiSelect: true
  options:
    - label: "Reguły biznesowe"
      description: "Tabela reguł na ścieżce: ID, klient vs serwer, zgodność"
    - label: "Komunikaty UI"
      description: "Wszystkie komunikaty widoczne dla użytkownika na ścieżce"
    - label: "Efekty uboczne"
      description: "Maile, płatności, czyszczenie stanu, logi"
    - label: "Brak dodatkowych"
      description: "Tylko warstwy i scenariusze wybrane wyżej"
```

## Domyślne w trybie auto

- Ścieżka: każda wykryta ścieżka obszaru to osobny plik. Jeśli jest ich więcej niż 3, analizuj najważniejszą biznesowo (kończy się zapisem danych lub transakcją), a resztę wypisz w „Następny krok”.
- Warstwy: wszystkie. Scenariusze: wszystkie. Dodatkowe: wszystkie (bez „Brak dodatkowych”).

## Kroki

| # | Krok | Wynik (sekcja szablonu) | Warunek |
|---|------|-------------------------|---------|
| 1 | Karta ścieżki: aktor, cel, warunki wstępne, start → koniec, poza zakresem | Zakres | zawsze |
| 2 | Punkty wejścia: trasy, proxy, akcje, endpointy | Mapa techniczna (lista) | zawsze |
| 3 | Kroki użytkownika (numerowane) | Przepływ biznesowy | Biznesowa |
| 4 | Śledzenie wywołań: UI → hook/store → akcja/API → domena → DB / usługi | Mapa techniczna, Diagram | Mapa / Diagram |
| 5 | Encje i stan na każdym kroku | Dane i stany | Dane i stany |
| 6 | Reguły na ścieżce, egzekwowanie klient vs serwer | Reguły | Reguły biznesowe |
| 7 | Scenariusze: warunek → oczekiwane (wg kodu / wymagań) → faktyczne (wg kodu) → komunikat | Scenariusze | wybrane scenariusze |
| 8 | Komunikaty UI (dokładny tekst, plik) | Komunikaty | Komunikaty UI |
| 9 | Efekty uboczne i ich kolejność względem zapisu do DB | Efekty uboczne | Efekty uboczne |
| 10 | Ustalenia `U#`, pytania `P#` | Ustalenia | zawsze |

## Wskazówki i pułapki

- Weryfikacja jest statyczna (decyzja projektu): nie uruchamiaj aplikacji ani przeglądarki. Zachowanie runtime, którego nie da się jednoznacznie ustalić z kodu, oznacz „Założenie:” albo zapisz jako `P#`.
- Kolejność kroków w kodzie ma znaczenie (np. płatność przed zapisem zamówienia). Opisz ją dokładnie.
- Sprawdzaj, czy reguła jest egzekwowana po obu stronach (klient i serwer). Rozbieżność to ustalenie.
- „Oczekiwane” bierz z ID wymagań, komentarzy lub dokumentacji. Jeśli brak źródła, pisz „brak specyfikacji” i dodaj `P#`.
