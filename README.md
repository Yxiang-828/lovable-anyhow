# Presence / Lovable engineering harness experiment — portable handoff

**Source status:** prompt and conversation archive only. As of 2026-12-07, the original M0 code/test results have not been recovered. The original agent reported 35 tests; this is not verified. The new Lovable project's reported starter is not the original project. This document is not implementation or proof.

**Scope:** historical prompts and proposed continuation for an authorized environment. No new execution, Milestone 1, production credentials, real agents, paid services, or Cloud/database approval. Do not recreate missing evidence; if the original work is unavailable, label any fresh implementation as a separate replication.

Lovable's official [Git sync docs](https://docs.lovable.dev/integrations/github) state that a first-time sync creates a new repository rather than attaching an existing one. This repo is a standalone handoff archive; no live sync link is established by writing this file.

## 01 — Original comprehensive Plan mode prompt (2026-12-06)

<details>
<summary>Full original prompt (verbatim)</summary>

# Presence — Personal AI Agent Interaction and Control Platform

I want to design a production-quality, full-stack application called Presence.

Presence is the primary interface through which I communicate with, observe, configure, supervise and control my personal ecosystem of independent AI agents.

It is not merely a chatbot, a dashboard or an AI wrapper. It should become the interface between a human and an ecosystem of autonomous agents.

Before implementing anything, investigate the problem, identify missing requirements, evaluate architectural alternatives and produce a comprehensive implementation plan.

## 1. Fundamental objectives

The system must allow me to:

- Communicate with multiple independent AI agents.
- Observe their work while they are executing.
- Intervene, redirect, pause or terminate their work.
- Understand what they have done and inspect the evidence.
- Configure their capabilities, models and behaviours.
- Schedule autonomous work and inspect its results.
- Maintain continuity across sessions, restarts, devices and communication platforms.

The agents may have completely different execution harnesses, model providers, programming languages, memory systems and capabilities.

Presence must not require agents to abandon their existing architecture.

## 2. Agents and capabilities

Each agent should have its own identity, conversations, operational state, configuration and work history.

The platform must support:

- Adding, removing, configuring and switching between agents.
- Agent discovery and availability.
- Capability discovery.
- Agent-specific features and commands.
- Different model providers and model versions.
- Agents with persistent sessions and agents without persistent sessions.
- Local and remote agent execution environments.
- Agents running simultaneously.
- Health, activity and connectivity monitoring.

The interface must adapt to what an agent actually supports.

If an agent does not offer a capability, the platform must not pretend that it does.

Start with one fully functional simulated agent and additional agents with different capability declarations. The architecture must support expansion without rewriting the application.

## 3. Conversations

The conversation system should combine the interaction quality of modern AI chat interfaces with the organisation of threaded messaging platforms.

I need:

- An agent selector.
- A main channel for each agent.
- Independent conversation threads.
- Mention-triggered responses in shared channels.
- Normal conversational responses inside dedicated threads.
- Creation, renaming, closing and management of threads.
- Agent-generated initial thread names that never overwrite names I choose.
- Thread states, unread messages and recent activity.
- Search and conversation history.
- Pagination and loading older messages.
- Persistent drafts and message history.
- Quoting selected text and navigating to its source.
- Selecting part of a response and asking the agent to verify it.
- File attachments through picker, clipboard, drag-and-drop and mobile sharing.
- Editing or withdrawing queued messages.
- Scheduling messages for later.
- Command discovery, autocomplete and keyboard shortcuts.

The interface must remain responsive while an agent is working.

I should always be able to read, navigate, type and interact with other parts of the application.

## 4. Rich responses and interaction

Agent responses must support more than plain text.

Support:

- Markdown.
- Headings, lists and properly rendered tables.
- Code blocks with copying.
- Images and image galleries.
- Zoomable image viewers.
- Downloadable files and generated artifacts.
- Diagrams and flowcharts.
- Interactive visualisations and safely isolated HTML widgets.
- Structured questions and selectable choices.
- Single-selection and multiple-selection interactions.
- Progress indicators and intermediate status updates.
- Collapsible reasoning summaries or other diagnostic information explicitly exposed by an agent.
- Notifications, warnings and errors.

A multiple-choice question must never prevent me from submitting my own typed answer.

I should be able to copy an entire message or export a complete exchange, including its associated files and work records, with sensitive information removed.

