# Szablon sekcji tury: Przepływy i scenariusze

> Dopisywany do `docs/analizy/przeplyw-<obszar>-<sciezka>.md`. Sekcje z [opcja] tylko, gdy wybrano opcję.

````markdown
## Tura <N>: <warstwy / scenariusze>

### <N>.1 Zakres (karta ścieżki)

| Pole | Wartość |
|------|---------|
| Aktor / persona | |
| Cel użytkownika | |
| Warunki wstępne | |
| Start → Koniec | |
| Poza zakresem | |

**Punkty wejścia:** <trasy, proxy, akcje, endpointy z linkami>

### <N>.2 Przepływ: widok biznesowy [opcja: Biznesowa]

1. <Ekran> → <akcja użytkownika> → <reakcja systemu>

### <N>.3 Diagram sekwencji [opcja: Diagram sekwencji]

```mermaid
sequenceDiagram
  actor U as Użytkownik
  participant UI
  participant SA as Akcja / API
  participant D as Domena
  participant DB
  U->>UI: ...
```

### <N>.4 Mapa techniczna [opcja: Mapa techniczna]

| Krok | Plik / funkcja | Wejście | Wyjście / efekt | Źródło |
|------|----------------|---------|-----------------|--------|

### <N>.5 Dane i stany [opcja: Dane i stany]

| Encja / stan | Odczyt / zapis | Krok | Uwagi |
|--------------|----------------|------|-------|

### <N>.6 Reguły biznesowe na ścieżce [opcja: Reguły biznesowe]

| ID | Reguła | Klient (plik) | Serwer (plik) | Zgodne? |
|----|--------|---------------|---------------|---------|

### <N>.7 Scenariusze alternatywne i błędy [opcja: wybrane scenariusze]

| # | Kategoria | Warunek | Oczekiwane (źródło) | Faktyczne wg kodu | Komunikat UI |
|---|-----------|---------|---------------------|-------------------|--------------|

### <N>.8 Komunikaty UI [opcja: Komunikaty UI]

| Sytuacja | Tekst | Plik |
|----------|-------|------|

### <N>.9 Efekty uboczne [opcja: Efekty uboczne]

| Efekt | Moment (względem zapisu DB) | Co przy błędzie | Źródło |
|-------|-----------------------------|-----------------|--------|

### <N>.10 Ustalenia

| # | Typ (bug / ryzyko / luka / dług / brak testu) | Opis | Źródło | Priorytet |
|---|-----------------------------------------------|------|--------|-----------|

### <N>.11 Checklist: niespełnione

**Weryfikacja:** statyczna (kod), bez uruchamiania aplikacji.
**Poza zakresem tej tury:** <niewybrane warstwy i scenariusze>
````
