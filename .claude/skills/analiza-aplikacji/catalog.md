# Katalog analiz

Otwarty katalog rodzajów analiz. **ID** to nazwa katalogu w `analyses/`. **Prefiks** to początek nazwy pliku wynikowego (`docs/analizy/<prefiks>-<obszar>.md`).

Status: `ready` = ma procedurę, szablon i checklistę; `todo` = do uzupełnienia (patrz „Jak dodać”).

## Perspektywa biznesowa (analityk)

| ID | Nazwa | Prefiks | Status | Rodzaj dokumentu | Zakres w skrócie |
|----|-------|---------|--------|------------------|------------------|
| `functional-requirements` | Wymagania funkcjonalne | `wymagania-funkcjonalne` | `ready` | User stories, kryteria akceptacji, katalog reguł | Co system robi w obszarze, dla kogo, wg jakich reguł (odtworzone z kodu) |
| `flow-scenarios` | Przepływy i scenariusze | `przeplyw` | `ready` | Analiza przepływu, diagram sekwencji, scenariusze | Wybrana ścieżka użytkownika: kroki, warstwy, ścieżki alternatywne i błędy |
| `vision` | Wizja / business case | `wizja` | `todo` | Vision, Project Charter | Problem, cele, KPI, zakres in/out |
| `stakeholders` | Interesariusze | `interesariusze` | `todo` | Mapa interesariuszy, RACI | Kto decyduje, używa, jest dotknięty |
| `business-processes` | Procesy biznesowe | `proces` | `todo` | BPMN AS-IS / TO-BE | Procesy, wyjątki, role |
| `business-rules` | Katalog reguł biznesowych | `reguly` | `todo` | Katalog reguł z ID | Reguły atomowe i testowalne, ich egzekwowanie |
| `nfr` | Wymagania niefunkcjonalne | `nfr` | `todo` | Katalog NFR (ISO 25010) | Wydajność, bezpieczeństwo, dostępność, RODO |
| `glossary` | Słownik pojęć | `slownik` | `todo` | Słownik (ubiquitous language) | Pojęcia, synonimy, nazwy w kodzie |
| `customer-journey` | Ścieżki klienta | `journey` | `todo` | Customer Journey Map, persony | Etapy, punkty bólu, porzucenia |

## Perspektywa techniczna (developer)

| ID | Nazwa | Prefiks | Status | Rodzaj dokumentu | Zakres w skrócie |
|----|-------|---------|--------|------------------|------------------|
| `api-contracts` | Kontrakty API | `api` | `ready` | Specyfikacja API (tabelaryczna / OpenAPI-like) | Route handlery, Server Actions, wejście/wyjście, błędy, autoryzacja |
| `data-model` | Model danych | `model-danych` | `ready` | Słownik encji, ERD, cykl życia, semantyka | Encje, relacje, reguły, stany, konwencje |
| `architecture` | Architektura | `architektura` | `todo` | arc42 / C4 | Kontekst, kontenery, komponenty |
| `adr` | Decyzje architektoniczne | `adr` | `todo` | ADR | Odtworzenie decyzji widocznych w kodzie |
| `security` | Bezpieczeństwo | `bezpieczenstwo` | `todo` | Threat model (STRIDE), checklista OWASP | Granice zaufania, sesja, sekrety |
| `configuration` | Konfiguracja i środowisko | `konfiguracja` | `todo` | README, opis zmiennych | Zmienne (bez wartości), tryby, zależności |
| `runbook` | Runbook | `runbook` | `todo` | Runbook | Uruchomienie, utrzymanie, rollback |
| `test-strategy` | Strategia testów | `testy` | `todo` | Strategia / plan testów | Piramida, pokrycie, dane testowe |
| `tech-debt` | Dług techniczny | `dlug` | `todo` | Rejestr długu | Wpływ × koszt, priorytety |

## Jak dodać lub uzupełnić analizę

1. Skopiuj `analyses/_new-analysis/` do `analyses/<id>/` (ID po angielsku, kebab-case).
2. Wypełnij `procedure.md` (metadane, źródła, kroki, pytania konfiguracyjne, domyślne trybu auto), `template.md` (sekcje wyniku) i `checklist.md`.
3. Dodaj albo zmień wiersz w tabeli powyżej (status `ready`, prefiks pliku po polsku, bez polskich znaków).
4. Opcjonalnie: przetestuj w trybie auto na małym obszarze i popraw procedurę.

## Wybór rodzaju w AskUserQuestion

AskUserQuestion przyjmuje maksymalnie 4 opcje na pytanie. Pokazuj jako opcje rodzaje `ready` (maksymalnie 4). Pozostałe wymień w treści pytania jako dostępne przez „Other” (wpisanie ID lub nazwy).
