# Sekcja 02 — co zatwierdzasz (ulubione w katalogu)

Plik specyfikacji: `docs/specyfikacje/ulubione-katalog-v1/02-zachowanie-docelowe.md` (draft, v0.2)

## 1. O co chodzi

Użytkownik klika serce na karcie produktu w katalogu. Gość zapisuje ulubione lokalnie w przeglądarce. Zalogowany zapisuje je na koncie. Po zalogowaniu ulubione gościa przechodzą na konto, tak jak koszyk.

Stan obecny (źródło: sekcja 01, `components/products/ProductCard.tsx:83-96`): karta ma tylko „Dodaj do koszyka”, brak ulubionych w całym kodzie.

## 2. Wymagania (FR)

| ID | Wymaganie | Priorytet | Źródło |
|----|-----------|-----------|--------|
| FR-01 | Zalogowany dodaje produkt do ulubionych z karty w katalogu | MUST | D2, D3, D4 |
| FR-02 | Gość dodaje produkt do ulubionych; zapis lokalnie | MUST | D2, D3, D4, D8 |
| FR-03 | Po dodaniu ikona serca się wypełnia | MUST | D9 |
| FR-04 | Ponowne kliknięcie usuwa z ulubionych | MUST | **Założenie A2** |
| FR-05 | Po zalogowaniu ulubione gościa przechodzą na konto | MUST | D8 |
| FR-06 | Ulubione są niezależne od koszyka | MUST | **Założenie A1** |
| FR-07 | Produkt ze stanem 0 można dodać do ulubionych | SHOULD | **Założenie A3** |
| FR-08 | Widoczność ulubionych poza katalogiem | — | P4, odłożone |

## 3. Stany jednego produktu

```mermaid
stateDiagram-v2
    [*] --> Nieulubiony
    Nieulubiony --> Ulubiony: kliknięcie serca (FR-01, FR-02)
    Ulubiony --> Nieulubiony: ponowne kliknięcie (FR-04, A2)
```

## 4. Gość loguje się po dodaniu ulubionych (FR-05)

```mermaid
sequenceDiagram
    actor G as Gość
    participant P as Przeglądarka
    participant S as Serwer
    G->>P: Dodaje produkt do ulubionych
    P->>P: Zapis lokalny
    G->>S: Logowanie
    P->>S: Wysyła lokalne ulubione
    S->>S: Scala z kontem
    S-->>P: Lista ulubionych konta
    P->>P: Czyści lokalny zapis
```

## 5. Decyzje do podjęcia

| Pytanie | Co proponuję | Dlaczego |
|---------|--------------|----------|
| **A2**: ponowne kliknięcie usuwa czy nie? | Tak, przełącznik (FR-04) | Jedna akcja na karcie; mniej przycisków |
| **A3**: produkt ze stanem 0 w ulubionych? | Tak, może zostać, ale bez kupowania (FR-07) | Użytkownik może chcieć wrócić, gdy produkt wróci na stan |
| **A1**: ulubione niezależne od koszyka? | Tak (FR-06) | Zgodne z D8, ale bez potwierdzenia |
| **P4**: widoczność poza katalogiem | Odłożone (FR-08) | Nie blokuje sekcji 02 |

## 6. Co zatwierdzasz

- **Zatwierdź całość**: FR-01…FR-08 wchodzą do specyfikacji jako są, A2 i A3 uznajemy za potwierdzone.
- **Popraw**: wskaż, które założenie zmienić (A2 lub A3).
- **Odłóż**: sekcja zostaje TBD.
