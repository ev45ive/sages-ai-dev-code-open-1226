# Szablon sekcji tury: Model danych

> Dopisywany do `docs/analizy/model-danych-<obszar>.md`. Sekcje z [opcja] tylko, gdy wybrano opcję.

````markdown
## Tura <N>: <poziomy / sekcje>

**Zakres:** <encje w zakresie>. Sąsiedzi (tylko referencje): <...>. Poza zakresem: <...>.
**Źródła:** <linki do plików z liniami>

### <N>.1 Model pojęciowy [opcja: Pojęciowy]

| Encja | Definicja biznesowa | Nazwa w kodzie | Jak jest używana (źródło) |
|-------|---------------------|----------------|---------------------------|

### <N>.2 Model logiczny (ERD) [opcja: Logiczny]

```mermaid
erDiagram
  A ||--o{ B : "relacja"
  A {
    string id PK
  }
```

| Relacja | Krotność | Opcjonalność | Uwagi (onDelete, źródło) |
|---------|----------|--------------|--------------------------|

### <N>.3 Model fizyczny [opcja: Fizyczny]

#### <Encja>
| Atrybut | Typ | Null | Default | Unique/Index | Znaczenie / jednostka | Źródło |
|---------|-----|------|---------|--------------|-----------------------|--------|

### <N>.4 Reguły: DB vs kod [opcja: Reguły]

| ID | Reguła | DB | Zod | Domena | UI | Zgodne? |
|----|--------|----|-----|--------|----|---------|

### <N>.5 Cykl życia / statusy [opcja: Cykl życia]

```mermaid
stateDiagram-v2
  [*] --> STAN_A
```

| Przejście | Kto / gdzie wyzwala | Źródło |
|-----------|---------------------|--------|

### <N>.6 Macierz CRUD [opcja: CRUD]

| Operacja (plik:funkcja) | <Encja A> | <Encja B> |
|-------------------------|-----------|-----------|

### <N>.7 Spójność i współbieżność [opcja: Spójność]

| Scenariusz | Zachowanie obecne | Ryzyko | Źródło |
|------------|-------------------|--------|--------|

### <N>.8 Dane wrażliwe [opcja: RODO]

| Atrybut | Klasa (PII / sekret / publiczne) | Ochrona | Retencja |
|---------|----------------------------------|---------|----------|

### <N>.9 Semantyka i konwencje [opcja: Semantyka]

| Pole / temat | Znaczenie i konwencja | Źródło |
|--------------|-----------------------|--------|

### <N>.10 Stan poza bazą [opcja: Stan poza bazą]

| Miejsce | Klucz / nazwa | Struktura | Czas życia | Źródło |
|---------|---------------|-----------|------------|--------|

### <N>.11 Wydajność / indeksy [opcja: Wydajność]

| Zapytanie (plik) | Filtry / sortowanie | Indeks istnieje? | Uwagi |
|------------------|---------------------|------------------|-------|

### <N>.12 Ustalenia

| # | Typ | Opis | Źródło | Priorytet |
|---|-----|------|--------|-----------|

### <N>.13 Checklist: niespełnione

**Poza zakresem tej tury:** <niewybrane poziomy i sekcje>
````
