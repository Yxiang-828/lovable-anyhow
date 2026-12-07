/**
 * Presence M0 execution protocol (replication). Pure, deterministic, no I/O.
 *
 * Contract:
 * - Agents emit AgentEvents per run with a strictly increasing `seq` starting at 1.
 *   (runId, seq) identifies an event; redelivery of the same pair is a duplicate.
 * - The control plane applies events per run in seq order only; gaps are buffered.
 * - The first terminal event in seq order (completed | failed | stopped) decides the outcome.
 *   Terminal states never change afterwards.
 * - Activity (progress / any non-terminal event) after a terminal event is a protocol
 *   violation: recorded as an anomaly, the run is flagged `zombie`, the state is untouched.
 * - A stop request is a control-plane intent, not a state: the outcome is "stopped" only
 *   if the agent acknowledges with `stopped`. If `completed` / `failed` wins, stop is "too_late".
 * - Disconnect suspends liveness; on reconnect the agent reports lastSeq per run and resends
 *   anything the control plane is missing. A run whose agent stays disconnected past the
 *   lease (logical ticks) is marked `lost`; a later valid terminal event is still recorded as
 *   an anomaly but `lost` stays final.
 *
 * M0-B batch 1:
 * - Ownership: only the run's owning agent may report on it. An event whose agentId differs is
 *   recorded as `wrong_agent` and does not consume the seq, buffer, or change the run.
 * - Identity: (runId, seq) redelivered with identical content (type, payload) is a `duplicate`.
 *   Same (runId, seq) with different content is a `conflicting_duplicate`: the first accepted
 *   event stays applied, the conflict is kept in evidence and the run is flagged `conflicted`.
 * - Stop reports are history: after `stopped`, ANY later event (including completed / failed)
 *   contradicts the report; state stays `stopped` and the run is flagged `zombie` (uncertain).
 *   A late `stopped` after completed / failed is the stale stop ack and is not a contradiction.
 */
export type EventType = "started" | "progress" | "completed" | "failed" | "stopped";
export const TERMINAL: ReadonlySet<EventType> = new Set(["completed", "failed", "stopped"]);

export interface AgentEvent {
  runId: string;
  agentId: string;
  seq: number;
  type: EventType;
  payload?: string;
}

export type RunState = "pending" | "running" | "completed" | "failed" | "stopped" | "lost";
export type StopStatus = "none" | "requested" | "acknowledged" | "too_late";
export type AnomalyKind = "duplicate" | "activity_after_terminal" | "event_after_lost" | "invalid_seq" | "unknown_run"
  | "wrong_agent" | "conflicting_duplicate";

export interface Anomaly { runId: string; seq: number; kind: AnomalyKind; type: EventType; agentId: string }

export interface Run {
  runId: string;
  agentId: string;
  state: RunState;
  stop: StopStatus;
  appliedSeq: number;
  buffer: Map<number, AgentEvent>;
  seen: Map<number, AgentEvent>;
  conflicted: boolean;
  log: AgentEvent[];
  zombie: boolean;
}

export interface Agent { agentId: string; connected: boolean; disconnectedAt: number | null }

export interface ControlPlaneOptions { leaseTicks: number }

export class ControlPlane {
  readonly runs = new Map<string, Run>();
  readonly agents = new Map<string, Agent>();
  readonly anomalies: Anomaly[] = [];
  private now = 0;
  constructor(private readonly opts: ControlPlaneOptions = { leaseTicks: 10 }) {}

  registerAgent(agentId: string) {
    this.agents.set(agentId, { agentId, connected: true, disconnectedAt: null });
  }

  createRun(runId: string, agentId: string) {
    if (this.runs.has(runId)) throw new Error(`run exists: ${runId}`);
    this.runs.set(runId, {
      runId, agentId, state: "pending", stop: "none", appliedSeq: 0,
      buffer: new Map(), seen: new Map(), log: [], zombie: false, conflicted: false,
    });
  }

  requestStop(runId: string): StopStatus {
    const run = this.mustRun(runId);
    if (isFinal(run.state)) {
      if (run.stop === "none") run.stop = "too_late";
      return run.stop;
    }
    if (run.stop === "none") run.stop = "requested";
    return run.stop;
  }

  disconnect(agentId: string) {
    const a = this.agents.get(agentId);
    if (a && a.connected) { a.connected = false; a.disconnectedAt = this.now; }
  }

  /** Reconnect; returns, per active run, the seq the agent must resend from. */
  reconnect(agentId: string): Record<string, number> {
    const a = this.agents.get(agentId);
    if (!a) throw new Error(`unknown agent ${agentId}`);
    a.connected = true; a.disconnectedAt = null;
    const resume: Record<string, number> = {};
    for (const r of this.runs.values()) {
      if (r.agentId === agentId && r.state !== "lost") resume[r.runId] = r.appliedSeq + 1;
    }
    return resume;
  }

  tick(n = 1) {
    this.now += n;
    for (const a of this.agents.values()) {
      if (a.connected || a.disconnectedAt === null) continue;
      if (this.now - a.disconnectedAt < this.opts.leaseTicks) continue;
      for (const r of this.runs.values()) {
        if (r.agentId === a.agentId && !isFinal(r.state)) r.state = "lost";
      }
    }
  }

  receive(ev: AgentEvent) {
    const run = this.runs.get(ev.runId);
    if (!run) return this.anomaly(ev, "unknown_run");
    if (!Number.isInteger(ev.seq) || ev.seq < 1) return this.anomaly(ev, "invalid_seq");
    if (ev.agentId !== run.agentId) return this.anomaly(ev, "wrong_agent");
    const prior = run.seen.get(ev.seq);
    if (prior) {
      if (prior.type === ev.type && prior.payload === ev.payload) return this.anomaly(ev, "duplicate");
      run.conflicted = true;
      return this.anomaly(ev, "conflicting_duplicate");
    }
    run.seen.set(ev.seq, ev);
    run.buffer.set(ev.seq, ev);
    for (let next = run.buffer.get(run.appliedSeq + 1); next; next = run.buffer.get(run.appliedSeq + 1)) {
      run.buffer.delete(next.seq);
      run.appliedSeq = next.seq;
      run.log.push(next);
      this.apply(run, next);
    }
  }

  private apply(run: Run, ev: AgentEvent) {
    if (run.state === "lost") return this.anomaly(ev, "event_after_lost");
    if (isFinal(run.state)) {
      if (run.state === "stopped" || !TERMINAL.has(ev.type)) run.zombie = true;
      return this.anomaly(ev, "activity_after_terminal");
    }
    switch (ev.type) {
      case "started":
      case "progress":
        run.state = "running"; return;
      case "stopped":
        run.state = "stopped";
        run.stop = "acknowledged"; return;
      case "completed":
      case "failed":
        run.state = ev.type;
        if (run.stop === "requested") run.stop = "too_late";
        return;
    }
  }

  private anomaly(ev: AgentEvent, kind: AnomalyKind) {
    this.anomalies.push({ runId: ev.runId, seq: ev.seq, kind, type: ev.type, agentId: ev.agentId });
  }

  private mustRun(id: string) {
    const r = this.runs.get(id);
    if (!r) throw new Error(`unknown run ${id}`);
    return r;
  }

  snapshot(runId: string) {
    const r = this.mustRun(runId);
    return { state: r.state, stop: r.stop, appliedSeq: r.appliedSeq, zombie: r.zombie, buffered: r.buffer.size };
  }
}

export const isFinal = (s: RunState) => s === "completed" || s === "failed" || s === "stopped" || s === "lost";
