# Procedura: Wymagania funkcjonalne

## Metadane

| Pole | Wartość |
|------|---------|
| ID | `functional-requirements` |
| Nazwa | Wymagania funkcjonalne |
| Perspektywa | biznesowa |
| Prefiks pliku | `wymagania-funkcjonalne` |
| Rodzaj dokumentu | Lista funkcji, user stories z kryteriami akceptacji, katalog reguł, macierz śledzenia |
| Odbiorca | PO, analityk, tester (oraz developer przy zmianach) |

## Cel

Odtworzyć z kodu (reverse engineering), **co obszar robi dziś**: funkcje, dla kogo, wg jakich reguł i z jakimi komunikatami. Wskazać luki, niespójności i miejsca bez specyfikacji.

## Źródła w repo

| Źródło | Co z niego wyciągnąć |
|--------|----------------------|
| `app/**/page.tsx`, `components/<domena>/**` | Funkcje widoczne dla użytkownika, akcje, stany UI, komunikaty |
| `lib/actions/*.ts`, `app/api/**/route.ts` | Operacje dostępne dla użytkownika, autoryzacja (gość / zalogowany) |
| `lib/*.ts`, `lib/constants/*` | Reguły biznesowe, limity |
| `lib/validations/*.ts` | Reguły walidacji i komunikaty błędów |
| `proxy.ts`, `lib/session*.ts` | Wymagania dostępu |
| Komentarze z ID wymagań | Grep `\b(BR|KOS|KAT|CHK|REG)-\d{2}\b` (lub inne prefiksy wykryte w repo) |
| CLAUDE.md, README | Deklarowane zachowanie (porównanie z kodem) |

## Pytania konfiguracyjne (AskUserQuestion)

```yaml
- question: "Wymagania funkcjonalne (<obszar>): co opisujemy?"
  header: "Zakres"
  multiSelect: true
  options:
    - label: "Lista funkcji"
      description: "Inwentarz funkcji obszaru: kto, co, gdzie w UI, punkt wejścia"
    - label: "User stories + AC"
      description: "Historyjki z kryteriami akceptacji odtworzonymi z kodu"
    - label: "Reguły biznesowe"
      description: "Katalog reguł z ID (istniejące ID z komentarzy + nowe robocze)"
    - label: "Walidacje i komunikaty"
      description: "Pola, warunki, dokładne komunikaty błędów, klient vs serwer"
- question: "Wymagania funkcjonalne (<obszar>): co jeszcze uwzględnić?"
  header: "Dodatkowe"
  multiSelect: true
  options:
    - label: "Role i dostęp"
      description: "Gość vs zalogowany, ochrona tras, operacje wymagające sesji"
    - label: "Przypadki brzegowe"
      description: "Wartości graniczne, puste stany, limity"
    - label: "Śledzenie wymagań"
      description: "Macierz: ID wymagania → kod → (test, jeśli istnieje)"
    - label: "Luki i niespójności"
      description: "Funkcje bez specyfikacji, ID bez implementacji, rozbieżności z dokumentacją"
- question: "Wymagania funkcjonalne (<obszar>): w jakim formacie kryteria akceptacji?"
  header: "Format AC"
  multiSelect: false
  options:
    - label: "Gherkin (Recommended)"
      description: "Given / When / Then, gotowe pod testy"
    - label: "Lista punktowana"
      description: "Krótkie zdania warunkowe, łatwiejsze dla biznesu"
```

## Domyślne w trybie auto

- Zakres: wszystkie 4 opcje. Dodatkowe: wszystkie 4. Format AC: Gherkin.

## Kroki

| # | Krok | Wynik (sekcja szablonu) | Warunek |
|---|------|-------------------------|---------|
| 1 | Zakres: funkcje w obszarze, aktorzy, poza zakresem | Zakres | zawsze |
| 2 | Inwentarz funkcji z punktów wejścia (UI + akcje + API) | Lista funkcji | Lista funkcji |
| 3 | Zebranie ID wymagań z komentarzy i dokumentacji (CLAUDE.md, README) | Reguły, Śledzenie | Reguły / Śledzenie |
| 4 | User stories: „Jako <aktor> chcę <cel>, aby <korzyść>”. Korzyść biznesowa nieznana → „Założenie:” | User stories | User stories + AC |
| 5 | AC odtworzone z kodu (ścieżka główna + błędy), każde ze źródłem | User stories | User stories + AC |
| 6 | Reguły atomowe i testowalne: istniejące ID lub roboczy ID `<OBSZAR>-R#` | Reguły | Reguły biznesowe |
| 7 | Walidacje: pole, warunek, komunikat (dosłownie), klient / serwer | Walidacje | Walidacje i komunikaty |
| 8 | Dostęp: operacja × rola | Role i dostęp | Role i dostęp |
| 9 | Brzegi: 0, max, max+1, pusty, nieistniejący, duplikat | Przypadki brzegowe | Przypadki brzegowe |
| 10 | Macierz śledzenia | Śledzenie | Śledzenie wymagań |
| 11 | Luki, ustalenia `U#`, pytania `P#` | Luki, Ustalenia | zawsze |

## Wskazówki i pułapki

- To opis AS-IS: AC mówią, co system **robi**, nie co powinien. Jeśli kod wygląda na błędny względem ID wymagania lub dokumentacji, opisz faktyczne zachowanie i dodaj ustalenie.
- Nie wymyślaj ID wymagań wyglądających na oficjalne. Robocze ID oznaczaj jako robocze (`<OBSZAR>-R#`).
- Reguła ≠ UI: „produkt ze stock 0 nie może być dodany do koszyka”, a nie „przycisk jest wyszarzony”. UI to osobne AC.
- Brak testów w repo jest faktem, więc kolumna „Test” w macierzy może być pusta. Zaznacz to raz.
