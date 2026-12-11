# Specyfikacja aplikacji: zawartość dokumentu i iteracyjny workflow

> Notatka robocza. Ogólna metodyka, nie opis stanu repozytorium ShopEasy.
> Założenie: używamy specyfikacji do pracy z AI i zespołem w cyklach (PoC → MVP → kolejne fazy).

---

## 1. Czym jest dobra specyfikacja (PRD)

PRD (Product Requirements Document) odpowiada na pytania: **dla kogo, jaki problem, co dokładnie ma działać, jak sprawdzimy że działa, czego NIE robimy.**

Dobra specyfikacja:

- jest **krótka** i czytelna w 10 minut,
- ma **mierzalne** kryteria akceptacji,
- ma jawnie oznaczone **założenia** i **otwarte pytania**,
- jest **wersjonowana** i zmienia się wraz z wiedzą,
- opisuje **zachowanie** (co użytkownik widzi / co system robi), a nie gotową implementację.

---

## 2. Szkielet dokumentu (sekcje)

| # | Sekcja | Zawartość | Minimum na PoC |
|---|--------|-----------|----------------|
| 1 | **Cel i kontekst** | Problem, dlaczego teraz, dla kogo | tak |
| 2 | **Użytkownicy / persony** | Kto korzysta, z jakim celem (2–3 persony) | tak |
| 3 | **Zakres** | Co jest w zakresie tej fazy | tak |
| 4 | **Poza zakresem (non-goals)** | Czego świadomie nie robimy | tak |
| 5 | **Wymagania funkcjonalne** | Lista, z ID (np. `KAT-01`) i priorytetem | tak |
| 6 | **Historyjki użytkownika** | „Jako… chcę… żeby…” | tak |
| 7 | **Kryteria akceptacji** | Gherkin lub checklista, per historyjka | tak |
| 8 | **Przepływy** | Kroki użytkownika, scenariusze błędów | dla kluczowych |
| 9 | **Reguły biznesowe** | Limity, ceny, warunki (np. „max 5 produktów w koszyku”) | jeśli są |
| 10 | **Wymagania niefunkcjonalne** | Wydajność, dostępność, bezpieczeństwo, język UI | krótko |
| 11 | **Dane** | Encje, pola, relacje (bez schematu SQL) | ogólnie |
| 12 | **Integracje i zależności** | Płatności, email, zewnętrzne API | jeśli są |
| 13 | **Metryki sukcesu** | Co ma się zmienić i jak to zmierzymy | w MVP+ |
| 14 | **Ryzyka i założenia** | Założenia oznaczone jako „Założenie:” | tak |
| 15 | **Otwarte pytania** | Czego nie wiemy, kto decyduje | tak |
| 16 | **Historia zmian** | Wersja, data, co i dlaczego | tak |

---

## 3. Wymagania funkcjonalne: format

- ID stabilne (`KAT-01`, `CHK-03`), nie zmieniamy po nadaniu.
- Jedno zdanie = jedno zachowanie.
- Priorytet: **MUST / SHOULD / COULD** (MoSCoW).
- Status: `draft` → `zatwierdzone` → `wdrożone` → `zweryfikowane`.

Przykład:

```
KAT-01 [MUST] Użytkownik widzi listę produktów z ceną i dostępnością.
KAT-02 [MUST] Produkt bez stanu jest oznaczony jako „Niedostępny” i nie można go dodać do koszyka.
KAT-03 [SHOULD] Użytkownik może filtrować listę po kategorii.
```

---

## 4. Kryteria akceptacji

Kryteria odpowiadają na: **kiedy historyjka jest skończona?**

Dwa formaty (wybierz jeden i trzymaj się go):

**a) Gherkin (scenariusze)**

```gherkin
Scenariusz: Dodanie produktu bez stanu
  Zakładając że produkt "Sneakersy X" ma stan 0
  Gdy użytkownik klika "Dodaj do koszyka"
  Wtedy przycisk jest nieaktywny
  I koszyk się nie zmienia
```

**b) Checklista (prostsza, dobra na PoC)**

- [ ] Gdy stan = 0, przycisk „Dodaj do koszyka” jest nieaktywny.
- [ ] Gdy stan > 0, produkt trafia do koszyka z ilością 1.
- [ ] Komunikat o błędzie jest po polsku.

