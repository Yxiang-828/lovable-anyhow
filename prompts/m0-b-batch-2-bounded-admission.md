# Presence M0-B2 — event integrity and bounded admission

Resume from the preserved B1 checkpoint in this repository: snapshots/m0-b1-11e40a7/. Read AUDIT.md, export/src, export/evidence/m0-b1, and independent/audit/b1-independent.test.ts. The actual export is presence-m0-b1.zip, SHA-256 73ccbf4c696a3a800e22b9cbd112bc87204baa4630609be7f2f3fa4fb13a30d4. Reproduce first; do not rewrite the archived baseline.

Independently verified: 20/20 regressions, strict isolated source typecheck, 8/13 prior probes (restart accidental pass), 6/6 provider targeted mutations, 5/8 new probes. Wrong-owner checks and stop contradictions work; conflict classification works but the snapshot hides the conflict and the rejected payload is discarded.

**Batch B2 scope — six acceptance requirements only:**
1. Expose conflict status to snapshot consumers. Preserve historical accepted outcome, but show conflict/uncertainty separately. Preserve actual conflicting events including distinct payloads and identity, with the first accepted report untouched.
2. Make accepted event records immutable at the receive boundary, including buffered events, identity records and applied history. Prevent external callers from mutating authoritative records via returned collections or objects; keep query APIs defensive.
3. Validate the runtime event contract before admission: run/agent identifiers, allowed type, safe sequence integer, optional payload type. Reject unknown/malformed events without consuming cursor, poisoning duplicate state or buffering. Document the chosen contract.
4. Use safe resume-cursor maps or explicit validated IDs; demonstrate __proto__ and other problematic property names cannot silently vanish or corrupt lookup.
5. Reject non-positive, fractional, non-finite and unsafe integers. Bound forward sequence gap and buffer; define explicit rejection/recovery behavior at the boundary, including safe next-cursor arithmetic.
6. Preserve all prior valid replay, ownership, first-event conflict policy and stop/finish semantics. Keep both accepted and conflicting evidence inspectable; exact duplicates must stay harmless.

Test each behavior with before/after regression checks, adversarial combinations, and targeted mutations. Keep original test semantics even if snapshot schema assertions need deliberate compatibility updates. Report tests that are not run or remain failing; don't claim general safety or network authentication. Reproduce the stronger restart test, which must remain open until B3; do not force it green. Replay after lease expiry also remains B3.

Commit separately, verify actual GitHub read-back or export full updated source/config/lock/tests/evidence as ZIP. Include raw commands, exit codes, mutation results, restored source hash, diff and pass/fail/not-run table. Stop after B2. No UI, database, real agents, paid services, Cloud, deployment or Milestone 1.
