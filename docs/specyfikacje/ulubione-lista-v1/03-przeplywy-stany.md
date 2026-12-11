# 3. Przepływy i stany

```mermaid
stateDiagram-v2
    [*] --> Logowanie: gość otwiera listę
    [*] --> Lista: zalogowany, ma ulubione
    [*] --> Pusta: zalogowany, brak ulubionych
    Logowanie --> Lista: zalogowano, ulubione gościa przeniesione
    Logowanie --> Pusta: zalogowano, brak ulubionych
    Lista --> Lista: usunięcie produktu, zostają inne
    Lista --> Pusta: usunięcie ostatniego produktu
    Lista --> Lista: usunięcie nieudane, produkt wraca
    Pusta --> Katalog: link do sklepu
```
