# Checklist: Przepływy i scenariusze

## Wspólne

- [ ] Każdy fakt ma źródło (`plik:linia` lub komenda). Przypuszczenia oznaczone „Założenie:”.
- [ ] AS-IS oddzielone od propozycji (propozycje tylko w Ustaleniach).
- [ ] Niewiadome zapisane jako `P#` z adresatem.
- [ ] Nagłówek pliku zaktualizowany (postęp, decyzje, następny krok, commit), indeks zaktualizowany.
- [ ] Brak dostępu do `docs/ai-sessions/`, wartości `.env*` i danych z `*.db`.

## Specyficzne

- [ ] Ścieżka ma jednoznaczny start, koniec i warunki wstępne.
- [ ] Każdy krok ścieżki głównej ma punkt w kodzie (plik/funkcja).
- [ ] Kolejność operacji serwerowych odpowiada kodowi (walidacja, płatność, zapis, efekty uboczne).
- [ ] Dla każdej reguły sprawdzono egzekwowanie po stronie klienta i serwera.
- [ ] Każdy wybrany typ scenariusza ma co najmniej jeden wiersz albo uzasadnienie „nie dotyczy”.
- [ ] Komunikaty UI przytoczone dosłownie.
- [ ] Diagram sekwencji zgodny z mapą techniczną (te same kroki i uczestnicy).
- [ ] Zaznaczono, że weryfikacja jest statyczna. Zachowania runtime niepewne → „Założenie:” lub `P#`.

## Antywzorce

- Opis tylko z UI albo tylko z kodu, bez drugiej warstwy.
- Pominięcie ścieżek błędów.
- Mieszanie propozycji z opisem stanu obecnego.
- „Oczekiwane zachowanie” wymyślone bez źródła.
