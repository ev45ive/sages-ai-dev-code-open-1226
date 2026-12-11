# 3. Metody weryfikacji

`manual`: agent `verifier` w przeglądarce. `e2e`: test Playwright z ID kryterium w tytule.

| AC | Metoda | Uzasadnienie | Wynik (commit bdbc22f) | Dowód |
|----|--------|--------------|--------|-------|
| FR-08.AC-1 | manual | zwykła obsługa | PASS | [i1](../../testy-manualne/2026-12-11-ulubione-lista-i1-verifier.md) |
| FR-08.AC-2 | e2e | wymaga drugiego konta | PASS | `e2e/favorites-list.spec.ts` |
| FR-08.AC-3 | manual | zwykła obsługa | PASS | [i1](../../testy-manualne/2026-12-11-ulubione-lista-i1-verifier.md) |
| FR-08.AC-4 | manual | zwykła obsługa | PASS | [i1](../../testy-manualne/2026-12-11-ulubione-lista-i1-verifier.md) |
| FR-09.AC-1 | manual | zwykła obsługa | PASS | [i1](../../testy-manualne/2026-12-11-ulubione-lista-i1-verifier.md) |
| FR-10.AC-1 | manual | zwykła obsługa | PASS | [i1](../../testy-manualne/2026-12-11-ulubione-lista-i1-verifier.md) |
| FR-10.AC-2 | e2e | wymaga błędu zapisu | PASS | `e2e/favorites-list.spec.ts` |
| FR-10.AC-3 | manual | zwykła obsługa | PASS | [i1](../../testy-manualne/2026-12-11-ulubione-lista-i1-verifier.md) |
| FR-11.AC-1 | manual | zwykła obsługa | PASS | [i1](../../testy-manualne/2026-12-11-ulubione-lista-i1-verifier.md) |
| FR-12.AC-1 | manual | zwykła obsługa | PASS | [i1](../../testy-manualne/2026-12-11-ulubione-lista-i1-verifier.md) |
| FR-12.AC-2 | e2e | wymaga konta bez ulubionych i czystej przeglądarki | PASS | `e2e/favorites-list.spec.ts` |
| FR-13.AC-1 | manual | zwykła obsługa | PASS | [i1](../../testy-manualne/2026-12-11-ulubione-lista-i1-verifier.md) |
