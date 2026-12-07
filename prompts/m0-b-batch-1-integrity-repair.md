Continue Presence Milestone 0 from the verified third-session snapshot:

https://github.com/Yxiang-828/lovable-anyhow/tree/462bda3c8c5fb5f725a5c34a6d8c2679c21f509f/snapshots/replication-03-edcc9837

Read AUDIT.md, the original src/ files and audit/adversarial.test.ts. The original 16 tests passed independently, but nine further integrity/recovery probes exposed gaps. Six deliberate mutations were detected. This is a partial replication, not a completed M0.

**Task: M0-B, batch 1 — fix the three highest-priority protocol defects only.**

1. Enforce run ownership at event admission. Reject mismatched agent identity without altering the run, its sequence cursor or its buffered events. Do not claim authenticated transport.
2. Distinguish identical redelivery from conflicting events sharing a run/sequence identity. Preserve conflicting evidence, expose uncertainty, and never silently overwrite the prior report.
3. Preserve the distinction between a reported terminal outcome and its integrity status. If an agent reports stopped and subsequently completed or emits progress, retain the historical report and expose the contradiction in the run snapshot. Do not claim stop was independently verified.

Before editing, reproduce the original baseline and relevant failing probes. Write down the intended contract and the expected failure for each defect. Make minimal changes in a new revision; preserve the original snapshot.

For each fix, run the relevant regression test, all original behavioral tests, the independent adversarial suite and strict typecheck. Keep the other six gaps visible as unresolved; do not weaken assertions, hide failures or change expectations simply to obtain a green suite. If an intentional schema/contract change requires adjusting an old assertion, record the exact reason and preserve its behavioral intent. Run targeted mutation checks proving the new assertions catch the defect.

Save raw before/after results, the diff, contract decisions, exact commit and a short pass/fail/not-run table. Verify any GitHub push by reading back the commit; if unavailable, export the changed files, dependencies/config, tests, results and handoff as a ZIP.

Stop after batch 1. No UI, no database, no Cloud, no real agents, no deployment, no Milestone 1. If interrupted, preserve the actual checkpoint and label unfinished work honestly.