## 5. Execution visibility

An agent must not be a black box from the user's perspective.

For agents that expose the required information, I want to inspect:

- Current activity.
- Elapsed execution time.
- Live work steps.
- Tool invocations and results.
- Terminal commands, output and exit codes.
- Model request and response records.
- Token consumption and cached tokens.
- Model selection and execution latency.
- Generated files and changes.
- Errors, retries and recovery attempts.
- Historical execution records.

Work records must remain associated with the conversation turn that produced them.

The main conversation should remain clean. Detailed execution information should be expandable and inspectable when I need it.

Never fabricate execution records, tool results or telemetry that a connected agent has not supplied.

## 6. Execution control

Agents may work for seconds, minutes or hours.

I need meaningful control over their execution:

- Send a new message while an agent is busy.
- Queue messages.
- Edit, withdraw, hold or release queued messages.
- Inspect status without interrupting execution.
- Steer an ongoing task.
- Stop an ongoing task.
- Pause and resume an individual agent.
- Pause the entire fleet, including scheduled jobs, where supported.
- Handle unavailable or disconnected agents.
- Distinguish stopping, stopped, failed, completed and uncertain execution states.

An action shown as successful must reflect a real acknowledgement or verified outcome.

For example, a "Stop" button must actually stop supported execution, rather than just change the frontend status.

Consider race conditions, simultaneous requests, delayed acknowledgements, duplicate events and interruptions.

## 7. Brain and configuration

For agents that support the relevant capabilities, allow me to:

- Inspect and change the active model.
- Distinguish provider, exact model version and account.
- Change reasoning effort.
- Configure plan-review behaviour.
- Enable or disable applicable execution modes.
- Inspect quota consumption and reset times.
- Reset conversational model context without deleting durable memory or visible conversation history.
- Inspect available skills, tools and commands.
- Send feedback on individual responses, including the reason for positive or negative feedback.

Agent-specific modes may include planning, research, auditing, debugging and monitoring until an explicit completion condition is satisfied.

The platform must accommodate new modes without requiring every agent to use the same internal workflow.

## 8. Autonomous work and scheduling

I want agents to work even when I am not actively talking to them.

Provide a scheduling system supporting:

- One-time scheduled messages.
- Recurring tasks.
- Time-based triggers.
- Event-based triggers.
- Configurable recurrence, execution limits and batching.
- Creation, editing, deletion, enabling and disabling.
- Holding and releasing scheduled work.
- Next execution time.
- Calendar and agenda views.
- Execution history.
- Success, failure and cancellation states.
- Links from a scheduled task to its resulting conversation and evidence.

Scheduling must survive application restarts. Consider timezone handling, missed triggers, duplicate execution, overlapping jobs and unavailable agents.

## 9. Voice

Voice should be a first-class conversational modality, not a disconnected feature.

Support:

- Push-to-talk.
- Continuous hands-free conversation.
- Speech detection.
- Speech-to-text.
- Text-to-speech.
- Reading individual responses aloud.
- Optional recording or importing of authorised custom voices.
- Voice previews.
- Microphone activity and recording indicators.
- Interrupting agent speech.
- Configurable speech detection, audio processing and echo handling.
- Volume, speed and voice selection.

Spoken messages must appear in the correct conversation thread, just like typed messages and attachments.

Voice-originated messages and responses should be identifiable.

Playback indicators and text highlighting must remain synchronised when playback is paused, resumed, accelerated or repositioned.

Consider latency, permissions, privacy, audio-device failures and the difference between browser and native capabilities.

## 10. Knowledge and workspaces

Presence must also provide access to the artifacts and interfaces produced by agents.

I want:

- A library of generated documents, presentations, reports and other artifacts.
- Interactive educational presentations with audio, animation and widgets.
- Search, organisation and reopening of artifacts.
- An optional visual thinking workspace alongside conversations.
- Graphs, notes, saved thoughts and exports.
- The ability to summon an agent from the workspace.
- Agent-provided tools or specialised pages that appear only when the agent exposes them.
- Version history and comparisons where agents support them.
- Safe restart, upgrade and rollback controls.
- Supported local integrations, such as opening an agent's workspace in an editor.

Do not tightly couple every agent to every optional feature.

## 11. Unified oversight

