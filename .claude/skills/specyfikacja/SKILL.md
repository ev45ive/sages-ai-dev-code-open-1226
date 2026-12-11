---
name: specyfikacja
description: Prowadzi tworzenie i iterację specyfikacji (PRD PoC, PRD MVP, feature spec, user stories z kryteriami akceptacji) dla aplikacji ShopEasy i zapisuje je w docs/specyfikacje/<slug>/. Dwa tryby - interaktywny (tury z AskUserQuestion, decyzje D#, pytania P#, wersje v0.x) i automatyczny (szkic z podanych materiałów, założenia oznaczone). Użyj, gdy użytkownik prosi o napisanie, wznowienie lub zmianę specyfikacji, albo o dodanie nowego rodzaju specyfikacji.
argument-hint: "[auto] [rodzaj] [slug]"
---

# Specyfikacja

Skill prowadzi specyfikację **TO-BE** (co ma działać) według procedur z katalogu i zapisuje wynik w `docs/specyfikacje/<slug>/`. Każda zmiana to nowa wersja z wpisem w changelogu.

## Zasoby skilla

| Plik | Kiedy czytać |
|------|--------------|
| [catalog.md](catalog.md) | Zawsze na starcie: rodzaje specyfikacji i ich status |
| [process/interactive.md](process/interactive.md) | Tryb interaktywny (domyślny) |
| [process/auto.md](process/auto.md) | Tryb automatyczny (argument `auto`) |
| [process/iteration.md](process/iteration.md) | Przy każdej zmianie: wersje v0.x, changelog, statusy |
| [process/handoff.md](process/handoff.md) | Przed zapisem: struktura katalogu, indeks, wznawianie |
| [templates/](templates/) | Nagłówek, pytania, changelog, README specyfikacji |
| `specs/<rodzaj>/procedure.md` | Po wyborze rodzaju: kroki, pytania konfiguracyjne, domyślne ustawienia |
| `specs/<rodzaj>/template.md` | Przy zapisie sekcji |
| `specs/<rodzaj>/checklist.md` | Na koniec każdej tury: samokontrola |
| [specs/_new-spec/](specs/_new-spec/) | Szkielet przy dodawaniu nowego rodzaju |

Czytaj tylko pliki potrzebne w danym kroku.

## Argumenty wywołania

- Brak argumentów → tryb interaktywny: wykryj specyfikacje do wznowienia, potem zapytaj o rodzaj.
- Pierwszy token `auto` → tryb automatyczny. Dalej: `<rodzaj>` (ID z katalogu) i `<slug>` (nazwa katalogu w `docs/specyfikacje/`).
- `<rodzaj> <slug>` bez `auto` → interaktywny z wypełnionymi wyborami.

## Zasady obowiązujące zawsze

1. **Źródło dla każdego twierdzenia.** Wymaganie ma źródło: decyzję `D#`, wypowiedź użytkownika, plik analizy (`docs/analizy/`), wynik komendy. Wszystko inne oznaczaj „Założenie:”.
2. **Nie wymyślaj wymagań.** Brak danych → pytanie `P#` w `pytania.md`. W trybie interaktywnym możesz zapytać od razu przez AskUserQuestion.
3. **Spec ≠ implementacja.** Opisujesz zachowanie (co widzi użytkownik, co robi system), nie kod, schemat SQL ani nazwy komponentów. Wyjątek: odwołanie do istniejącego kodu w sekcji „Stan obecny” ze źródłem.
4. **Każde kryterium akceptacji** ma wariant poprawny, błędny i brzegowy, i da się je sprawdzić tak/nie.
5. **Zapis po każdym kroku.** Plik, indeks, `pytania.md` i changelog aktualizujesz po każdej turze, żeby przerwanie nie gubiło stanu.
6. **Zmiana = nowa wersja.** Zmiana zatwierdzonej sekcji podbija wersję (`v0.x`) i wpis w `CHANGELOG.md`.
7. **Status `todo`.** Rodzaj ze statusem `todo` w `catalog.md`: powiedz o tym i zaproponuj utworzenie procedury ze szkieletu `_new-spec/` albo wybór innego rodzaju. Nie improwizuj bez procedury.
8. **Język.** Treść spec po polsku. Identyfikatory (ID wymagań, klucze) zgodne z konwencją z [catalog.md](catalog.md).
9. **Diagramy.** Przepływy i stany w Mermaid, obok opisu tekstowego.
10. **Bezpieczeństwo** (wg CLAUDE.md): nie czytaj `docs/ai-sessions/`, nie czytaj wartości z `.env*` ani `*.db`, nie uruchamiaj komend modyfikujących środowisko.

## Przebieg (skrót)

```
start → wznowienie? → wybór rodzaju i slugu → procedure.md (konfiguracja)
      → zapis 00-README + pytania.md → tura po sekcji (template.md)
      → zapis sekcji + changelog → checklist.md
      → [interaktywny] „co dalej?” → kolejna sekcja | P# | nowa wersja | koniec
      → [auto] szkic + lista założeń + koniec
```

Szczegóły: [process/interactive.md](process/interactive.md), [process/auto.md](process/auto.md).

## Rozszerzanie

- **Nowy rodzaj:** skopiuj `specs/_new-spec/` do `specs/<id>/`, wypełnij trzy pliki, zmień status w [catalog.md](catalog.md) na `ready`.
- **Nowa sekcja w rodzaju:** opcja w „Pytania konfiguracyjne” w `procedure.md`, sekcja w `template.md`, punkt w `checklist.md`.
- **Zmiana procesu** (tury, tryby, format plików): tylko pliki w `process/` i `templates/`.