Zasady:

- Każde kryterium **testowalne** (da się sprawdzić tak/nie).
- Zawiera scenariusz **błędny** i **brzegowy** (0, limit, brak danych).
- Bez słów typu „szybko”, „ładnie”, „intuicyjnie” — albo podaj liczbę (np. „odpowiedź < 500 ms”).

---

## 5. Fazy dostarczania

| Faza | Cel | Zakres | Wyjście (kryterium przejścia dalej) |
|------|-----|--------|--------------------------------------|
| **0. Discovery** | Zrozumieć problem | Persony, problem, pytania, ryzyka | Zatwierdzony cel i lista pytań |
| **1. PoC** | Sprawdzić **czy da się** / czy ma sens technicznie | Jedna ścieżka end-to-end, bez dopracowania | Działa jedna ścieżka; wiemy co jest trudne |
| **2. MVP** | Najmniejszy produkt **do użycia przez realnych użytkowników** | Must-have, minimum UI, podstawowe błędy | Kryteria akceptacji MUST zielone; feedback zebrany |
| **3. Iteracja (v1.x)** | Poprawki i Should-have na podstawie feedbacku | Priorytety z feedbacku i metryk | Metryki sukcesu ruszają się w dobrą stronę |
| **4. Skalowanie** | Wydajność, integracje, dodatkowe segmenty | Non-functional, nowe rynki | Zgodnie z metrykami |

Zasada: **PoC nie jest MVP**. PoC może być brzydki, bez testów, z hardcodowanymi danymi. Trzeba to wprost zapisać w sekcji „Poza zakresem”.

---

## 6. Workflow iteracyjny

```
   ┌──────────────┐
   │ 1. Problem   │  kto, co, dlaczego
   └──────┬───────┘
          ▼
   ┌──────────────┐
   │ 2. Szkic     │  sekcje 1–4 + 6, reszta „TBD”
   └──────┬───────┘
          ▼
   ┌──────────────┐
   │ 3. Pytania   │  wypisz co nie wiemy → rozstrzygnij
   └──────┬───────┘
          ▼
   ┌──────────────┐
   │ 4. Kryteria  │  testowalne, dla każdej historyjki
   └──────┬───────┘
          ▼
   ┌──────────────┐
   │ 5. PoC       │  najmniejszy kawałek, sprawdza ryzyko
   └──────┬───────┘
          ▼
   ┌──────────────┐
   │ 6. Przegląd  │  co wiemy po PoC → aktualizacja spec (v0.x)
   └──────┬───────┘
          ▼
   ┌──────────────┐
   │ 7. MVP       │  pełne MUST, kryteria zielone
   └──────┬───────┘
          ▼
   ┌──────────────┐
   │ 8. Feedback  │  metryki + obserwacje → nowy cykl
   └──────────────┘
```

### Zasady iteracji

1. **Jedna wersja = jedna decyzja.** Każda zmiana w spec to nowa wersja (`v0.1`, `v0.2` …) z wpisem w historii.
2. **Spec zmienia się razem z kodem.** Gdy kod odbiega od spec — poprawiamy jedno z dwóch, nigdy nie zostawiamy rozjazdu.
3. **Pytania są ważniejsze niż odpowiedzi.** Otwarte pytanie z przypisanym właścicielem jest lepsze niż domyślne założenie ukryte w tekście.
4. **Zakres tnie się, nie rozszerza.** Nowy pomysł → sekcja „Poza zakresem” albo backlog następnej fazy.
5. **Mała porcja.** Jeden cykl = jedna–dwie historyjki, nie cały katalog naraz.

---

## 7. Pliki dokumentacji (propozycja struktury)

```
docs/notatki/
├── specyfikacja-aplikacji-workflow.md   ← ten dokument (metodyka)
└── spec/
    ├── 00-README.md            ← cel, status, wersja, linki do reszty
    ├── 01-kontekst-persony.md  ← problem, persony, metryki
    ├── 02-zakres-fazy.md       ← zakres fazy, non-goals, fazy dostawy
    ├── 03-wymagania.md         ← lista FR/NFR z ID i priorytetem
    ├── 04-historyjki-kryteria.md ← user stories + acceptance criteria
    ├── 05-przeplywy-reguly.md  ← przepływy, reguły biznesowe, dane
    ├── 06-pytania-ryzyka.md    ← otwarte pytania, założenia, ryzyka
    └── CHANGELOG.md            ← historia wersji spec
```