I want a way to supervise the ecosystem rather than constantly inspect individual conversations.

Consider dedicated interfaces for:

- Inbox: questions, requests for approval, important notices and failures.
- Health: agent and host availability, including detecting an unreachable host independently of that host.
- Usage: tokens, quotas and actual costs where available, attributed to the work that produced them.
- Promises: agent commitments, deadlines and completion evidence.
- Proof: opening the source evidence behind an agent's completion claim.
- Audits: sending an execution or project to an independent auditing agent.
- Recap: a compact summary of what happened while I was away, with links to the underlying records.

An agent auditing its own work is not equivalent to an independent audit.

Do not invent monetary usage measurements when the underlying billing model does not provide them.

## 12. Multiple communication surfaces

Presence should be extensible beyond its browser interface.

Potential surfaces include:

- Desktop web.
- Mobile web.
- Native mobile applications.
- Telegram.
- Discord.
- Slack.

Agents should remain independent of presentation-specific formatting and platform behaviour.

Where appropriate, conversations and work continuity should be maintained across surfaces.

Consider:

- Different platform capabilities and size limits.
- Rendering fallbacks.
- Attachments and rich-message compatibility.
- Platform-specific permissions.
- Group conversations and mentions.
- Selective forwarding of notifications or full messages.
- Avoiding repeated replies across surfaces.
- Offline operation and reconnection.
- Cross-device state consistency.
- Native features that cannot reliably be provided by a background browser page.

Explicitly identify browser limitations instead of presenting unsupported capabilities as functional.

## 13. Design philosophy

I care deeply about the quality of the interface.

The design should be compact, minimal, responsive, refined and utilitarian. It should feel like a professional personal workspace rather than a generic SaaS dashboard.

Follow these principles:

1. Use concise, preferably single-word names for navigation, buttons and settings.
2. Remove text that serves no practical purpose.
3. Avoid decorative subtitles, redundant headings, marketing language and AI-generated naming.
4. Do not display raw internal identifiers in the normal interface.
5. Use visual hierarchy, spacing, icons and layout to communicate structure.
6. Only show status indicators that communicate meaningful information.
7. Mobile pages should have one primary purpose each.
8. Do not shrink a cluttered desktop dashboard into a mobile screen.
9. Secondary notices should go into appropriate notification or inbox surfaces.
10. Preserve clean threaded conversation interfaces.
11. Keep navigation and input responsive during execution.
12. Always allow free-text input alongside predefined choices.
13. Keep detailed work records reachable from their associated messages.
14. Use established design references and frontend design practices without copying proprietary interfaces.
15. Prepare realistic examples covering every important UI state.
16. Define functionality, permissions, quantities, limits and applicable create/read/update/delete operations before finalising layouts.
17. Every user-configurable feature should have an accessible control.
18. Verify the actual interface at desktop and approximately 390px mobile widths, including light and dark themes.
19. Optional panels, sidebars and toolbars should collapse, expand and preserve their layout preferences across reloads.
20. User-perceptible settings such as animation, timing, playback speed, volume and zoom should be configurable where appropriate, with reasonable defaults and reset controls.
21. Synchronise media-related UI using actual playback position and timing data.

Accessibility, meaningful errors and critical confirmations must not be sacrificed for minimalism.

Provide keyboard and touch interactions. Avoid hover-only functionality.

## 14. Non-functional requirements

Consider the complete lifecycle of the system, not just the initial interface.

Address:

- Modularity and replaceable components.
- Separation of responsibilities.
- Explicit interface contracts.
- Ownership and consistency of data.
- Authentication and authorisation.
- Secret management.
- Agent and conversation isolation.
- Safe file and widget handling.
- Persistent storage.
- Real-time communication.
- Concurrency and cancellation.
- Idempotency and duplicate prevention.
- Crash recovery.
- Backup and restoration.
- Logging and observability.
- Performance and resource usage.
- Scaling across different numbers of agents.
- Maintainable code and dependency management.
- Automated testing and regression prevention.
- Deployment, upgrades and rollback.
- Costs and external service dependencies.

Prefer simple, reliable mechanisms. Do not introduce unnecessary services or architectural complexity.

## 15. Planning deliverables

Do not implement the application yet.

First, produce an engineering plan covering:

