# Targeted mutations for M0-B batch 1. Each must make src/test/presence.test.ts fail; source restored byte-exact.
import subprocess, hashlib, pathlib
p = pathlib.Path("src/lib/presence/protocol.ts"); orig = p.read_bytes()
M = {
 "drop ownership check": ('    if (ev.agentId !== run.agentId) return this.anomaly(ev, "wrong_agent");\n', ''),
 "conflict treated as duplicate": ('if (prior.type === ev.type && prior.payload === ev.payload)', 'if (true)'),
 "ignore payload in identity": ('prior.type === ev.type && prior.payload === ev.payload', 'prior.type === ev.type'),
 "conflict overwrites first event": ('      run.conflicted = true;\n', '      run.conflicted = true; run.seen.set(ev.seq, ev);\n      return this.receive(ev);\n'),
 "stop contradiction not flagged": ('run.state === "stopped" || !TERMINAL', '!TERMINAL'),
 "late stop after completion flagged": ('run.state === "stopped" || !TERMINAL.has(ev.type)', 'true'),
}
try:
  for name,(a,b) in M.items():
    s = orig.decode(); assert a in s, name; p.write_text(s.replace(a,b,1))
    rc = subprocess.run(["npx","vitest","run","src/test/presence.test.ts"],capture_output=True).returncode
    print(("KILLED  " if rc else "SURVIVED"), name)
finally:
  p.write_bytes(orig)
print("restored", hashlib.sha256(p.read_bytes()).hexdigest() == hashlib.sha256(orig).hexdigest())
