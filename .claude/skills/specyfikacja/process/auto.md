# Tryb automatyczny

Argument `auto`. Skill tworzy szkic całej specyfikacji bez pytań, z podanych materiałów. Wszystko, czego nie da się ustalić ze źródeł, trafia do „Założenie:” lub `P#`.

## Składnia

```
/specyfikacja auto <rodzaj> <slug> [źródła...]
```

Źródła: ścieżki plików (np. `docs/analizy/...`), `brak` albo krótki opis w argumencie.

## Kroki

1. Sprawdź `catalog.md`. Rodzaj `todo` → zatrzymaj się i zgłoś (zasada 7 w SKILL.md).
2. Przeczytaj `specs/<rodzaj>/procedure.md`, sekcję „Domyślne ustawienia auto”.
3. Przeczytaj podane źródła. Nie szukaj materiałów poza nimi, chyba że podano je w argumencie.
4. Utwórz `docs/specyfikacje/<slug>/` wg [handoff.md](handoff.md). Jeśli katalog istnieje, zatrzymaj się i zapytaj, czy nadpisać (nie nadpisuj bez zgody).
5. Dla każdej sekcji z `template.md`:
   - wypełnij na podstawie źródeł, z podaniem źródła,
   - braki: `TBD` + pytanie w `pytania.md`,
   - założenia: `Założenie: …` + wpis w sekcji „Założenia” w `pytania.md`.
6. Uruchom `checklist.md`. Wynik checklisty trafia do końca `00-README.md`.
7. Zapisz `CHANGELOG.md`: `v0.1 — szkic auto z: <źródła>`.
8. Status: `draft`. Nie zmieniaj go na `do przeglądu` bez przeglądu człowieka.

## Wynik (w czacie)

- Lista zapisanych plików.
- Liczba `TBD`, `P#` i „Założenie:”.
- Pięć najważniejszych założeń do zatwierdzenia.
- Propozycja następnego kroku: `/specyfikacja <slug>` w trybie interaktywnym do rozstrzygnięcia pytań.

## Czego auto nie robi

- Nie zatwierdza sekcji i nie zmienia statusu na `zatwierdzona`.
- Nie dopisuje wymagań, których nie ma w źródłach.
- Nie zgaduje metryk, cen, limitów ani nazw produktów. Są to `P#`.