1. **Requirements:** Clarify the problem, assumptions, ambiguities, user journeys, functional requirements and non-functional requirements.
2. **Feature inventory:** List every requested capability, its operations, states, permissions, dependencies and limits. Identify missing requirements that I have not considered.
3. **Architecture:** Propose the system boundaries, components, their responsibilities, interfaces and communication patterns.
4. **Alternatives:** Compare architectural and technology choices, with genuine reasons for selecting or rejecting them.
5. **Data:** Define entities, relationships, ownership, persistence, lifecycle and consistency requirements.
6. **Execution:** Explain message admission, streaming, queues, interruption, scheduling and recovery using concrete sequences and state transitions.
7. **Frontend:** Propose navigation, information architecture, layouts, reusable components, interaction patterns, responsive behaviour and configuration controls.
8. **Security:** Identify threat scenarios, trust boundaries and necessary controls.
9. **Testing:** Define unit, integration, end-to-end, visual, performance and failure-recovery tests, with measurable acceptance criteria.
10. **Delivery:** Propose implementation milestones, dependencies, migration or expansion strategy, deployment and verification gates.
11. **Tradeoffs:** Identify what cannot be implemented reliably in the initial environment and distinguish initial scope from later capabilities.
12. **Evidence:** Explain how you would demonstrate that the application actually works rather than simply showing a convincing interface.

Trace the requested capabilities to the components and tests responsible for them so that features cannot silently disappear during development.

## 16. Engineering process

I am evaluating the quality of your software engineering process as much as the resulting application.

Explain:

- What information you need before making architectural decisions.
- What you would investigate rather than assume.
- Which decisions are inexpensive to reverse and which are expensive.
- What you would establish before writing application code.
- How you would organise and prioritise implementation.
- How you would detect errors during development.
- How you would use runtime feedback to correct your implementation.
- What artifacts you would keep throughout development.
- How you would determine that a feature is complete.
- How you would approach subsequent changes without introducing regressions.

Describe the publicly observable workflow, tools and validation practices you can demonstrate. Distinguish those from recommendations or unverified assumptions.

Do not assume that I want a particular frontend framework, backend framework, database or agent execution architecture. Derive these decisions from the requirements and explain your selection.

Use simulated agents and synthetic data for the initial prototype. Do not request my production credentials or connect to real agents.

Present the complete plan for review and wait for my explicit approval before building.

</details>

## 02 — Milestone 0 experimental approval prompt (2026-12-07)

This is a good initial plan. I want to evaluate your actual engineering process, not merely the quality of this document.

Decisions for this sandbox:
- Use a scripted, deterministic simulator first. Keep the four placeholder names.
- Preserve shared multi-agent channels in the contract/data model from the beginning; at least one mention-routing test. Defer the full UI if that materially simplifies the first slice.
- Web first. No real agents, production credentials, Tailscale changes, live user data, or paid external services.
- I approve Milestone 0 only; do not proceed into Milestone 1 or beyond.

Resolve the following as part of Milestone 0, rather than simply rewriting the plan.

1. Show the existing project baseline. What files, runtime, tools and tests are actually available? What are your real execution constraints? Run small feasibility probes for agent connectivity/reconnect, streaming, event ordering/replay, scheduler availability, and browser/test automation. Do not label a provider capability verified if it was not exercised.
2. Independently stress-test the core protocol: duplicate/out-of-order events, reconnect and agent restart, crash between schedule admission and dispatch, crash after dispatch but before acknowledgement, stop/finish race, and an agent that acknowledges stop without actually stopping. Define what you can guarantee and what must stay uncertain, and show the tests.
3. Produce the full requirements-to-component-to-test matrix, including deferred requirements; identify the authoritative record for each state, and settle or explicitly defer expensive contract decisions. Only build the smallest foundation/vertical slice needed to validate those decisions.
4. Make the engineering workflow observable: list major actions in order, with actual file paths/diffs, tool or command invocations, relevant outputs and failures, corrections, tests run and results. Identify which checks happened automatically, which you invoked, which are enforced by tooling, and which are just planning conventions or not available. No hidden reasoning, private instructions or fabricated tool traces; use only observable evidence.
5. Finish with an evidence-based milestone review: pass/fail/not-run per gate, what changed from v1 and why, unresolved risks, what you would do next. Stop and wait for review.

Do not write a long hypothetical process essay instead of doing the work. I want a small, reproducible experiment and actual evidence.

