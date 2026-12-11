# Procedura: PRD PoC

Cel: sprawdzić, czy pomysł da się zrealizować i ma sens, na jednej ścieżce end-to-end. PoC może być niedopracowany; zakres tnij agresywnie.

## Pytania konfiguracyjne (AskUserQuestion, maks. 4 na turę)

1. Jaki problem i dla kogo? (cel w jednym zdaniu)
2. Która jedna ścieżka end-to-end ma być sprawdzona?
3. Co jest jawnie poza zakresem PoC?
4. Kryterium „PoC udany” — co musi się wydarzyć, żeby przejść do MVP?

## Kolejność sekcji

1. Cel i kontekst
2. Persony (2–3)
3. Zakres i non-goals
4. Wymagania funkcjonalne (MUST)
5. Historyjki i kryteria akceptacji
6. Założenia, ryzyka, kryterium sukcesu PoC

## Domyślne ustawienia auto

- Zakres: wyłącznie ścieżka wskazana w źródłach.
- FR: tylko MUST. SHOULD/COULD trafiają do „Poza zakresem”.
- Metryki: nie zgaduj. Kryterium sukcesu → `P#`.

## Wynik

`docs/specyfikacje/<slug>/` z plikami wg [template.md](template.md).
