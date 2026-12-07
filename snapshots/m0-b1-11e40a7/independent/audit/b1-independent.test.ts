import { describe, it, expect } from "vitest";
import { ControlPlane, type AgentEvent, type EventType } from "../src/lib/presence/protocol";
import { SimAgent } from "../src/lib/presence/simulator";
const ev = (seq: number, type: EventType, agentId = "a", payload?: string): AgentEvent =>
  payload === undefined ? { runId: "r", agentId, seq, type } : { runId: "r", agentId, seq, type, payload };
function fresh() {
  const p = new ControlPlane({ leaseTicks: 5 }); p.registerAgent("a"); p.registerAgent("b"); p.createRun("r", "a"); return p;
}
describe("independent B1 behavior", () => {
  it("foreign future and duplicate-identity events cannot poison owner cursor, buffer, history or conflict status", () => {
    const p = fresh();
    p.receive(ev(3, "completed", "b"));
    p.receive(ev(1, "started"));
    p.receive(ev(1, "failed", "b"));
    p.receive(ev(2, "progress"));
    expect(p.snapshot("r")).toMatchObject({ state: "running", appliedSeq: 2, buffered: 0 });
    expect(p.runs.get("r")!.conflicted).toBe(false);
    p.receive(ev(3, "completed"));
    expect(p.snapshot("r")).toMatchObject({ state: "completed", appliedSeq: 3 });
    expect(p.anomalies.map(a => a.kind)).toEqual(["wrong_agent", "wrong_agent"]);
  });
  it("conflict before gap fills preserves first accepted event and resolves sequence correctly", () => {
    const p = fresh();
    p.receive(ev(3,"completed")); p.receive(ev(3,"completed")); p.receive(ev(3,"failed"));
    p.receive(ev(2,"progress")); p.receive(ev(1,"started"));
    expect(p.runs.get("r")!.log.map(e=>e.type)).toEqual(["started","progress","completed"]);
    expect(p.snapshot("r")).toMatchObject({state:"completed",appliedSeq:3,buffered:0});
    expect(p.runs.get("r")!.conflicted).toBe(true);
    expect(p.anomalies.map(a=>a.kind)).toEqual(["duplicate","conflicting_duplicate"]);
  });
  it("exact duplicate stop does not confuse actual activity after stop", () => {
    const p=fresh();p.receive(ev(1,"started"));p.requestStop("r");p.receive(ev(2,"stopped"));p.receive(ev(2,"stopped"));
    expect(p.snapshot("r")).toMatchObject({state:"stopped",zombie:false,appliedSeq:2});
    p.receive(ev(4,"failed"));p.receive(ev(3,"progress"));
    expect(p.snapshot("r")).toMatchObject({state:"stopped",zombie:true,appliedSeq:4});
    expect(p.runs.get("r")!.log.map(e=>e.type)).toEqual(["started","stopped","progress","failed"]);
  });
  it("observes stop contradiction for every later distinct event type", () => {
    for (const type of ["started","progress","completed","failed","stopped"] as const) {
      const p=fresh();p.receive(ev(1,"started"));p.requestStop("r");p.receive(ev(2,"stopped"));p.receive(ev(3,type));
      expect(p.snapshot("r")).toMatchObject({state:"stopped",zombie:true,appliedSeq:3});
    }
  });
  it("late stop acknowledgement after completion is not zombie activity", () => {
    const p=fresh();p.receive(ev(1,"started"));p.requestStop("r");p.receive(ev(3,"stopped"));p.receive(ev(2,"completed"));
    expect(p.snapshot("r")).toMatchObject({state:"completed",stop:"too_late",zombie:false,appliedSeq:3});
  });
});
describe("unmet contract and stronger restart oracle", () => {
  it("makes conflict uncertainty visible in the consumer-facing snapshot", () => {
    const p=fresh();p.receive(ev(1,"started"));p.receive(ev(1,"completed"));
    expect(p.snapshot("r")).toMatchObject({conflicted:true});
  });
  it("retains the actual rejected payload as evidence without overwriting the first event", () => {
    const p=fresh();p.receive(ev(1,"progress","a","first"));p.receive(ev(1,"progress","a","second"));
    expect(p.runs.get("r")!.log[0]!.payload).toBe("first");
    // The conflicting payload must be recoverable from the evidence, not merely the event type.
    expect(JSON.stringify(p.anomalies)).toContain("second");
  });
  it("distinguishes a reboot emitting identical content from ordinary same-incarnation redelivery", () => {
    const a=fresh(); const old=new SimAgent("a");const first=old.emit("r","started");a.receive(first);a.disconnect("a");a.reconnect("a");a.receive(first);
    const b=fresh(); const original=new SimAgent("a");b.receive(original.emit("r","started"));b.disconnect("a");const restarted=new SimAgent("a");b.reconnect("a");b.receive(restarted.emit("r","started"));
    expect(a.anomalies.map(x=>x.kind)).toEqual(["duplicate"]);
    // Deliberately require distinguishability even when payload and type are identical.
    // The next revision must introduce explicit incarnation data/handshake; adapt the fixture to that documented API.
    expect(b.anomalies.map(x=>x.kind)).not.toEqual(a.anomalies.map(x=>x.kind));
  });
});