Alternatywa dla PoC: **jeden plik** `spec.md` z tymi samymi sekcjami. Dzielimy dopiero, gdy przekroczy ok. 300–400 linii.

---

## 8. Szablon do startu (wersja minimalna)

```markdown
# [Nazwa] — specyfikacja v0.1

Status: draft | Faza: PoC | Właściciel: ___ | Data: ___

## 1. Cel i kontekst
Problem: ...
Dlaczego teraz: ...

## 2. Persony
- P1 — ...: cel ..., ból ...

## 3. Zakres tej fazy
- ...

## 4. Poza zakresem
- ...

## 5. Wymagania (MoSCoW)
- FR-01 [MUST] ...

## 6. Historyjki i kryteria akceptacji
### US-01: Jako ... chcę ... żeby ...
- [ ] kryterium 1
- [ ] kryterium 2 (scenariusz błędny)

## 7. Reguły biznesowe
- BR-01 ...

## 8. Wymagania niefunkcjonalne
- Język UI: polski
- Wydajność: ...

## 9. Założenia
- Założenie: ...

## 10. Otwarte pytania
- [ ] ... (właściciel: ...)

## 11. Historia zmian
- v0.1 — szkic
```

---

## 9. Jak pracować z AI iteracyjnie (prompty robocze)

1. **Wywiad:** „Zadaj mi pytania, zanim zaczniesz pisać spec. Wypisz to, czego nie wiesz.”
2. **Szkic:** „Na podstawie odpowiedzi napisz spec v0.1 w sekcjach z szablonu. Braki oznacz jako TBD, założenia jako „Założenie:”.”
3. **Krytyka:** „Wskaż niejednoznaczne wymagania, sprzeczności i kryteria nietestowalne.”
4. **Kryteria:** „Dla każdej historyjki dopisz kryteria: scenariusz poprawny, błędny, brzegowy.”
5. **Zakres:** „Co z tego wypada z PoC? Co przenieść do MVP? Zaproponuj podział na fazy.”
6. **Zmiana:** „Zmień KAT-02 na X, podnieś wersję do v0.2 i dopisz wpis do historii zmian.”

Zasada: AI proponuje, **właściciel produktu zatwierdza**. Założenia AI zawsze oznaczamy.

---

## 10. Checklista jakości specyfikacji

- [ ] Każda historyjka ma kryteria akceptacji.
- [ ] Każde kryterium da się sprawdzić tak/nie.
- [ ] Są scenariusze błędne i brzegowe.
- [ ] Sekcja „Poza zakresem” nie jest pusta.
- [ ] Założenia i otwarte pytania są jawne, z właścicielem.
- [ ] ID wymagań są stabilne i unikalne.
- [ ] Spec ma numer wersji i wpis w historii zmian.
- [ ] Da się ją przeczytać w ok. 10 minut.
- [ ] Język UI i komunikatów błędów jest określony (w ShopEasy: polski).

---

## 11. Powiązania z repozytorium

- W historii gita są już analizy (commit `086106c`: mapa aplikacji, przepływy, wymagania funkcjonalne, user stories i acceptance criteria). Przed pisaniem nowej specyfikacji warto je przejrzeć i powiązać ID wymagań, zamiast tworzyć drugi, równoległy zestaw.
- Reguły biznesowe z `CLAUDE.md` (BR-01: max 5 produktów w koszyku, limit sztuk `min(10, stock)`) są gotowym przykładem formatu „reguła z ID”.
- Identyfikatory w kodzie (BR-xx, KOS-xx, KAT-xx, CHK-xx, REG-xx) — zachowujemy spójność z nimi.

---

## 12. Otwarte pytania do uzupełnienia

- [ ] Kto zatwierdza spec (właściciel produktu / analityk / zespół)?
- [ ] Jak długo trwa cykl PoC → MVP (tydzień, sprint)?
- [ ] Czy feedback zbieramy od uczestników warsztatu, czy od realnych użytkowników?
- [ ] Które metryki są ważne dla demo ShopEasy (konwersja, czas do zakupu, liczba błędów w checkout)?