## 03 — Credit-interrupted checkpoint (Lovable's supplied response)

<details>
<summary>Full reported checkpoint (verbatim)</summary>

Thanks, understood: Milestone 0 only, scripted simulator, real evidence. I'm starting with the baseline and the feasibility probes.

I'm not turning on a database without your say-so. Until you answer, database-dependent checks are recorded as not run.

Milestone 0 is only partly done: credits ran out mid-work, so I stopped before the evidence report, the requirements matrix and the milestone review were written. Continuing needs available credits.

Done and run
- Baseline: recorded in `docs/presence/evidence/01-baseline.txt`. It covers tools, files, the one existing test, and the fact that the project has no database.
- Contract and core rules: contract v1, the delivery, stop and recovery rules, and the four scripted placeholder agents are written. Shared channels and mention routing are in the data model from the start.
- Protocol tests: 35 pass in the last run. They cover all six cases you listed plus mention routing, and include two seeded stress tests of 300 seeds each.
- Failures and corrections: three type errors and one real protocol defect were found and corrected. The defect was that an agent which reported "stopped", kept working, then reported "ok" was shown as cleanly completed. It now stays uncertain.
- Guarantees: `docs/presence/protocol.md` states what is guaranteed and what must stay uncertain. Stop now ends at "reported", not "verified", because an agent that says it stopped and keeps working silently cannot be detected.

Started, not finished
- Separate reviewer: a second reviewer finished writing adversarial tests against the written rules, but I did not read its result. Treat its findings as unknown.
- Preview-only test bench: the first calls returned data, but those reads happened before the preview had loaded the new files, so that check does not count.

Not run
- Connectivity, reconnect and streaming probes over the network.
- Browser automation at desktop and 390px, in light and dark.
- A check that the tests fail when a rule is deliberately broken.
- Everything that depends on a database or on the published site, including scheduler availability. Your answer on turning on Lovable Cloud is still open.

Not written
- The requirements-to-component-to-test matrix.
- The ordered workflow log.
- The pass/fail/not-run milestone review.

The work is not committed, the roadmap and saved notes are not updated with your decisions, and the home page is unchanged. Nothing from Milestone 1 was started.

</details>

## 04 — Continuation prompt (proposed, after source sync and available credits)

Resume Milestone 0 from its existing files, not from the original product brief. Inspect and preserve the current diff before modifying anything. Read the separate reviewer's findings, rerun the protocol tests, and prove the tests catch deliberate rule violations. Fix only evidenced defects and revert any deliberate mutation. Recover the original action/test outputs where available; never invent missing logs. Complete outstanding feasibility probes that need no paid service, and write the full traceability matrix, ordered observable workflow and pass/fail/not-run review. Keep database, cloud, real agents and Milestone 1 out of scope. Record the final commit/evidence and stop. Mark anything not run or lost as such.

## Evidence to recover from synced project

- [ ] Current branch + pinned commit; verify actual source sync
- [ ] `package.json` and lockfile
- [ ] `docs/presence/evidence/01-baseline.txt`
- [ ] `docs/presence/protocol.md`
- [ ] Contract implementation, simulator, all reported 35 tests and actual test output
- [ ] Separate reviewer result; currently unread/unverified
- [ ] Missing traceability matrix, ordered observable workflow and milestone review
- [ ] Mutation, network, browser and persistence checks with honest pass/fail/not-run labels

Ariadne's durable experiment records: [original plan/research](https://github.com/Yxiang-828/Ariadne_Nest/blob/main/discovery/session/2026-12-06/lovable-builder-harness-probe.md), [plan response](https://github.com/Yxiang-828/Ariadne_Nest/blob/main/discovery/session/2026-12-07/lovable-presence-plan-v1-supplied.md), [review](https://github.com/Yxiang-828/Ariadne_Nest/blob/main/discovery/session/2026-12-07/lovable-presence-plan-v1-review.md), [interrupted checkpoint](https://github.com/Yxiang-828/Ariadne_Nest/blob/main/discovery/session/2026-12-07/lovable-m0-interrupted-checkpoint.md).

This repository is separate from production Presence. Original material was first staged in [issue #1](https://github.com/Yxiang-828/lovable-anyhow/issues/1). The original source snapshot must be recovered and verified independently before treating this as a continuation.
