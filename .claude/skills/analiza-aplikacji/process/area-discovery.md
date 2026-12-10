# Wykrywanie obszarów aplikacji

Cel: lista obszarów (domen funkcjonalnych) do wyboru, każdy ze slugiem i plikami źródłowymi. Wynik zapisz w indeksie `docs/analizy/README.md` (sekcja „Mapa obszarów”), żeby kolejne uruchomienia nie musiały go odtwarzać.

## Kiedy uruchamiać

- Indeks nie istnieje albo nie ma mapy obszarów.
- Użytkownik wskazał obszar spoza mapy.
- Mapa jest starsza niż istotne zmiany w repo (np. nowy model w schemacie, nowy katalog w `app/`). Sprawdź `git log --oneline -5` i porównaj z commitem zapisanym w indeksie.

## Źródła (w tej kolejności)

| Źródło | Co daje | Przykład w tym repo |
|--------|---------|---------------------|
| CLAUDE.md / README | Opis architektury i domen | Sekcje Architecture, Struktura katalogów |
| Schemat danych | Encje i ich grupy | `prisma/schema.prisma` |
| Routing | Ekrany i grupy tras | `app/(shop)/*`, `app/(auth)/*` |
| API i akcje | Punkty wejścia | `app/api/**/route.ts`, `lib/actions/*.ts` |
| Logika domenowa | Moduły domen | `lib/*.ts`, `lib/constants/*`, `lib/validations/*` |
| Komponenty per domena | Domeny UI | `components/<domena>/` |
| ID wymagań w komentarzach | Grupy wymagań | Grep `\b[A-Z]{2,4}-\d{2}\b` (np. BR-01, KAT-05) |

**Wykluczenia przy szukaniu:** `docs/ai-sessions/`, `node_modules/`, `.next/`, `.env*`, `*.db`.

## Reguły grupowania

- Obszar = spójna domena biznesowa (np. Katalog, Koszyk, Zamówienia, Konto i auth), a nie warstwa techniczna.
- Slug: po polsku, kebab-case, bez polskich znaków (`katalog`, `koszyk`, `zamowienia`, `uzytkownik-auth`).
- Każdy obszar ma listę plików kluczowych (modele, trasy, akcje, logika).
- Elementy przekrojowe (sesja, formatowanie, mocki) przypisz do obszaru, który je najbardziej wykorzystuje, albo wydziel obszar „Wspólne”.

## Format w indeksie

```markdown
## Mapa obszarów
> Wykryto: <data>, commit `<hash>`

| Slug | Obszar | Modele | Trasy / API | Logika |
|------|--------|--------|-------------|--------|
| katalog | Katalog | Category, Product, ProductVariant | /products, /products/[slug] | lib/products.ts |
```

## Prezentacja w AskUserQuestion

- Pytanie o obszary jest `multiSelect: true`.
- Maksymalnie 4 opcje. Gdy obszarów jest więcej: pokaż 4 najważniejsze lub jeszcze nieprzeanalizowane, a resztę wymień w treści pytania jako dostępne przez „Other”.
- W `description` opcji podaj modele i trasy, żeby wybór był świadomy.
