# Szablon: Specyfikacja funkcji

Plik `01-kontekst-stan-obecny.md`

```markdown
# 1. Kontekst i stan obecny (AS-IS)
- Obszar: ...
- Cel funkcji: ...
- Stan obecny: ... (źródło: plik:linia)
- Czego brakuje: ... (P#)
```

Plik `02-zachowanie.md`

```markdown
# 2. Zachowanie docelowe
| ID | Wymaganie | Priorytet | Źródło |
|----|-----------|-----------|--------|
| FR-01 | ... | MUST | D1 |
```

Plik `03-przeplywy.md`

````markdown
# 3. Przepływy i stany
Opis: ...

```mermaid
stateDiagram-v2
    [*] --> Pusty
    Pusty --> Dodany: dodaj
    Dodany --> Pusty: usuń
```
````

Plik `04-reguly.md`

```markdown
# 4. Reguły biznesowe
| ID | Reguła | Źródło |
|----|--------|--------|
| BR-01 | ... | plik:linia |
```

Plik `05-wyjatki.md`

```markdown
# 5. Wyjątki i komunikaty błędów
| Sytuacja | Zachowanie systemu | Komunikat (PL) | Status |
|----------|--------------------|----------------|--------|
| Stan = 0 | Przycisk nieaktywny | „Produkt niedostępny” | do zatwierdzenia |
```

Plik `06-ac.md`

```markdown
# 6. Kryteria akceptacji
- [ ] FR-01.AC-1 (poprawny): ...
- [ ] FR-01.AC-2 (błędny): ...
- [ ] FR-01.AC-3 (brzegowy): ...
```

Plik `07-zaleznosci-nfr.md`

```markdown
# 7. Zależności i wymagania niefunkcjonalne
- Zależności: ... (moduł / usługa / dane)
- NFR: ... (miara lub P#)
```
