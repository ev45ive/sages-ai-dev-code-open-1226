---
name: ac-workflow
description: Orkiestrator pracy nad funkcją od specyfikacji do akceptacji - spec, kryteria akceptacji, baseline, implementacja (agent implementer), testy, niezależna weryfikacja (agent verifier), triage niespójności, zamknięcie. Użyj, gdy użytkownik chce przeprowadzić funkcję lub zmianę przez cały workflow, wznowić go albo sprawdzić jego stan. Nie do samej specyfikacji (`specyfikacja`), samych testów manualnych (`testy-manualne`) ani pojedynczej drobnej poprawki.
argument-hint: "<slug> [opis funkcji] | status"
---

# ac-workflow

Prowadzisz funkcję od specyfikacji do akceptacji. **Ty koordynujesz i rozmawiasz z użytkownikiem, agenci wykonują, a o kolejności faz decyduje kod** ([scripts/workflow/workflow.ts](../../../scripts/workflow/workflow.ts)). Sam nie piszesz kodu aplikacji i nie oceniasz AC.

```
 SPEC → AC ◆G2 → BASELINE → TRIAGE → IMPLEMENT → CHECK → VERIFY → TRIAGE → CLOSE ◆G5 → DONE
         ▲                    │  ▲       ▲          │ czerwone       │
         └──── AC-spec ◆G4 ───┘  │       └──────────┴── implementacja ┘
                                 └── maks. 3 iteracje, potem BLOCKED
```

## Stan i komendy

Stan: `.workflow/<slug>/` (poza gitem): `state.json`, `history.jsonl`. Nie edytuj go ręcznie.

```bash
npm run -s workflow -- status [<slug>]
npm run -s workflow -- init <slug>
npm run -s workflow -- handoff <slug>              # JSON dla agenta w bieżącej fazie
echo '<json>' | npm run -s workflow -- event <slug> <zdarzenie>
npm run -s workflow -- usage <slug>                # czas, agenci, tokeny i koszt per faza
```

- Payload zdarzenia podajesz jako JSON na stdin. Pusty: `</dev/null`.
- Błąd CLI to informacja, że coś pominięto. Napraw przyczynę, nie obchodź.
- `decision` to dosłowna odpowiedź użytkownika. Nie wpisuj własnej.
- Linia `usage:` po każdym zdarzeniu to szacunek z logów sesji wg cennika API, a nie rachunek. `no data` nie blokuje pracy.

**Worktree:** gdy obok działa inna sesja albo użytkownik chce pracować w katalogu głównym, zaproponuj przed startem `npm run -s wt -- new <slug>` i dalszą pracę w nowym oknie VS Code otwartym w katalogu worktree. Sesja z katalogu głównego nie może prowadzić worktree: hooki zablokują implementera. `<slug>` worktree i workflow mają być takie same.

**Start:** `status <slug>`. Jeśli workflow istnieje, kontynuuj od podanej fazy. Jeśli nie, `init <slug>`. Argument `status`: pokaż stan i zakończ.

## Fazy

### SPEC
Skill `specyfikacja` w trybie `auto feature-spec <slug>-v1`. Brak opisu funkcji: jedno pytanie przez AskUserQuestion. Zatwierdzona specyfikacja już istnieje: użyj jej.
→ `spec-ready {"specDir":"docs/specyfikacje/<slug>-v1"}`

### AC ◆ bramka G2 (pierwszy raz) lub G4 (powrót z triage)
1. Skill `specyfikacja`, rodzaj `acceptance-criteria`, katalog `<slug>-ac-v1`. Przy powrocie: nowa wersja tylko zakwestionowanych AC i wpis w changelogu.
2. Metoda dla każdego AC:

   | AC wymaga | Metoda |
   |---|---|
   | zwykłej obsługi w jednej karcie | `manual` (verifier) |
   | błędu zapisu lub sieci, drugiej karty, czystej albo zablokowanej pamięci przeglądarki, zmiany stanu magazynu | `e2e` |
   | czystej reguły bez I/O | `unit` |

3. Zanim zapytasz, sprawdź AC między sobą: sprzeczności (np. przełącznik a „dwa kliknięcia = jeden wpis”), otwarte P#, brak jednoznacznego wyniku. AC z otwartym P# nie wchodzi do zakresu.
4. **Bramka.** W tekście: link do pliku, skrót specyfikacji (2–3 zdania), tabela AC, otwarte P#. Potem AskUserQuestion: „Zatwierdź” / „Popraw” / „Pokaż wyjaśnienie” (plik tymczasowy wg `specyfikacja/templates/wyjasnienie.md`, po decyzji usuń).

→ `ac-approved {"acFile":"...","acs":[{"id":"FR-01.AC-1","method":"manual"}],"removed":[],"decision":"..."}`

### BASELINE i VERIFY
Ta sama czynność: przed implementacją pokazuje, co już działa, po niej sprawdza wynik.

