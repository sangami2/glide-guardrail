# GLIDE Investigator

**AI Parking Incident Investigator — independent product concept**

GLIDE Investigator reconstructs parking incidents across LPR observations, sessions, permits, enforcement, violations, payments, configuration, integrations, and tenant policy. It identifies the most likely failure class, cites the evidence supporting that conclusion, and prepares an actionable remediation or defect report.

> This is an independent portfolio concept by Akash Sangami. It is not affiliated with or endorsed by Premium Parking, GLIDEPARCS, Anthropic, Northbridge University, or any parking-system provider. All operational data is fictional.

## Problem

Parking operators frequently investigate an anomaly by opening several disconnected systems and manually comparing timestamps, vehicle identity, entitlement, lot configuration, payment state, enforcement output, and written policy. Finding the logs is only the beginning. The operator still needs to determine whether the cause is:

- a policy gap;
- incorrect parking-system configuration;
- a software defect;
- an integration or payment delay;
- an LPR or hardware issue;
- a permit/account mismatch;
- expected system behavior; or
- insufficient evidence.

Treating every unexpected outcome as a software bug wastes triage time and obscures the actual operational decision.

## Solution

The prototype provides five focused product areas:

- **Overview** — active anomalies, investigation posture, and source health.
- **Incidents** — a filterable investigation queue and deterministic incident generation.
- **Incident Workspace** — raw evidence, chronological reconstruction, staged AI investigation, validated policy citations, remediation, follow-up questions, and report export.
- **Parking Policy** — the governed, searchable policy document supplied to the investigator.
- **System Configuration** — read-only production settings and anomaly inspection.
- **Cross-system Logs** — manual source-record exploration across every simulated system.

The primary demo case follows a student vehicle that repeatedly leaves a faculty-only lot before its 15-minute grace period expires. The investigation correctly concludes that enforcement is following the current configuration and that the primary cause is a policy/configuration loophole—not automatically a software defect.

## Investigation architecture

```text
Incident intake
      ↓
Timeline reconstruction
      ↓
Identity & entitlement analysis
      ↓
Policy clause evaluation
      ↓
Configuration comparison
      ↓
Integration / system integrity checks
      ↓
Failure classification
      ↓
Remediation planning
      ↓
Validated report generation
```

The UI displays the task performed, evidence found, stage result, and confidence. It does not display or claim to expose private model chain-of-thought.

## Data architecture

The local prototype contains one fictional tenant: **Northbridge University Parking**. Centralized, typed datasets model:

```text
tenant → lots → vehicles → permits
                    ↓
LPR events → parking sessions → enforcement decisions → violations
                    ↓
payments → integration events → configuration → policy clauses
```

Nine designed incident templates cover policy gaps, configuration mismatches, integration delays, LPR ambiguity, payment races, a demonstrated software defect, expected behavior, and insufficient evidence. IDs and timestamps are cross-linked and validated by tests.

## Claude integration

The browser never receives the Anthropic API key. The client calls `POST /api/investigate`; the Next.js route handler builds the evidence package and calls Claude from the server.

Claude receives:

1. incident metadata and timeline;
2. source evidence records;
3. vehicle and permit context;
4. relevant system configuration;
5. the complete Northbridge policy; and
6. instructions to submit a structured investigation result.

The server validates the response with Zod. Evidence IDs must exist in the incident package and policy citations must resolve to real clauses before the result can reach the UI. Invalid references trigger one constrained repair attempt; failures return a visible error state rather than fabricated output.

Configure real Claude mode in `.env.local`:

```text
DEMO_MODE=false
ANTHROPIC_API_KEY=your_server_side_key
ANTHROPIC_MODEL=claude-sonnet-4-5
```

`ANTHROPIC_API_KEY` is intentionally not prefixed with `NEXT_PUBLIC_`.

## Demo mode

The app defaults to deterministic demo mode and does not need credentials:

```text
DEMO_MODE=true
```

Demo investigations use the same `InvestigationResult` type, Zod schema, evidence validation, citation validation, UI, report generator, and API boundary as Claude mode. Random incident generation rotates through authored scenarios with coherent root causes instead of generating meaningless values.

## Running locally

Requirements: Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Primary routes:

- `/` — project landing page
- `/case-study` — product case study
- `/app` — operations overview
- `/app/incidents` — incident queue
- `/app/incidents/INC-2026-0042` — primary grace-period investigation
- `/app/policy` — Northbridge parking policy
- `/app/configuration` — production configuration snapshot
- `/app/logs` — cross-system evidence explorer

## Quality checks

```bash
npm run lint
npm test
npm run test:e2e
npm run build
```

The automated checks cover data integrity, timestamp ordering, evidence and citation validity, classification diversity, demo API behavior, incident generation, staged investigation, policy citation navigation, report export, filters, deep links, responsive layouts, and WCAG A/AA scans.

## Demo path

1. Launch the prototype from the landing page.
2. Click **Generate Incident**.
3. Inspect ARK 4821's repeated entry and exit evidence.
4. Click **Investigate with AI**.
5. Watch each bounded investigation stage complete.
6. Review the policy/configuration-gap classification.
7. Open `POL-4.2` and verify the source clause.
8. Review the rolling-grace recommendation.
9. Open the generated report and export it.
10. Ask why the case was not classified as an engineering bug.

## Contact

- [Akash Sangami on LinkedIn](https://www.linkedin.com/in/akashsangami)
- [akashsangami@gmail.com](mailto:akashsangami@gmail.com)
