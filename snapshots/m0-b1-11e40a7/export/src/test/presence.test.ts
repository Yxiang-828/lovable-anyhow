import { describe, expect, it } from "vitest";
import { ControlPlane } from "@/lib/presence/protocol";
import { deliver, simulate, type Step } from "@/lib/presence/simulator";

const ev = (seq: number, type: any, runId = "r1") => ({ runId, agentId: "a", seq, type });
const fresh = () => { const cp = new ControlPlane({ leaseTicks: 5 }); cp.registerAgent("a"); cp.createRun("r1", "a"); return cp; };
const CHAOS = { duplicateRate: 0.5, reorder: true };
const SEEDS = Array.from({ length: 200 }, (_, i) => i + 1);

describe("duplicates and ordering", () => {
  it("ignores duplicates and records them", () => {
    const cp = fresh();
    cp.receive(ev(1, "started")); cp.receive(ev(1, "started")); cp.receive(ev(2, "completed"));
    expect(cp.snapshot("r1")).toMatchObject({ state: "completed", appliedSeq: 2 });
    expect(cp.anomalies.map((a) => a.kind)).toEqual(["duplicate"]);
  });
  it("buffers out-of-order events until the gap fills", () => {
    const cp = fresh();
    cp.receive(ev(3, "completed")); cp.receive(ev(2, "progress"));
    expect(cp.snapshot("r1")).toMatchObject({ state: "pending", appliedSeq: 0, buffered: 2 });
    cp.receive(ev(1, "started"));
    expect(cp.snapshot("r1")).toMatchObject({ state: "completed", appliedSeq: 3, buffered: 0 });
  });
  it("rejects invalid seq and unknown runs", () => {
    const cp = fresh();
    cp.receive(ev(0, "started")); cp.receive(ev(1, "started", "nope"));
    expect(cp.anomalies.map((a) => a.kind)).toEqual(["invalid_seq", "unknown_run"]);
  });
  it("final state is identical across 200 chaotic deliveries", () => {
    const steps: Step[] = ["started", "progress", "progress", "completed"].map((type) => ({ op: "emit", runId: "r1", type } as Step));
    for (const seed of SEEDS) {
      const s = simulate(["r1"], steps, seed, CHAOS).snapshot("r1");
      expect(s).toEqual({ state: "completed", stop: "none", appliedSeq: 4, zombie: false, buffered: 0 });
    }
  });
  it("simulator is deterministic per seed", () => {
    const evs = [1, 2, 3, 4].map((n) => ev(n, "progress"));
    expect(deliver(evs, 7, CHAOS)).toEqual(deliver(evs, 7, CHAOS));
  });
});

describe("disconnect and reconnect", () => {
  it("resumes from last applied seq and replays the missed events", () => {
    const steps: Step[] = [
      { op: "emit", runId: "r1", type: "started" }, { op: "disconnect" },
      { op: "emit", runId: "r1", type: "progress" }, { op: "emit", runId: "r1", type: "completed" },
      { op: "tick", n: 2 }, { op: "reconnect" },
    ];
    for (const seed of SEEDS) expect(simulate(["r1"], steps, seed, CHAOS, { leaseTicks: 5 }).snapshot("r1")).toMatchObject({ state: "completed", appliedSeq: 3 });
  });
  it("marks runs lost after the lease and keeps lost final", () => {
    const steps: Step[] = [
      { op: "emit", runId: "r1", type: "started" }, { op: "disconnect" },
      { op: "emit", runId: "r1", type: "completed" }, { op: "tick", n: 5 }, { op: "reconnect" },
    ];
    const cp = simulate(["r1"], steps, 1, CHAOS, { leaseTicks: 5 });
    expect(cp.snapshot("r1").state).toBe("lost");
  });
  it("events arriving after lost are anomalies, not state changes", () => {
    const cp = fresh();
    cp.receive(ev(1, "started")); cp.disconnect("a"); cp.tick(5); cp.reconnect("a");
    cp.receive(ev(2, "completed"));
    expect(cp.snapshot("r1").state).toBe("lost");
    expect(cp.anomalies.at(-1)?.kind).toBe("event_after_lost");
  });
  it("reconnect within lease keeps the run alive", () => {
    const cp = fresh();
    cp.receive(ev(1, "started")); cp.disconnect("a"); cp.tick(4);
    expect(cp.reconnect("a")).toEqual({ r1: 2 });
    cp.tick(10);
    expect(cp.snapshot("r1").state).toBe("running");
  });
});

