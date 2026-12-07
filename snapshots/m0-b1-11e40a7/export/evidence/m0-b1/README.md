# M0-B batch 1 evidence
Source audit: Yxiang-828/lovable-anyhow@462bda3c snapshots/replication-03-edcc9837 (audit/adversarial.test.ts copied verbatim, sha256 5407a4f9...6bf6c).
- 01-before-adversarial.txt: 9 failed / 4 passed before edits (reproduction).
- 02-after-regression.txt: 20/20 (16 original unchanged + 4 new).
- 03-tsc.txt: project tsc + strict/exactOptionalPropertyTypes/noUncheckedIndexedAccess on presence: no errors.
- 04-after-adversarial.txt: 5 failed / 8 passed. Incarnation probe passes only incidentally (restart seq 1 now reads as a conflict); incarnation semantics remain undefined.
- 05-mutations.txt: 6/6 targeted mutations killed, source restored byte-exact.
Run: npx vitest run src/test/presence.test.ts ; npx vitest run --config audit/vitest.config.ts ; python3 audit/mutation-b1.py
