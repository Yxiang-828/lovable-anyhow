import { ControlPlane, type AgentEvent, type ControlPlaneOptions } from "./protocol";

/** Mulberry32: deterministic PRNG so every simulation is reproducible from its seed. */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface NetworkFaults { duplicateRate: number; reorder: boolean }

/** Unreliable network: duplicates and shuffles events deterministically, never loses them. */
export function deliver(events: AgentEvent[], seed: number, faults: NetworkFaults): AgentEvent[] {
  const r = rng(seed);
  const out: AgentEvent[] = [];
  for (const e of events) {
    out.push(e);
    if (r() < faults.duplicateRate) out.push({ ...e });
  }
  if (faults.reorder) {
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [out[i], out[j]] = [out[j]!, out[i]!];
    }
  }
  return out;
}

/** Simulated agent: produces seq-numbered events and keeps an outbox for resend on reconnect. */
export class SimAgent {
  private seqs = new Map<string, number>();
  readonly outbox: AgentEvent[] = [];
  constructor(readonly agentId: string) {}
  emit(runId: string, type: AgentEvent["type"], payload?: string): AgentEvent {
    const seq = (this.seqs.get(runId) ?? 0) + 1;
    this.seqs.set(runId, seq);
    const ev: AgentEvent = { runId, agentId: this.agentId, seq, type, ...(payload !== undefined ? { payload } : {}) };
    this.outbox.push(ev);
    return ev;
  }
  resendFrom(resume: Record<string, number>): AgentEvent[] {
    return this.outbox.filter((e) => resume[e.runId] !== undefined && e.seq >= resume[e.runId]!);
  }
}

export type Step =
  | { op: "emit"; runId: string; type: AgentEvent["type"] }
  | { op: "stop"; runId: string }
  | { op: "disconnect" }
  | { op: "reconnect" }
  | { op: "tick"; n: number };

/**
 * Runs a scenario for one agent. While connected, emitted events go through the faulty network
 * at the next flush point; while disconnected they stay in the outbox only and are replayed
 * (through the faulty network) on reconnect.
 */
export function simulate(runIds: string[], steps: Step[], seed: number, faults: NetworkFaults, opts?: ControlPlaneOptions) {
  const cp = new ControlPlane(opts);
  const agent = new SimAgent("agent-1");
  cp.registerAgent(agent.agentId);
  for (const id of runIds) cp.createRun(id, agent.agentId);
  let connected = true;
  let pending: AgentEvent[] = [];
  let round = 0;
  const flush = () => {
    for (const e of deliver(pending, seed + round++, faults)) cp.receive(e);
    pending = [];
  };
  for (const s of steps) {
    if (s.op === "emit") { const e = agent.emit(s.runId, s.type); if (connected) pending.push(e); continue; }
    flush();
    if (s.op === "stop") cp.requestStop(s.runId);
    else if (s.op === "disconnect") { connected = false; cp.disconnect(agent.agentId); }
    else if (s.op === "reconnect") { connected = true; pending = agent.resendFrom(cp.reconnect(agent.agentId)); }
    else cp.tick(s.n);
  }
  flush();
  return cp;
}
