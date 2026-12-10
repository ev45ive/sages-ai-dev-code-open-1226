# Szablon sekcji tury: Kontrakty API

> Dopisywany do `docs/analizy/api-<obszar>.md`. Sekcje z [opcja] tylko, gdy wybrano opcję.

````markdown
## Tura <N>: <wejścia / aspekty>

**Zakres:** <...>. Poza zakresem: <...>.
**Źródła:** <linki do plików>

### <N>.1 Inwentarz

| # | Typ (REST / Action / Proxy) | Metoda + ścieżka / nazwa akcji | Plik | Sesja wymagana | Krótki opis |
|---|-----------------------------|--------------------------------|------|----------------|-------------|

### <N>.2 Karty wejść

#### <N>.2.<k> `<METODA> /api/<ścieżka>` lub `<nazwaAkcji>()`

**Plik:** <link> · **Delegacja:** <funkcja domenowa>

**Wejście** [opcja: Wejście / wyjście]
| Parametr | Miejsce (path / query / body / arg) | Typ | Wymagany | Walidacja | Źródło |
|----------|-------------------------------------|-----|----------|-----------|--------|

**Wyjście** [opcja: Wejście / wyjście]
| Przypadek | Status / kształt | Przykład |
|-----------|------------------|----------|

**Błędy** [opcja: Błędy]
| Warunek | Status / pole | Komunikat (dosłownie) | Źródło |
|---------|---------------|-----------------------|--------|

**Autoryzacja** [opcja: Autoryzacja]
- Sesja: <wymagana / opcjonalna / brak> · źródło `userId`: <...> · brak sesji → <...>

**Efekty uboczne** [opcja: Efekty uboczne]
1. <efekt w kolejności wykonania> (<plik:linia>)

### <N>.3 Ochrona tras [opcja: Ochrona tras]

| Wzorzec (matcher) | Warunek | Akcja (redirect / next) | Źródło |
|-------------------|---------|-------------------------|--------|

### <N>.4 Mapa wywołań [opcja: Mapa wywołań]

| Wejście | Wywołujący (plik) | Kontekst (akcja użytkownika) |
|---------|-------------------|------------------------------|

### <N>.5 Idempotencja [opcja: Idempotencja]

| Wejście | Skutek powtórzenia | Zabezpieczenie | Ryzyko |
|---------|--------------------|----------------|--------|

### <N>.6 Szkic OpenAPI [opcja: Szkic OpenAPI]

```yaml
openapi: 3.0.3
info: { title: <aplikacja> – <obszar>, version: "as-is" }
paths: {}
```

### <N>.7 Ustalenia

| # | Typ | Opis | Źródło | Priorytet |
|---|-----|------|--------|-----------|

### <N>.8 Checklist: niespełnione

**Poza zakresem tej tury:** <niewybrane wejścia i aspekty>
````
