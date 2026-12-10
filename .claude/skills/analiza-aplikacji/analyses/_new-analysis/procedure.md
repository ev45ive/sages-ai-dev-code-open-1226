# Procedura: <Nazwa analizy>

> Szkielet. Skopiuj katalog `_new-analysis/` do `analyses/<id>/` i zastąp wszystkie `<...>`.

## Metadane

| Pole | Wartość |
|------|---------|
| ID | `<id>` (kebab-case, po angielsku, = nazwa katalogu) |
| Nazwa | <Nazwa po polsku> |
| Perspektywa | <biznesowa / techniczna> |
| Prefiks pliku | `<prefiks>` (pliki: `docs/analizy/<prefiks>-<obszar>.md`) |
| Rodzaj dokumentu | <np. ADR, katalog NFR, runbook> |
| Odbiorca | <kto czyta wynik i po co> |

## Cel

<1–3 zdania: na jakie pytania odpowiada ta analiza.>

## Źródła w repo

| Źródło | Co z niego wyciągnąć |
|--------|----------------------|
| <ścieżka / wzorzec glob> | <...> |

## Pytania konfiguracyjne (AskUserQuestion)

Maksymalnie 4 pytania, 2–4 opcje każde, `header` do 12 znaków.

```yaml
- question: "<Treść pytania, zrozumiała bez kontekstu>?"
  header: "<Krótki>"
  multiSelect: true
  options:
    - label: "<Opcja 1>"
      description: "<Co obejmuje>"
    - label: "<Opcja 2>"
      description: "<...>"
```

## Domyślne w trybie auto

- <Które opcje są wybierane automatycznie, np. wszystkie poziomy i sekcje>
- <Reguła wyboru parametrów zależnych od obszaru>

## Kroki

| # | Krok | Wynik (sekcja szablonu) | Warunek (opcja konfiguracji) |
|---|------|-------------------------|------------------------------|
| 1 | Zakres | Zakres | zawsze |
| 2 | <...> | <...> | <...> |
| n | Ustalenia i pytania | Ustalenia, `P#` | zawsze |

## Wskazówki i pułapki

- <Specyficzne dla tej analizy>
