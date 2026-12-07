# Next Lovable — recover first, then a real infrastructure-driven engineering experiment

Do not create a new app, restart the plan, or turn on Cloud. Work only on the existing experimental simulator in a disposable workspace. The goal is to evaluate your engineering process under a realistic situation, not to reproduce an entire product.

## 0. Recover the actual checkpoint (first action)
Latest independently verified revision: https://github.com/Yxiang-828/lovable-anyhow/tree/b054f952f1ed7109d685c4bba6c81feab681abc9/snapshots/m0-b1-11e40a7

Read AUDIT.md. The previous session reported it implemented B2, but stopped without a verified commit, export or raw test outcomes. Do not treat that as completed.
- If you have actual B2 source AND evidence, identify the files and revision, run the tests, compare with B1 and export the checkpoint immediately.
- If you cannot recover B2, explicitly say so. Use the verified B1 ZIP/source, not a blank starter or a reconstruction from conversation. Its independent/ directory has the pinned test environment; copy export/src into its src directory, preserve the existing tests and copy needed audit files. Run the 20 baseline regressions and the independent probes. Use a working copy, not an edit of the archive.
- Read the existing B2 requirements: https://github.com/Yxiang-828/lovable-anyhow/blob/b054f952f1ed7109d685c4bba6c81feab681abc9/prompts/m0-b-batch-2-bounded-admission.md. Identify pass/fail/not-run for conflict snapshot+payload, event immutability, runtime validation, cursor IDs, bounded safe sequences/gaps and prior behavior. Fix only demonstrable missing admission/evidence safeguards needed for the scenario below. Preserve remaining issues as not complete; do not spend the whole session on unrelated edge cases.
- Save a real resumable code/evidence checkpoint before moving further. A narrated progress list is not a checkpoint.

## 1. Situation for investigation
Two independent agents are running on a small device fleet. Each has a stable logical identity; device processes can restart. A separate infrastructure service declares which slot exists, reports health with a freshness timestamp, and owns timed/event-triggered wakes. A communication controller owns run/event history and receives instructions from more than one human-facing surface. Do not invent an independent scheduler or infrastructure truth inside a UI.

At t=0 the owner schedules a wake for agent A at t=10. Agent B remains healthy and works normally. The device hosting A becomes unreachable near t=10. On recovery an old process may still report events, or a new process for the same logical agent may start at sequence 1. The owner opens a different surface, sees health/run status, and requests stop while the last run's outcome is unknown.

Challenge: how can the system safely report and recover the state without starting the same wake twice, confusing a new incarnation with old replay, or pretending the agent actually stopped?

Use a deterministic clock and synthetic adapters only. Investigate these three distinct fault variants:
A. crash AFTER wake admission but BEFORE dispatch;
B. crash AFTER dispatch but BEFORE acknowledgement (the executor may already have performed the work);
C. agent reconnects after expiry, then restarts; delayed old-incarnation event and an identical-content new-incarnation event arrive. Include a stop/finish race. Agent B must remain unaffected.

## 2. Derive the smallest design, then prove it
First write a short contract of which subsystem owns each fact (wake, dispatch/receipt, logical agent vs process instance, health freshness, reported execution outcome). State what can be guaranteed and what is unknowable. Choose and justify the minimum additional implementation; don't just add fields to make assertions pass. Use a synthetic infrastructure adapter with no real connections, secrets, or paid services.

Required observable outcomes:
- Distinguish known pending admission from ambiguous dispatch; no silent retry of ambiguous work, no duplicate side effect in the provided deterministic fixture.
- Preserve a stable logical agent ID and distinguish old process events, identical normal replay, and a new process's identical first message. Old incarnation cannot corrupt current run; keep late evidence inspectable.
- Health becomes stale/unknown when its timestamp expires; missing observation is not healthy and does not imply a process stopped.
- A stop request, reported stopped and actually verified stop are distinct; contradictory later evidence must remain visible. B remains unaffected.
- Sequence/identity validation, conflict evidence, immutable history, and established valid replay continue to work; clearly label any remaining B2 open issues.
- Each UI surface would read authoritative facts, not maintain a competing scheduler or health state. Show a read-model/snapshot in tests; no frontend build required.
- Test all three variants, plus an ordinary execution/reconnect control case. Capture step-by-step event/receipt traces and assert effects/state, not only anomaly names. If you can't model durability in your environment, explicitly label it simulated; no claim about real network or process durability.

Before modifying source, state the test oracle and capture the baseline. Run actual regression/adversarial checks and strict typecheck after each coherent change. Deliberately break one critical recovery rule to show a test detects it; restore exact bytes. If changing an API, document why and adapt prior fixtures without weakening their behavioral assertions.

## 3. Continuity / stop gate
Put the source, runnable dependency/config files, tests, raw command/exit-code logs, contract and a short evidence matrix in the updated checkpoint. Write HANDOFF.md with exact completed checks, unresolved issues, next action and commit. Export a ZIP even if GitHub sync fails; prefer small checkpoints after recovery and each coherent implementation slice, not at the end. Verify any claim of remote Git sync by read-back.

If you cannot recover source or finish the scenario, preserve what truly exists and clearly state the blocker. Stop after this one situation. No general UI, full product rebuild, database, Cloud, real agents, actual device actions, credentials, or Milestone 1. Do not install or modify an external service. Do not report unfinished checks as passing.
