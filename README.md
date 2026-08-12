# GLIDE Investigator

**An evidence-led AI parking incident investigator**<br>
Independent product concept by [Akash Sangami](https://www.linkedin.com/in/akashsangami)

[View the live prototype](https://glide-investigator.vercel.app) · [Read the case study](https://glide-investigator.vercel.app/case-study) · [Open the primary investigation](https://glide-investigator.vercel.app/app/incidents/INC-2026-0042)

GLIDE Investigator is a functional product concept for parking operations teams. It brings fragmented evidence from license-plate recognition, parking sessions, permits, enforcement, payments, system configuration, and written policy into one investigation workspace. The product reconstructs what happened, evaluates likely causes, cites the evidence behind its conclusion, and turns the result into an actionable remediation or defect report.

> This is an independent portfolio project. It is not affiliated with or endorsed by Premium Parking, GLIDEPARCS, Anthropic, Northbridge University, or any parking-system provider. All operational data is fictional.

## Why this product

When a parking outcome looks wrong, operators often have to inspect several disconnected systems and manually reconcile timestamps, plate reads, permit eligibility, lot rules, configuration, payment state, enforcement output, and policy language.

The hard part is not merely finding the records. It is determining whether the outcome came from:

- a policy or configuration gap;
- a software defect;
- an integration or payment delay;
- an LPR or hardware issue;
- a permit or account mismatch;
- expected system behavior; or
- insufficient evidence.

GLIDE Investigator is designed around that classification decision. It does not assume every unexpected outcome is an engineering bug, and it does not present an AI conclusion without traceable evidence.

## Primary demo story

The designed failure case begins with a simple anomaly:

> A student parked in Faculty Lot F3 and did not receive a violation.

The operator opens `INC-2026-0042`, reviews the vehicle identity and source timeline, and starts an AI-assisted investigation. Only then does the underlying pattern emerge: vehicle `IL ARK 4821` made three short visits in 63 minutes, and the configured 15-minute grace period was applied independently to each session. The system behaved as configured, but the combined policy and configuration left an enforcement gap.

The workflow produces:

- a reconstructed cross-system timeline;
- a likely failure classification with confidence;
- evidence-backed findings and valid policy citations;
- current-versus-recommended configuration;
- operational remediation and regression-test guidance; and
- a reviewable report that can be copied, printed, or exported.

## Product areas

- **Overview** — active anomalies, investigation posture, and connected-source health.
- **Incidents** — a filterable queue with nine authored failure scenarios and deterministic incident generation.
- **Incident Workspace** — identity resolution, raw evidence, chronological reconstruction, staged investigation, citations, remediation, follow-up questions, and report export.
- **Parking Policy** — the governed, searchable policy source supplied to the investigator.
- **System Configuration** — read-only production settings with anomaly inspection.
- **Cross-system Logs** — manual exploration of records across every simulated system.

Investigation progress and completed reports persist across navigation. **Reset demo** intentionally clears that state for a fresh walkthrough.

## Product principles

1. **Start with the observed anomaly.** Do not reveal the diagnosis before the investigation.
2. **Evidence before conclusions.** Findings reference supplied records and valid policy clauses.
3. **Expected behavior is a valid answer.** A surprising outcome is not automatically a defect.
4. **Keep people in control.** The product recommends action; it does not silently change enforcement or policy.
5. **Design for operational review.** Investigation results are legible, traceable, and exportable.

## Investigation architecture

```text
Incident intake
      ↓
Timeline reconstruction
      ↓
Identity and entitlement analysis
      ↓
Policy clause evaluation
      ↓
Configuration comparison
      ↓
Integration and system-integrity checks
      ↓
Failure classification
      ↓
Remediation and validated report
```

The interface shows the task being performed, the evidence found, each stage result, and confidence. It does not expose or claim to expose private model chain-of-thought.

## Data and AI design

The prototype contains one fictional tenant, **Northbridge University Parking**, with centralized typed data for lots, vehicles, permits, LPR events, sessions, enforcement decisions, violations, payments, integration events, configuration, and policy clauses. IDs and timestamps are cross-linked and validated by tests.

The app runs in deterministic demo mode by default, so no credentials are required. Both demo and live-AI modes use the same `InvestigationResult` type, Zod schema, citation validation, UI, report generator, and API boundary.

For optional live-AI mode, the browser calls `POST /api/investigate`. The server builds the evidence package and makes the provider request; the API key never reaches the client. Returned evidence IDs must exist in the incident package, and policy citations must resolve to real clauses before a result can reach the interface. Invalid references receive one constrained repair attempt and otherwise return a visible error state.

Configure `.env.local` to enable the current Anthropic-backed implementation:

```bash
DEMO_MODE=false
ANTHROPIC_API_KEY=your_server_side_key
ANTHROPIC_MODEL=claude-sonnet-4-5
```

`ANTHROPIC_API_KEY` is intentionally server-only and must not use the `NEXT_PUBLIC_` prefix.

## Run locally

Requirements: Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Useful routes:

- `/` — product landing page
- `/case-study` — product case study
- `/app` — operations overview
- `/app/incidents` — incident queue
- `/app/incidents/INC-2026-0042` — primary investigation
- `/app/policy` — governed parking policy
- `/app/configuration` — production configuration snapshot
- `/app/logs` — cross-system evidence explorer

## Quality checks

```bash
npm run lint
npm test
npm run test:e2e
npm run build
```

The automated suite covers data integrity, stable operational timestamps, evidence and citation validity, classification diversity, API behavior, incident generation, staged investigation, state persistence and reset, policy navigation, report export, filters, deep links, keyboard behavior, responsive layouts, interaction geometry, and accessibility scans.

## Recommended demo flow

1. Launch the prototype and open the suggested Faculty Lot F3 anomaly.
2. Confirm that `IL ARK 4821` has a student permit and no violation was generated.
3. Review the three-session evidence timeline.
4. Select **Investigate with AI** and follow the bounded investigation stages.
5. Review the finding, confidence, and policy/configuration-gap classification.
6. Open the cited `POL-4.2` source clause.
7. Compare the current behavior with the recommended rolling-grace control.
8. Open the generated report and review the proposed remediation.
9. Ask why the incident was not classified as an engineering defect.
10. Use **Reset demo** to return the prototype to its initial state.

## Contact

[LinkedIn](https://www.linkedin.com/in/akashsangami) · [Email](mailto:akashsangami@gmail.com) · [Live prototype](https://glide-investigator.vercel.app)
