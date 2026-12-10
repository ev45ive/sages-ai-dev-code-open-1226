# Szablon sekcji tury: Wymagania funkcjonalne

> Dopisywany do `docs/analizy/wymagania-funkcjonalne-<obszar>.md`. Sekcje z [opcja] tylko, gdy wybrano opcję.

````markdown
## Tura <N>: <zakres>

**Zakres:** <funkcje w obszarze>. Aktorzy: <gość, zalogowany, ...>. Poza zakresem: <...>.
**Źródła:** <linki do plików>

### <N>.1 Lista funkcji [opcja: Lista funkcji]

| # | Funkcja | Aktor | Gdzie w UI | Punkt wejścia (akcja / API) | ID wymagań |
|---|---------|-------|------------|-----------------------------|------------|

### <N>.2 User stories i kryteria akceptacji [opcja: User stories + AC]

#### US-<N>.<k>: <tytuł>
> Jako <aktor> chcę <cel>, aby <korzyść>.

Kryteria akceptacji (format: Gherkin):
```gherkin
Scenario: <nazwa>
  Given <stan>
  When <akcja>
  Then <rezultat>
```
Źródło: <plik:linia>

Kryteria akceptacji (format: lista):
- Gdy <warunek>, system <reakcja>. (źródło: <plik:linia>)

### <N>.3 Reguły biznesowe [opcja: Reguły biznesowe]

| ID | Reguła (atomowa, testowalna) | Źródło ID (oficjalne / robocze) | Gdzie egzekwowana | Źródło |
|----|------------------------------|---------------------------------|-------------------|--------|

### <N>.4 Walidacje i komunikaty [opcja: Walidacje i komunikaty]

| Pole / operacja | Warunek | Komunikat (dosłownie) | Klient | Serwer | Źródło |
|-----------------|---------|-----------------------|--------|--------|--------|

### <N>.5 Role i dostęp [opcja: Role i dostęp]

| Operacja | Gość | Zalogowany | Mechanizm | Źródło |
|----------|------|------------|-----------|--------|

### <N>.6 Przypadki brzegowe [opcja: Przypadki brzegowe]

| # | Przypadek | Zachowanie wg kodu | Źródło |
|---|-----------|--------------------|--------|

### <N>.7 Macierz śledzenia [opcja: Śledzenie wymagań]

| ID wymagania | Opis | Implementacja (plik:linia) | Test | Status |
|--------------|------|----------------------------|------|--------|

### <N>.8 Luki i niespójności [opcja: Luki i niespójności]

| # | Typ (brak specyfikacji / ID bez implementacji / rozbieżność z docs / klient ≠ serwer) | Opis | Źródło |
|---|---------------------------------------------------------------------------------------|------|--------|

### <N>.9 Ustalenia

| # | Typ | Opis | Źródło | Priorytet |
|---|-----|------|--------|-----------|

### <N>.10 Checklist: niespełnione

**Poza zakresem tej tury:** <niewybrane sekcje>
````
