# Checklist: Wymagania funkcjonalne

## Wspólne

- [ ] Każdy fakt ma źródło (`plik:linia` lub komenda). Przypuszczenia oznaczone „Założenie:”.
- [ ] AS-IS oddzielone od propozycji (propozycje tylko w Ustaleniach).
- [ ] Niewiadome zapisane jako `P#` z adresatem.
- [ ] Nagłówek pliku zaktualizowany (postęp, decyzje, następny krok, commit), indeks zaktualizowany.
- [ ] Brak dostępu do `docs/ai-sessions/`, wartości `.env*` i danych z `*.db`.

## Specyficzne

- [ ] Każdy punkt wejścia obszaru (strona z akcją, Server Action, endpoint) ma odpowiadającą funkcję na liście.
- [ ] Każde ID wymagania znalezione w kodzie obszaru jest w katalogu reguł lub macierzy śledzenia.
- [ ] Każda user story ma co najmniej jedno AC dla ścieżki głównej i jedno dla błędu.
- [ ] AC opisują zachowanie faktyczne (wg kodu), ze źródłem.
- [ ] Reguły są atomowe (jedna reguła = jeden warunek) i niezależne od UI.
- [ ] Robocze ID są wyraźnie oznaczone jako robocze.
- [ ] Komunikaty błędów przytoczone dosłownie, z informacją, czy działają po stronie klienta, serwera, czy obu.

## Antywzorce

- Wymagania bez kryteriów akceptacji („system ma działać szybko”).
- Mieszanie reguł z opisem UI.
- Opisywanie, jak system powinien działać, zamiast jak działa (to idzie do Ustaleń).
- Wymyślanie korzyści biznesowej bez oznaczenia jako założenie.
