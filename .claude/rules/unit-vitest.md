---
paths:
  - "**/*.test.ts"
  - "vitest.config.mts"
---

# Testy jednostkowe (Vitest)

Zasady obowiązują przy pracy z plikami `*.test.ts` i z `vitest.config.mts`. Ogólne zasady projektu są w `CLAUDE.md`, a testy E2E w `.claude/rules/e2e-playwright.md`.

## Konwencje

- Plik testu leży obok modułu: `lib/constants/cart.ts` → `lib/constants/cart.test.ts`.
- `*.test.ts` to Vitest, `*.spec.ts` w `e2e/` to Playwright. Nie mieszaj tych sufiksów.
- Importy jawne: `import { describe, expect, it } from 'vitest'` (bez `globals`).
- Alias `@/` działa tak jak w `tsconfig.json` (`vitest.config.mts`).
- Test z pętli `tdd-lite` ma w tytule ID kryterium: `it('FR-05.AC-3: ...', ...)`.

## Zakres

- Tylko czysta logika: `lib/constants/`, `lib/format.ts`, schematy zod w `lib/validations/`, funkcje bez I/O.
- Bez bazy, sieci i `next/headers`. Kod z Prismą (`lib/cart.ts`, `lib/orders.ts`) to temat na testy integracyjne, których jeszcze nie ma. Seed dopuszcza bazę `.workshop/integration.db` (CLAUDE.md).
- Nie mockuj modułu, który testujesz. Przy zależności od czasu użyj `vi.useFakeTimers()`.

## Uruchamianie

- Wszystkie: `npm run test:unit` (`vitest run` przez `scripts/worktree/test-unit.mjs`, przechodzi także bez plików testów).
- Tryb watch: `npm run test:unit:watch`.
- Jeden plik lub test: `npm run test:unit -- lib/constants/cart.test.ts -t "FR-05.AC-3"`.
- Nie uruchamiaj `npx vitest` bezpośrednio: z katalogu `c:\` (mała litera) Vitest ładuje się dwa razy i nie wykonuje żadnego testu. Wrapper wymusza `C:\`.
