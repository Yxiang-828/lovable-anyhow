from pathlib import Path
import subprocess, re, json, hashlib
from os import environ
p=Path('src/lib/presence/protocol.ts')
original=p.read_bytes(); text=original.decode()
mutants={
 'M1_disable_duplicate_check':('if (run.seen.has(ev.seq)) return this.anomaly(ev, "duplicate");','if (false) return this.anomaly(ev, "duplicate");'),
 'M2_apply_arrival_order':('run.buffer.get(run.appliedSeq + 1)','run.buffer.values().next().value'),
 'M3_expire_lease_immediately':('if (this.now - a.disconnectedAt < this.opts.leaseTicks) continue;','if (false) continue;'),
 'M4_skip_a_reconnect_event':('resume[r.runId] = r.appliedSeq + 1','resume[r.runId] = r.appliedSeq + 2'),
 'M5_disable_late_stop_transition':('if (run.stop === "requested") run.stop = "too_late";','if (false) run.stop = "too_late";'),
 'M6_disable_zombie_detection':('if (!TERMINAL.has(ev.type)) run.zombie = true;','if (false) run.zombie = true;'),
}
results=[]
try:
  for name,(a,b) in mutants.items():
    assert a in text,name
    p.write_text(text.replace(a,b))
    try:
      run=subprocess.run(['./node_modules/.bin/vitest','run','src/test/presence.test.ts','--reporter=verbose'],capture_output=True,text=True,timeout=12,env={**environ,'NO_COLOR':'1'})
      out=run.stdout+'\n'+run.stderr
      failed=re.findall(r'\bTests\s+(\d+) failed',out)
      outcome='KILLED' if run.returncode==1 and failed else ('SURVIVED' if run.returncode==0 else 'INVALID')
      result={'mutant':name,'outcome':outcome,'exit':run.returncode,'failing_tests':int(failed[-1]) if failed else 0}
    except subprocess.TimeoutExpired as e:
      out=str(e); result={'mutant':name,'outcome':'TIMEOUT','exit':None,'failing_tests':None}
    Path('audit',name+'.txt').write_text(out)
    results.append(result);print(json.dumps(result),flush=True)
    p.write_bytes(original)
finally:
  p.write_bytes(original)
assert p.read_bytes()==original
Path('audit/mutation-results.json').write_text(json.dumps({'results':results,'restored_sha256':hashlib.sha256(p.read_bytes()).hexdigest()},indent=2)+'\n')
