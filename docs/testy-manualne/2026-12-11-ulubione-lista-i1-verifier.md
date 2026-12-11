# Sesja testów manualnych: ulubione-lista-i1-verifier

> Written for: zespół testujący ShopEasy (dziennik sesji, aktualizowany po każdej turze).

Tryb: auto

## Rola i cel

| Pole | Wartość |
|------|---------|
| Rola testująca | Verifier (niezależny tester, Claude Code), tryb auto |
| Rola użytkownika w aplikacji | Gość, potem zalogowany użytkownik (konto testowe) |
| Cel | Weryfikacja AC FR-08.AC-1, AC-3, AC-4, FR-09.AC-1, FR-10.AC-1, AC-3, FR-11.AC-1, FR-12.AC-1, FR-13.AC-1 (commit bdbc22fdec5c086d102b734e35b5dc7ff4adb229) |
| Środowisko | lokalnie, http://localhost:3000, Windows 11, Playwright MCP |
| Data | 2026-12-11 |

## Dane testowe

| Dane | Wartość | Źródło |
|------|---------|--------|
| Konto testowe | test@shopeasy.pl (hasło: zgodnie z CLAUDE.md, nie zapisywać) | CLAUDE.md |
| AC | docs/specyfikacje/ulubione-lista-ac-v1/02-kryteria-akceptacji.md | wejście |

## Stan wyjściowy (przed testami)

Fakty (K-1, seq 4-10, snapshot po zalogowaniu, GET /api/cart):

- Ulubione konta (kolejność na liście od góry): 1. Świeca sojowa ZenLight Lawendowa (39,99 zł), 2. Powerbank UltraCharge 20000 (149,99 zł), 3. Sneakersy UrbanRun Pro (279,99 zł, „Niedostępny”), 4. T-shirt bawełniany BasicTee (49,99 zł).
- Koszyk konta (GET /api/cart, 200): T-shirt bawełniany BasicTee, ilość 2. Brak innych pozycji.
- Przeglądarka: gość, brak sesji (przekierowanie na /login przy wejściu na /account/favorites).
- Założenie: stan ulubionych/koszyka gościa w przeglądarce nie był sprawdzany przed logowaniem (brak sposobu w UI poza katalogiem).

## Plan

1. K-1 FR-12.AC-1: gość otwiera adres listy.
2. K-2 FR-09.AC-1: menu konta na Profil / Historia zamówień / Program lojalnościowy.
3. K-3 FR-08.AC-1: zawartość listy vs katalog, zdjęcie/nazwa/cena, klik nazwy.
4. K-4 FR-08.AC-3: produkt ze stanem 0.
5. K-5 FR-08.AC-4: kolejność, nowo dodany jako pierwszy.
6. K-6 FR-10.AC-1: usunięcie serca na liście.
7. K-7 FR-13.AC-1: Dodaj do koszyka z listy.
8. K-8 FR-10.AC-3 + FR-11.AC-1: usunięcie ostatniego produktu, pusta lista.
9. Sprzątanie: przywrócenie ulubionych (w oryginalnej kolejności) i koszyka.

## Wykonane kroki

| Krok | Status | Zdarzenia (seq) | Uwagi |
|------|--------|-----------------|-------|
| K-1 | PASS | 3-10 | Wejście gościa na /account/favorites: przekierowanie na /login?next=%2Faccount%2Ffavorites; po POST /api/auth/login (200) strona /account/favorites z listą. |
