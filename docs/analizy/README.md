# Analizy aplikacji

> Prowadzone skillem `analiza-aplikacji`. Ostatnia aktualizacja: 2026-12-11.

## Rejestr analiz

| Plik | Rodzaj | Obszar | Status | Tury | Otwarte pytania | Aktualizacja |
|------|--------|--------|--------|------|-----------------|--------------|
| [przeplyw-katalog-przegladanie-filtrowanie.md](przeplyw-katalog-przegladanie-filtrowanie.md) | Przepływy i scenariusze | katalog (ścieżka `przegladanie-filtrowanie`) | Wstrzymana | 1 | 4 | 2026-12-10 |
| [wymagania-funkcjonalne-katalog.md](wymagania-funkcjonalne-katalog.md) | Wymagania funkcjonalne | katalog | Wstrzymana | 1 | 3 | 2026-12-10 |
| [wymagania-funkcjonalne-ulubione.md](wymagania-funkcjonalne-ulubione.md) | Wymagania funkcjonalne | ulubione | Wstrzymana | 1 | 1 | 2026-12-11 |

## Mapa obszarów
> Wykryto: 2026-12-10, commit `7c66ccc`

| Slug | Obszar | Modele | Trasy / API | Logika |
|------|--------|--------|-------------|--------|
| katalog | Katalog produktów | Category, Product, ProductVariant | `/`, `/products`, `/products/[slug]` | `lib/products.ts`, `components/products/*` |
| koszyk | Koszyk (gość + zalogowany) | CartItem | `/cart`, `GET /api/cart` | `lib/cart.ts`, `lib/actions/cart.ts`, `lib/constants/cart.ts`, `hooks/useCart.ts`, `hooks/cart-limit.ts`, `store/cart.ts`, `components/cart/*` |
| checkout-zamowienia | Checkout i zamówienia | Address, Order, OrderItem, OrderStatusHistory (+ enumy OrderStatus, PaymentMethod, PaymentStatus) | `/checkout/delivery`, `/checkout/payment`, `/checkout/success`, `/account/orders`, `/account/orders/[id]` | `lib/orders.ts`, `lib/actions/checkout.ts`, `lib/payment.ts`, `lib/constants/checkout.ts`, `lib/validations/checkout.ts`, `hooks/order-error.ts` |
| uzytkownik-auth | Konto użytkownika i uwierzytelnianie | User, PasswordResetToken | `/login`, `/register`, `/reset-password`, `/reset-password/confirm`, `/account/profile`, `/api/auth/*` (login, logout, register, session, verify, reset-password) | `lib/session.ts`, `lib/session-token.ts`, `proxy.ts`, `lib/validations/auth.ts`, `lib/email.ts` |
| lojalnosc | Program lojalnościowy | LoyaltyAccount | `/account/loyalty` | `app/(shop)/account/loyalty/page.tsx` |
| ulubione | Ulubione (dodany 2026-12-11) | FavoriteProduct | `/account/favorites`, serca w `/products` | `lib/favorites.ts`, `lib/actions/favorites.ts`, `hooks/useFavorites.ts`, `store/favorites.ts`, `components/favorites/*` |
| wspolne | Wspólne i narzędzia warsztatowe | — | `/debug/emails`, `/workshop/reset`, `/api/workshop/browser-reset` | `lib/db.ts`, `lib/format.ts`, `lib/email.ts` (mock), `lib/utils.ts`, `components/layout/*` |