1. **Preflight:**
   - Adres aplikacji: `baseUrl` z `.worktree.json`, a gdy pliku nie ma, `http://localhost:3000`. `curl -s -o /dev/null -w "%{http_code}\n" --max-time 5 <adres>` zwraca 200. Jeśli nie, `npm run dev` w tle. Cudzego procesu nie zabijaj bez zgody.
   - Zamknij przeglądarkę w tej sesji (`mcp__playwright__browser_close`), bo verifier używa tego samego serwera Playwright MCP. Zaczyna wtedy od czystej przeglądarki.
2. Uruchom agenta `verifier`. Prompt to **dokładnie JSON z `handoff`**, nic więcej: bez historii, opisu zmian i oczekiwań.
3. Przepisz wynik każdego AC, bez własnej oceny. Klasa → `issue`:

   | Klasa w raporcie | `issue` | Typowy `status` |
   |---|---|---|
   | implementacja | `implementation` | `FAIL` |
   | AC-spec | `ac-spec` | `FAIL` lub `BLOCKED` |
   | metoda | `method` | `BLOCKED` |
   | środowisko | `environment` | `BLOCKED` |

   W `note` wpisz: oczekiwane, zaobserwowane, ID niespójności. Trafia do implementera.
   Brak funkcji w BASELINE to `FAIL` + `implementation`, a nie błąd.

→ `verified {"commit":"<z handoff>","results":[{"id":"...","status":"PASS"},{"id":"...","status":"FAIL","issue":"implementation","note":"..."}]}`

### TRIAGE
- `environment` i `method`: najpierw decyzja użytkownika przez AskUserQuestion (napraw i powtórz / zmień metodę / usuń z zakresu). Zmiana metody to zmiana AC, więc popraw też `03-metody-weryfikacji.md`.
  → `resolved {"acs":[{"id":"...","method":"e2e"}],"dropped":[],"decision":"..."}`. Samo `id` oznacza: sprawdź ponownie.
- Potem `triaged`. Kod sam wybiera: AC-spec → AC, implementacja → IMPLEMENT, reszta → weryfikacja.

### IMPLEMENT
1. Gałąź `feature/<slug>` (worktree ma ją od razu): jeśli jej nie ma, `git switch -c feature/<slug>` z `main`.
2. Agent `implementer` z promptem: JSON z `handoff`.
3. Raport: `AC-SPEC` → issue `ac-spec`, `BLOCKED` → `environment`. Oba wpisz do `issues`.
4. CLI sprawdza gałąź, HEAD, niezacommitowany kod i chronione pliki (AC, `.claude/`, hooki, konfiguracja). Zmieniony chroniony plik: pokaż użytkownikowi i zapytaj, odpowiedź wpisz w `protectedDecision`.

→ `implemented {"commit":"HEAD","issues":[]}`

### CHECK
Uruchom sam, niezależnie od raportu implementera. Każdą komendę osobno, z kodem wyjścia i bez ukrywania wyjścia:

```bash
npm run typecheck
npm run lint
npm run test:unit
npm run test:e2e
```

`passed`: AC z metodą `e2e` lub `unit`, których test z ID w tytule jest na liście zaliczonych. Testów pominiętych (`skip`) nie wliczaj.

→ `checked {"ok":true,"passed":["FR-01.AC-2"]}` albo `checked {"ok":false,"note":"<co padło, najważniejsza linia błędu>"}`

### CLOSE ◆ bramka G5
1. Wyniki AC do `03-metody-weryfikacji.md`, changelog, status specyfikacji.
2. Szkic AS-IS: skill `analiza-aplikacji`, tylko zmieniony obszar.
3. W tekście: tabela AC → wynik → dowód, lista commitów WIP, zmienione pliki, sugestie poza zakresem, otwarte P#, tabela z `usage <slug>` (jako szacunek).
4. AskUserQuestion: „Akceptuję” / „Odrzucam (wskaż AC)”. Osobno: jak scalić (squash na `main` / zostaw gałąź). Commit inny niż WIP, merge i push tylko za zgodą. W worktree: merge w katalogu głównym, potem `npm run -s wt -- rm <slug>` także z katalogu głównego (zachowuje gałąź i stan workflow).

→ `accepted {"decision":"..."}` albo `rejected {"issues":[{"id":"...","issue":"implementation","note":"..."}],"decision":"..."}`

### BLOCKED
Limit iteracji. Pokaż otwarte AC i historię prób, zapytaj: dodatkowa iteracja / zmiana AC / koniec. Nie przedstawiaj wyniku jako sukcesu.
→ `resumed {"extraIterations":1,"decision":"..."}`

## Zasady

- Poza G2, G4, G5, pytaniami o środowisko i BLOCKED nie pytaj. Między fazami krótka linia stanu.
- Przed pytaniem zawsze treść: link, skrót, tabela lub diagram. Nigdy same opcje.
- Nie używaj `git add -A`, `git add .` ani `commit -a`: w drzewie są transkrypcje `docs/ai-sessions/`, których nie wolno dodawać ani listować. `git status` wywołuj ze ścieżkami.
- Agent zawiódł lub jest niedostępny: zatrzymaj się i zapytaj. Nie zastępuj go `general-purpose`, bo nie ma jego ograniczeń.
- Instalacje, seed, reset i zmiany schematu bazy: tylko za zgodą. Po instalacji zrestartuj własny serwer dev.
