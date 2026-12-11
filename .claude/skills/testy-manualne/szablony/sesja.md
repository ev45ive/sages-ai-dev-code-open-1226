# Sesja testów manualnych: <nazwa>

> Written for: zespół testujący ShopEasy (dziennik sesji, aktualizowany po każdej turze).

## Rola i cel

| Pole | Wartość |
|------|---------|
| Rola testująca | <np. Tester manualny + asystent AI (Claude Code)> |
| Rola użytkownika w aplikacji | <np. Gość / zalogowany użytkownik (konto testowe)> |
| Cel | <jedno zdanie> |
| Środowisko | <np. lokalnie, http://localhost:3000, Windows 11, Playwright MCP> |
| Data | <YYYY-MM-DD> |

## Dane testowe

| Dane | Wartość | Źródło |
|------|---------|--------|
| Konto testowe | <nazwa konta, np. test@shopeasy.pl> (hasło: zgodnie z CLAUDE.md, nie zapisywać) | <źródło> |
| Produkty | <nazwa, cena> | <strona> |

## Plan

1. <krok zaplanowany>
2. <krok zaplanowany>

## Wykonane kroki

| # | Autor (user/claude) | Krok | Zdarzenia trackera (seq) | Wynik | Status |
|---|---------------------|------|--------------------------|-------|--------|
| 1 | <user/claude> | <opis> | <np. 2–4> | <wynik, dane z API> | <OK / Błąd / Nie sprawdzono> |

## Stan po turze

- <np. koszyk: produkt X, ilość 2, cena 59,99 zł (GET /api/cart, 200)>

## Obserwacje i problemy

### O-1: <tytuł> (ważność: <wysoka/średnia/niska>, status: <do potwierdzenia / potwierdzone / zamknięte>)

- Fakt: <co zaobserwowano, z numerem zdarzenia trackera lub odpowiedzią API>.
- Założenie: <jeśli dotyczy, oznaczone jako niepotwierdzone>.
- Do zrobienia: <co sprawdzić>.

## Nie sprawdzono

- <lista>

## Stan sesji

- Przeglądarka: <karta, adres, zalogowany użytkownik>.
- Serwer dev: <uruchomiony w tle / nie>.
- Zmiany w repozytorium: <brak zmian w kodzie / lista>.

## Dziennik zmian

| Data | Tura | Zmiana |
|------|------|--------|
| <YYYY-MM-DD> | 1 | Utworzenie dziennika sesji |