describe("stop vs completion races", () => {
  it("stop acknowledged → stopped", () => {
    const cp = fresh();
    cp.receive(ev(1, "started")); expect(cp.requestStop("r1")).toBe("requested");
    cp.receive(ev(2, "stopped"));
    expect(cp.snapshot("r1")).toMatchObject({ state: "stopped", stop: "acknowledged" });
  });
  it("completion beats the stop → completed, stop too_late", () => {
    const cp = fresh();
    cp.receive(ev(1, "started")); cp.requestStop("r1");
    cp.receive(ev(2, "completed")); cp.receive(ev(3, "stopped"));
    expect(cp.snapshot("r1")).toMatchObject({ state: "completed", stop: "too_late", zombie: false });
    expect(cp.anomalies.at(-1)?.kind).toBe("activity_after_terminal");
  });
  it("stop requested after completion is too_late", () => {
    const cp = fresh();
    cp.receive(ev(1, "started")); cp.receive(ev(2, "completed"));
    expect(cp.requestStop("r1")).toBe("too_late");
  });
  it("seq order, not arrival order, decides the race", () => {
    const steps: Step[] = [
      { op: "emit", runId: "r1", type: "started" }, { op: "stop", runId: "r1" },
      { op: "emit", runId: "r1", type: "completed" }, { op: "emit", runId: "r1", type: "stopped" },
    ];
    for (const seed of SEEDS) expect(simulate(["r1"], steps, seed, CHAOS).snapshot("r1")).toMatchObject({ state: "completed", stop: "too_late" });
  });
});

describe("agent claims stopped but keeps working", () => {
  it("flags zombie, keeps stopped, records each violation", () => {
    const cp = fresh();
    cp.receive(ev(1, "started")); cp.requestStop("r1"); cp.receive(ev(2, "stopped"));
    cp.receive(ev(4, "completed")); cp.receive(ev(3, "progress"));
    expect(cp.snapshot("r1")).toMatchObject({ state: "stopped", stop: "acknowledged", zombie: true, appliedSeq: 4 });
    expect(cp.anomalies.filter((a) => a.kind === "activity_after_terminal").map((a) => a.seq)).toEqual([3, 4]);
  });
  it("zombie detection holds under chaos", () => {
    const steps: Step[] = [
      { op: "emit", runId: "r1", type: "started" }, { op: "stop", runId: "r1" },
      { op: "emit", runId: "r1", type: "stopped" }, { op: "emit", runId: "r1", type: "progress" },
    ];
    for (const seed of SEEDS) expect(simulate(["r1"], steps, seed, CHAOS).snapshot("r1")).toMatchObject({ state: "stopped", zombie: true });
  });
  it("runs are isolated from each other", () => {
    const steps: Step[] = [
      { op: "emit", runId: "r1", type: "started" }, { op: "emit", runId: "r2", type: "started" },
      { op: "emit", runId: "r1", type: "stopped" }, { op: "emit", runId: "r1", type: "progress" },
      { op: "emit", runId: "r2", type: "completed" },
    ];
    const cp = simulate(["r1", "r2"], steps, 3, CHAOS);
    expect(cp.snapshot("r2")).toMatchObject({ state: "completed", zombie: false });
    expect(cp.snapshot("r1").zombie).toBe(true);
  });
});

describe("M0-B batch 1: ownership, conflicting duplicates, contradicted stop reports", () => {
  const two = () => { const cp = fresh(); cp.registerAgent("b"); return cp; };
  it("rejects another agent's event without touching the run or consuming the seq", () => {
    const cp = two();
    cp.receive({ ...ev(1, "completed"), agentId: "b" });
    expect(cp.snapshot("r1")).toMatchObject({ state: "pending", appliedSeq: 0, buffered: 0 });
    expect(cp.anomalies.map((a) => [a.kind, a.agentId])).toEqual([["wrong_agent", "b"]]);
    cp.receive(ev(1, "started"));
    expect(cp.snapshot("r1")).toMatchObject({ state: "running", appliedSeq: 1 });
  });
  it("identical redelivery is a duplicate; same seq with different content is a conflict", () => {
    const cp = fresh();
    cp.receive(ev(1, "started")); cp.receive(ev(1, "started")); cp.receive(ev(1, "completed"));
    expect(cp.anomalies.map((a) => a.kind)).toEqual(["duplicate", "conflicting_duplicate"]);
    expect(cp.snapshot("r1").state).toBe("running");
    expect(cp.runs.get("r1")!.conflicted).toBe(true);
    expect(cp.runs.get("r1")!.log.map((e) => e.type)).toEqual(["started"]);
  });
  it("differing payload on the same seq is a conflict", () => {
    const cp = fresh();
    cp.receive({ ...ev(1, "progress"), payload: "x" }); cp.receive({ ...ev(1, "progress"), payload: "y" });
    expect(cp.anomalies.map((a) => a.kind)).toEqual(["conflicting_duplicate"]);
  });
  it("stopped then completed keeps the stop report and flags the run uncertain (zombie)", () => {
    const cp = fresh();
    cp.receive(ev(1, "started")); cp.requestStop("r1"); cp.receive(ev(2, "stopped")); cp.receive(ev(3, "completed"));
    expect(cp.snapshot("r1")).toMatchObject({ state: "stopped", stop: "acknowledged", zombie: true });
    expect(cp.runs.get("r1")!.log.map((e) => e.type)).toEqual(["started", "stopped", "completed"]);
  });
});
