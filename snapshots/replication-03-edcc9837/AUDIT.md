# Presence Milestone 0 — independent audit of third-session export

Date: 2026-12-07. Scope: a separate prototype replication, not recovery of the first session's 35 tests. No implementation changes, real agents, database, cloud, deployment, or Milestone 1.

## Provenance

The user supplied `presence-m0.zip`, SHA-256 `bab3636956fa983d28f955f8f448c4e52f63a518ef85b588a5e4028e6a40a3b9`. Lovable reported a fix at commit `edcc9837c443833a4c25cb79f8487dd755712158`; GitHub did not contain that commit when checked. This checkpoint preserves the export, not that original Git history. The three TypeScript files under src/ are byte-exact extracted originals. The saved Lovable output is under docs/. No original package manifest, lockfile, full application, baseline or reviewer records were supplied. The manifest, lockfile and configuration here belong to the independent reproduction only.

Original SHA-256 values:
- protocol.ts: 8490e79a800bfbbeb678457d6a2a9dc89eed2433b89420dd9116f18368df534c
- simulator.ts: 1a29f453bd5cdfac6a474c87150b2052beeb6049298ffe2dae6c283876c20dcd
- presence.test.ts: 205936551bc1654808be9c908d286590e21c157c8e3acc7d9ad4b13c29274601

## Reproduction

Node v24.22.3, Vitest 4.1.12 (same version as Lovable's output), TypeScript 5.9.3, independent Node environment and @ alias. From this directory:

```sh
npm ci --ignore-scripts --no-audit --no-fund
npx vitest run src/test/presence.test.ts
npx tsc --noEmit
npx vitest run audit/adversarial.test.ts
python3 audit/mutation-check.py
```

The adversarial suite intentionally contains nine expectations not satisfied by the export; its nonzero exit is evidence, not a broken setup. Mutation checks deliberately alter the working copy of protocol.ts and restore its exact original bytes in finally. Run only on this isolated snapshot. Raw outputs are in audit/. The TypeScript check covers original src with strict, exactOptionalPropertyTypes and noUncheckedIndexedAccess enabled; it does not prove the unseen complete project type-checks.

## Results

- Original suite: 16/16 pass independently.
- Strict source typecheck: pass.
- Additional positive probes: 4/4 pass, including all 24 arrival permutations with duplicates, 2,000 seeded interleavings of four runs, replay before lease expiry, and recording progress following a stop report.
- Additional proposed integrity/recovery probes: 9/9 expose gaps (4 passed and 9 failed in total across the independent suite).
- Mutation sensitivity: 6/6 killed (duplicate detection, ordering, premature lease expiry, omitted reconnect event, late-stop transition, zombie detection); source restored byte-exact. No claim of exhaustive coverage.

## Independent findings

| Probe | Observed issue | Assessment |
|---|---|---|
| Owner validation | A different registered agent's event completes another agent's run | High, core integrity |
| Conflicting duplicate | Equal run/sequence but distinct event type collapses to ordinary duplicate | High, preserve conflict rather than first arrival as unquestioned truth |
| Contradictory terminal | stopped followed by completed yields an activity-after-terminal anomaly but no zombie/uncertainty in snapshot | High, preserve prior report and expose contradiction; reported stop is not verified |
| Reconnect after expiry | resume cursor excludes lost run | Medium, recovery-policy gap; late evidence may be retained but normal replay omits it |
| Event immutability | Buffered reference can change before apply | Medium, copy/freeze validated inputs; immutable evidence |
| Special run id | __proto__ is not an own cursor-map property | Low, use safe map or validated IDs |
| Runtime event schema | Unrecognized type advances sequence | Medium, runtime validation |
| Sequence bounds | Unsafe integer can buffer; no bounded gap policy | Medium, enforce safe range/bounds |
| Agent restart | New in-memory simulator resets sequence; treated as duplicate | Medium, explicit incarnation/recovery semantics |

These are additional independently defined expectations, not nine failures of the original suite or proof of actual remote compromise. The prototype has no authenticated network transport. The deliberate tests should be treated as design requirements for the next revision only after deciding their contracts.

## Original broader M0 status

| Acceptance item | Evidence/status |
|---|---|
| Duplicate and out-of-order delivery | PASS for valid nonconflicting events in simulated memory |
| Reconnect | PASS for logical reconnect before expiry; expiry recovery gap |
| Agent restart | FAIL against independent incarnation probe |
| Crash before dispatch / crash before acknowledgment | NOT RUN; no dispatch/ack durability model |
| Stop/finish race | PASS for ordered reported outcomes in narrow simulator; contradictory terminal evidence gap |
| Agent claims stop but continues | PASS for explicit later progress detection; contradiction-only case fails independent snapshot probe; silent activity inherently unobservable |
| Shared channels and mentions; four placeholder capability declarations | NOT IMPLEMENTED in this export (one synthetic simulator with interleaved runs) |
| Baseline and independent network/browser/scheduling probes | NOT RECOVERED / NOT RUN |
| Full requirements traceability, ordered original work log, milestone gate | NOT RECOVERED / NOT RUN; this document is a limited independent audit |
| Database, live agents, published site | NOT RUN, outside authorized scope |

## Recommendation

Keep this snapshot immutable. First define run ownership, event identity and conflict behavior, stop-report versus observation/integrity status, incarnation and reconnect/lease/replay behavior. Add runtime schema validation, immutable evidence and bounded replay. Use failing independent probes to drive fixes in a separate revision, and preserve evidence without pretending to recover missing tests. Then address dispatch/ack crash boundaries, shared channels and mention routing, the four agent capability declarations and the remaining feasibility probes. Do not declare Milestone 0 complete or begin Milestone 1 from this narrow export.

Public checkpoint contains only synthetic source, original ZIP, reproduction setup, and audit evidence; no private memory artifacts. Export is not a working full Lovable app and does not establish live Git sync.
