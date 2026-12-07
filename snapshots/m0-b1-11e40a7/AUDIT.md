# Presence M0-B batch 1 — independent audit

Date: 2026-12-07. User-provided export: presence-m0-b1.zip, SHA-256 73ccbf4c696a3a800e22b9cbd112bc87204baa4630609be7f2f3fa4fb13a30d4. Provider claimed commit 11e40a73d3a02a60d4484911ca14a62a48512354; previously unavailable on target repository. This is a preserved export, not recovery of provider history.

## Provenance and reproduction
Pinned baseline: https://github.com/Yxiang-828/lovable-anyhow/tree/462bda3c8c5fb5f725a5c34a6d8c2679c21f509f/snapshots/replication-03-edcc9837 .
The exact original ZIP is retained, and selected extracted files are present in export/. Original 16 tests are byte-exact prefix of updated 20; simulator and prior adversarial suite byte-identical. ZIP contains package.json and bun.lock, but not full app. Independent reproduction used previous pinned Node/Vitest 4.1.12/TypeScript 5.9.3 environment (see baseline manifest/config), not Lovable's full app configuration. Strict source-only typecheck passes; complete project check not independently verified.

From independent/ after copying export/src and export/audit/adversarial.test.ts and mutation-b1.py to src and audit:
```sh
npm ci --ignore-scripts --no-audit --no-fund
npx vitest run src/test/presence.test.ts
npx tsc --noEmit
npx vitest run audit/adversarial.test.ts
python3 audit/mutation-b1.py
npx vitest run audit/b1-independent.test.ts
npx vitest run src/test/presence.test.ts
```
Raw outputs under independent/audit/. Mutations restored exact protocol bytes. Original export and independent test sources retained separately. The independent B1 suite has intentionally failing expectations.

## Results
- Original + 4 new regression tests: 20/20 independently pass, 20/20 again after mutation restoration.
- Strict source typecheck: exit 0.
- Prior 13 independent probes: 8 pass, 5 fail; matches provider. Restart test newly green by accident. It is not a completed requirement.
- Six provider targeted mutation checks: all six detected, byte-exact restoration. Script records nonzero exit, not individual failed assertions; do not interpret as exhaustive fault coverage.
- New independent probes: 5 pass, 3 fail.
  - PASS wrong-agent future/duplicate identities cannot poison run cursor/history/conflict flag.
  - PASS conflicts before gap fills retain first accepted event, then apply in order.
  - PASS exact stop redelivery is duplicate; later distinct progress/failed marks zombie.
  - PASS all five later distinct event types after stopped flag zombie.
  - PASS late stop acknowledgement after completion retains completed outcome without zombie.
  - FAIL conflict flag exists in Run but snapshot() omits it.
  - FAIL conflicting payload is lost; anomaly stores type/seq/agent but no payload, so cannot reconstruct both reports.
  - FAIL identical first event from a new simulator incarnation indistinguishable from same-incarnation replay. Stronger oracle than prior broad anomaly predicate.

## Assessment and next scope
Ownership behavior passes in simulated trust domain; no authentication claim. Stop contradiction presentation passes. Conflict classification works for the declared string payload, but evidence and consumer snapshot requirements are incomplete. Preserve original report and expose integrity dimensions separately; never equate reported stop with verified stop. First acceptance ordering retains first event, not necessarily actual truth.

B2: finish conflict visibility and evidence (two new gaps) alongside the four already open event-admission/storage guards: immutable copy on receive and defensive read APIs; runtime schema validation; safe run IDs/cursor maps; safe sequence and bounded gap policy. Keep rejected inputs from consuming sequence or poisoning identity. B3: explicit incarnation and replay after expired lease, distinct from ordinary reconnect; use stronger identical-restart oracle. Then original broader M0 crash/dispatch, multi-agent routing and feasibility gates. Not a complete milestone, no live integration, cloud, DB, UI, deployment or M1.

## Provenance SHA-256
- protocol.ts: aff83cf4522bcffbc46139b0a4e897d9efc8e0a791d57fe07ff1063ac65090e6
- simulator.ts: 1a29f453bd5cdfac6a474c87150b2052beeb6049298ffe2dae6c283876c20dcd
- presence.test.ts: 70c92ba2aa22d0e4ed9fb99803aaa817a18892d9baba4de684e251dd1215d7e6
- original independent probes: 5407a4f93c72ecc451cfd0e5ab7f831b270e098954ec4fb459379ba92ab6bf6c
