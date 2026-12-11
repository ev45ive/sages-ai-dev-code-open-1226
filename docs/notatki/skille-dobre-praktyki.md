# Skille Claude — dobre praktyki (czytelne, spójne, rozszerzalne)

Stan na: 2026-12-11. Oznaczenia źródeł:

| Symbol | Źródło |
|--------|--------|
| **[A]** | [Skill authoring best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices) |
| **[B]** | [Agent Skills — overview](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview) |
| **[C]** | [Claude Code — Skills](https://code.claude.com/docs/en/skills) |
| **Rekomendacja** | Praktyka własna, niepotwierdzona w dokumentacji |

---

## 1. Jak działa skill (model mentalny)

Trzy poziomy ładowania („progressive disclosure”) [A][B]:

| Poziom | Co | Kiedy ładowane | Budżet |
|--------|----|----------------|--------|
| 1 | `name` + `description` z frontmattera | zawsze, w system prompcie | ~100 tokenów / skill |
| 2 | treść `SKILL.md` | gdy skill pasuje do zadania | < 5k tokenów, < 500 linii |
| 3 | pliki referencyjne, skrypty, szablony | na żądanie (czytane / uruchamiane bashem) | skrypt: do kontekstu trafia tylko wynik |

Wniosek: **opis decyduje, czy skill w ogóle zadziała**, a `SKILL.md` to spis treści, nie encyklopedia.

---

## 2. Struktura katalogu

```
.claude/skills/<nazwa-skilla>/
├── SKILL.md              # przegląd + workflow + linki (≤ 500 linii)
├── reference/            # wiedza domenowa, ładowana na żądanie
│   ├── api.md
│   └── data-model.md
├── templates/            # szablony wyjścia
│   └── report.md
├── examples/             # przykłady wejście → wyjście
└── scripts/              # deterministyczne operacje
    └── validate.py
```

- Ścieżki zawsze z `/` (także na Windows) [A].
- Nazwy plików opisowe: `form_validation_rules.md`, nie `doc2.md` [A].
- Organizacja wg domeny/funkcji, nie wg typu treści, gdy domen jest wiele (np. `reference/finance.md`, `reference/sales.md`) [A].
- **Linki tylko jeden poziom w głąb** — każdy plik referencyjny linkowany bezpośrednio z `SKILL.md`. Łańcuchy `SKILL.md → a.md → b.md` grożą częściowym odczytem (np. `head -100`) [A].
- Plik referencyjny > 100 linii → spis treści na górze [A].

### Lokalizacje w Claude Code [C]

| Zakres | Ścieżka |
|--------|---------|
| Enterprise | `.claude/skills/<nazwa>/SKILL.md` w katalogu managed settings |
| Osobisty | `~/.claude/skills/<nazwa>/SKILL.md` |
| Projekt | `.claude/skills/<nazwa>/SKILL.md` |
| Zagnieżdżony | `<podkatalog>/.claude/skills/<nazwa>/SKILL.md` |
| Plugin | `<plugin>/skills/<nazwa>/SKILL.md` → wywołanie `/plugin:nazwa` |

Pierwszeństwo przy tej samej nazwie: Enterprise > Osobisty > Projekt. Skill wygrywa z plikiem w `.claude/commands/` o tej samej nazwie. Nowy skill niewidoczny → `/reload-skills` [C].

---

## 3. Frontmatter

### Pola wspólne (platforma + Claude Code) [A][B]

| Pole | Reguły |
|------|--------|
| `name` | max 64 znaki; tylko `a-z`, `0-9`, `-`; bez tagów XML; zakazane słowa `anthropic`, `claude` |
| `description` | niepusty; max 1024 znaki; bez tagów XML; **co robi + kiedy użyć** |

Poza Claude Code (claude.ai, Skills API) dozwolone są tylko: `name`, `description`, `license`, `compatibility`, `metadata`, `allowed-tools` — inne klucze dają błąd [C].

### Nazwa [A]

- Zalecana (nie wymagana) forma gerundium: `processing-pdfs`, `analyzing-spreadsheets`. Dopuszczalne: `pdf-processing`, `process-pdfs`.
- Unikaj: `helper`, `utils`, `tools`, `data`, `files`.
- Rekomendacja: jedna konwencja nazewnicza w całym repo.

### Opis (`description`) [A]

- **Trzecia osoba** („Analizuje…”, „Processes…”), bo trafia do system promptu. Nie: „Mogę pomóc…”, „Możesz użyć…”.
- Konkretne słowa kluczowe i wyzwalacze, np.:
  > Extract text and tables from PDF files, fill forms, merge documents. Use when working with PDF files or when the user mentions PDFs, forms, or document extraction.
- Źle: „Helps with documents”.
- Rekomendacja: dopisz też, **kiedy NIE używać** skilla, jeśli łatwo go pomylić z innym.

### Pola specyficzne dla Claude Code [C]

| Pole | Znaczenie |
|------|-----------|
| `when_to_use` | dodatkowe wyzwalacze, doklejane do opisu (opis + `when_to_use` ucinane przy 1536 znakach) |
| `argument-hint` | podpowiedź argumentów w menu `/`, np. `[issue-number]` |
| `arguments` | nazwane argumenty pozycyjne → `$nazwa` |
| `disable-model-invocation` | `true` = tylko ręczne `/nazwa`, Claude sam nie załaduje |
| `user-invocable` | `false` = ukryty w menu `/`, tylko Claude go wywołuje |
| `allowed-tools` | narzędzia bez pytania o zgodę, gdy skill aktywny |
| `disallowed-tools` | narzędzia zabrane na czas działania skilla |
| `model`, `effort` | model / poziom wysiłku dla tury wywołanej przez `/nazwa` |
| `context: fork` + `agent` | uruchom w subagencie (domyślnie `general-purpose`) |
| `background` | przy `fork`: `false` = czekaj na wynik |
| `hooks` | hooki aktywne w czasie działania skilla |
| `paths` | globy aktywujące skill |
| `shell` | `bash` / `powershell` dla bloków `` !`cmd` `` |
| `metadata`, `license`, `compatibility` | informacyjne, Claude Code ich nie interpretuje |

Uwaga: nieznane klucze są **po cichu ignorowane** — literówka w nazwie pola nie da błędu [C].

---

## 4. Treść `SKILL.md` — zasady pisania

### Zwięzłość [A]

- Kontekst jest współdzielony. Zakładaj, że **Claude już jest bardzo kompetentny** — dopisuj tylko to, czego nie wie (reguły projektu, nazwy, decyzje, pułapki).
- Przy każdym akapicie pytaj: „czy Claude naprawdę tego potrzebuje?”.

### Stopnie swobody [A]

| Swoboda | Kiedy | Forma |
|---------|-------|-------|
| Wysoka | wiele poprawnych podejść | heurystyki tekstowe |
| Średnia | jest preferowany wzorzec | pseudokod, skrypt z parametrami |
| Niska | operacje kruche, kolejność krytyczna (migracje) | dokładna komenda, „nie modyfikuj” |

Analogia: wąski most z przepaściami → poręcze; otwarte pole → kierunek.

### Workflow i checklisty [A]

- Złożone zadania → numerowane kroki.
- Dla długich procesów — checklistę do skopiowania, którą Claude odhacza.
- Rozgałęzienia jawnie: „Nowa treść? → workflow A. Edycja? → workflow B.”; duże gałęzie w osobnych plikach.

### Pętle sprzężenia zwrotnego [A]

```
uruchom walidator → popraw błędy → powtórz
Przejdź dalej dopiero, gdy walidacja przechodzi.
```

### Spójność [A]

- **Jeden termin na jedno pojęcie** w całym skillu (np. zawsze „endpoint”, nigdy zamiennie „URL/route/ścieżka”).
- Rekomendacja: przy większym skillu dodaj krótki słownik pojęć w `SKILL.md` lub `reference/glossary.md`.

### Szablony i przykłady [A]

- Wyjście konsumowane maszynowo → ścisły szablon („ZAWSZE użyj dokładnie tego szablonu”).
- Wyjście analityczne → szablon elastyczny („dostosuj sekcje do potrzeb”).
- Pary wejście → wyjście lepiej uczą stylu niż opis.

### Informacje zależne od czasu [A]

- Bez instrukcji typu „przed sierpniem 2025 rób X”.
- Przestarzałe wzorce → zwinięta sekcja „Stare wzorce”.

### Za dużo opcji [A]

- Jedna domyślna ścieżka + furtka („użyj pdfplumber; dla skanów — OCR przez pytesseract”), zamiast listy 5 bibliotek.

### Narzędzia MCP [A]

- Pełne nazwy: `ServerName:tool_name`. W Claude Code odpowiednik to `mcp__serwer__narzedzie` (Założenie: format nazwy wynika z nazw narzędzi w sesji CC, dokument [A] podaje format platformowy).

---

## 5. Skrypty w skillu [A]

- **Rozwiązuj, nie zrzucaj na Claude'a**: skrypt sam obsługuje błędy (brak pliku → sensowny fallback/komunikat).
- **Bez „magicznych stałych”**: każda wartość z komentarzem „dlaczego”.
- Jasno pisz, czy Claude ma skrypt **uruchomić** (typowo), czy **przeczytać** jako wzorzec.
- **Plan → walidacja → wykonanie**: Claude tworzy plik planu (np. `changes.json`), skrypt go waliduje, dopiero potem wykonanie i weryfikacja. Komunikaty walidatora: co jest źle + lista poprawnych wartości.
- Zależności wypisz jawnie (`pip install pypdf`); nie zakładaj, że są zainstalowane.
- Platforma API: brak sieci i instalacji pakietów w runtime; Claude Code: pełny dostęp, ale bez globalnych instalacji [C].

---

## 6. Funkcje Claude Code w treści skilla [C]

| Mechanizm | Działanie |
|-----------|-----------|
| `$ARGUMENTS` | wszystkie argumenty |
| `$0`, `$1`, `$ARGUMENTS[N]` | argument pozycyjny (od 0) |
| `$nazwa` | argument nazwany z pola `arguments` |
| `` !`komenda` `` | wykonywana **przed** przekazaniem skilla do Claude'a, wynik wstawiany jako tekst; kod ≠ 0 przerywa (dodaj `\|\| true`, jeśli błąd jest OK); podlega regułom uprawnień |
| `${CLAUDE_SKILL_DIR}` | katalog skilla — używaj do ścieżek skryptów |
| `${CLAUDE_PROJECT_DIR}` | katalog główny projektu |
| `${CLAUDE_SESSION_ID}`, `${CLAUDE_EFFORT}` | ID sesji, poziom wysiłku |

`context: fork`: subagent **nie widzi historii rozmowy** → skill musi być samowystarczalny. Ma sens tylko dla skilli z konkretnym zadaniem, nie dla „wytycznych” [C].

---

## 7. Rozszerzalność (jak projektować na przyszłość)

Rekomendacje (wyprowadzone z [A], niepotwierdzone jako osobne wytyczne):

- **Katalog otwarty**: nowy wariant/rodzaj = nowy plik w `reference/` lub `templates/` + jedna linia w tabeli w `SKILL.md`. Bez zmian w workflow.
- **Tabela routingu w `SKILL.md`**: „typ zadania → plik do przeczytania”. Ułatwia dodawanie i pokazuje Claude'owi, czego nie czytać.
- **Kontrakt wyjścia w jednym miejscu** (szablon), żeby wszystkie warianty dawały spójny format.
- **Stałe reguły projektu** (nazwy, ścieżki, zakazy) w jednym pliku, linkowanym — nie kopiowanym.
- **Wersjonuj skill w gicie** razem z kodem; zmiany opisuj w commitach.

---

## 8. Testowanie i iteracja [A]

1. Uruchom zadanie **bez skilla** — zapisz, gdzie Claude błądzi (baseline).
2. Stwórz **min. 3 scenariusze** testowe (ewaluacje).
3. Napisz minimalne instrukcje adresujące tylko te luki.
4. **Claude A / Claude B**: jedna instancja pisze skill, druga (świeża, ze skillem) wykonuje realne zadania; obserwacje wracają do A.
5. Obserwuj: kolejność czytania plików, pominięte referencje, nadmierne poleganie na jednym pliku, pliki nigdy nieczytane.
6. Testuj na wszystkich modelach, których użyjesz (mniejsze potrzebują więcej szczegółów, większe — mniej tłumaczenia).
7. Reguły, które „nie trzymają się”, wzmacniaj (np. „MUSISZ”).

W Claude Code dostępne są pomocniczo: `/skill-doctor` (diagnoza skilla) i skill `skill-creator` (tworzenie, ewaluacje, optymalizacja opisu).

### Bezpieczeństwo [B]

- Skille tylko z zaufanych źródeł; audytuj `SKILL.md`, skrypty i zasoby; uważaj na pobieranie zewnętrznych URL-i. Instalacja skilla = instalacja oprogramowania.

---

## 9. Checklista końcowa (oficjalna [A] + uzupełnienia)

**Jakość**
- [ ] Opis konkretny, ze słowami kluczowymi
- [ ] Opis mówi **co** i **kiedy**, w 3. osobie
- [ ] `SKILL.md` < 500 linii
- [ ] Szczegóły w osobnych plikach (jeśli potrzebne)
- [ ] Brak informacji zależnych od czasu (lub w „Starych wzorcach”)
- [ ] Spójna terminologia
- [ ] Przykłady konkretne, nie abstrakcyjne
- [ ] Referencje jeden poziom w głąb
- [ ] Progressive disclosure zastosowane z sensem
- [ ] Workflow ma jasne kroki

**Kod i skrypty**
- [ ] Skrypty rozwiązują problem zamiast go delegować
- [ ] Obsługa błędów jawna i pomocna
- [ ] Brak „magicznych stałych”
- [ ] Wymagane pakiety wypisane i dostępne
- [ ] Skrypty udokumentowane
- [ ] Ścieżki z `/`
- [ ] Walidacja/weryfikacja dla operacji krytycznych
- [ ] Pętle sprzężenia zwrotnego dla zadań wymagających jakości

**Testy**
- [ ] Min. 3 ewaluacje
- [ ] Przetestowane na docelowych modelach
- [ ] Przetestowane na realnych scenariuszach
- [ ] Uwzględniony feedback zespołu

**Uzupełnienia dla Claude Code** (Rekomendacja, na bazie [C])
- [ ] Nazwy pól frontmattera bez literówek (nieznane są ignorowane po cichu)
- [ ] `disable-model-invocation: true` dla skilli z efektami ubocznymi (deploy, commit, reset bazy)
- [ ] `allowed-tools` minimalne
- [ ] Ścieżki do skryptów przez `${CLAUDE_SKILL_DIR}`
- [ ] Skill z `context: fork` jest samowystarczalny
- [ ] Skill zgodny z `CLAUDE.md` projektu (język, zakazy, np. `docs/ai-sessions/`)

---

## Niepotwierdzone w dokumentacji

- Czy Claude Code egzekwuje limity `name`/`description` z platformy (64 / 1024 / zakazane słowa).
- Osobna checklista dla Claude Code — brak w [C].
- Strony quickstart / enterprise / API skills-guide — nieprzejrzane.
