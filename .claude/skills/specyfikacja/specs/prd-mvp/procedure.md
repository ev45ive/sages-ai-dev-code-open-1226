# Procedura: PRD MVP

Cel: najmniejszy produkt do użycia przez realnych użytkowników. Zawiera wszystko z MUST, metryki, NFR, reguły biznesowe i fazy dostawy.

## Pytania konfiguracyjne (AskUserQuestion, maks. 4 na turę)

1. Wynik PoC: co zostaje, co odpada? (źródło: `docs/specyfikacje/<poc-slug>/` lub opis)
2. Jakie metryki pokazują, że MVP działa? (konwersja, czas, błędy)
3. Które wymagania niefunkcjonalne są krytyczne? (język, wydajność, dostępność, bezpieczeństwo)
4. Jakie integracje są w MVP? (płatności, email, inne)

## Kolejność sekcji

1. Cel i kontekst
2. Persony i metryki sukcesu
3. Zakres i fazy dostawy
4. Wymagania funkcjonalne (MoSCoW)
5. Wymagania niefunkcjonalne
6. Reguły biznesowe (BR-ID)
7. Dane i integracje
8. Historyjki i kryteria akceptacji
9. Ryzyka i założenia

## Domyślne ustawienia auto

- FR: MUST + SHOULD. COULD → „Poza zakresem”.
- Metryki i NFR bez źródła → `P#`, nie wpisuj wartości.
- Reguły BR tylko z kodu lub źródeł, ze wskazaniem pliku.

## Wynik

`docs/specyfikacje/<slug>/` z plikami wg [template.md](template.md).
