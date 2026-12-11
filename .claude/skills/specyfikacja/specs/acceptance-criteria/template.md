# Szablon: Kryteria akceptacji

Każdy plik to jedna sekcja. Numeruj zgodnie z procedure.md.

Plik `01-wejscie.md`

```markdown
# 1. Wejście
- Źródło: docs/specyfikacje/<slug>/ (wersja vX.Y)
- Wymagania: FR-01, FR-02, BR-01 (sekcje: 02, 04)
- Założenie: ... (jeśli dotyczy)
```

Plik `02-kryteria-akceptacji.md`

```markdown
# 2. Kryteria akceptacji
| ID | Kryterium | Typ | Źródło |
|----|-----------|-----|--------|
| FR-01.AC-1 | Zalogowany klika serce, produkt zapisany; po odświeżeniu nadal ulubiony | poprawny | FR-01 |
| FR-01.AC-2 | Zapis się nie udał, serce wraca do pustego, komunikat | błędny | FR-01 |
| FR-01.AC-3 | Dwa szybkie kliknięcia, jeden wpis | brzegowy | FR-01 |
```

Plik `03-metody-weryfikacji.md`

```markdown
# 3. Metody weryfikacji
| AC | Metoda | Miejsce (scenariusz / test) | Status |
|----|--------|------------------------------|--------|
| FR-01.AC-1 | manualna | docs/testy-manualne/... | do wykonania |
```

Plik `04-pokrycie.md`

```markdown
# 4. Pokrycie
- FR/BR bez AC: ...
- AC bez FR/BR: ...
- Otwarte P#: ...
```
