# Checklist: Kontrakty API

## Wspólne

- [ ] Każdy fakt ma źródło (`plik:linia` lub komenda). Przypuszczenia oznaczone „Założenie:”.
- [ ] AS-IS oddzielone od propozycji (propozycje tylko w Ustaleniach).
- [ ] Niewiadome zapisane jako `P#` z adresatem.
- [ ] Nagłówek pliku zaktualizowany (postęp, decyzje, następny krok, commit), indeks zaktualizowany.
- [ ] Brak dostępu do `docs/ai-sessions/`, wartości `.env*` i danych z `*.db`.

## Specyficzne

- [ ] Inwentarz kompletny: wszystkie `route.ts` i akcje obszaru (sprawdzone Glob i Grep, nie z pamięci).
- [ ] Każda metoda HTTP w pliku `route.ts` ma kartę.
- [ ] Każda gałąź zwracająca błąd ma wiersz w tabeli błędów.
- [ ] Dla każdej akcji serwerowej sprawdzono, skąd pochodzi `userId` (sesja, nie argument).
- [ ] Sprawdzono, że moduły domenowe nie mają `'use server'`.
- [ ] Efekty uboczne podane w kolejności wykonania.
- [ ] Zależności od zmiennych środowiskowych opisane nazwą, bez wartości.

## Antywzorce

- Opis tylko ścieżki szczęśliwej.
- Kształty odpowiedzi „z głowy”, bez wskazania kodu.
- Pominięcie Server Actions jako „nie API”.
- Mieszanie stanu obecnego z proponowanym kontraktem.
