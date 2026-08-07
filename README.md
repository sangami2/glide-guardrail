# GLIDE Guardrail

**Compliance & Integration Operations Studio — independent product concept**

GLIDE Guardrail explores a traceable operations layer for parking compliance. The repository includes a public product narrative, a functional enterprise operations prototype, and an authored case study.

> Independent product concept. Not affiliated with or endorsed by Premium Parking or GLIDEPARCS.

## Product overview

A parking compliance decision sits at the end of a connected chain:

`LPR event → vehicle → session or entitlement → location policy → compliance evaluation → enforcement hold/action → audit record`

Aggregator reservations, payments, permits, and facility systems can all contribute evidence. Guardrail makes that chain visible and reviewable through connected public and product experiences:

- **Landing page** — product thesis, operating reality, failure mode, principles, and an interactive operations preview
- **Case study** — problem framing, target users, product bets, tradeoffs, proposed metrics, and next validation questions
- **Command Center** — live compliance feed, current event profile, system health, and items requiring attention
- **Policy Studio** — structured, readable rules plus AI-assisted policy intake and ambiguity detection
- **Simulator** — representative scenarios, deterministic evaluation traces, and a pre-publish test suite
- **Integrations** — service health, system flow, incident traces, payload evidence, and defect generation
- **Release Readiness** — requirements, rule quality, simulation, integration, UAT, and approval gates
- **Audit Log** — an expandable operational story from reservation through system and human decisions
- **Settings** — persisted workspace defaults, notification preferences, and role/access preview

## Problem

Parking operations coordinate permits, payments, reservations, LPR hardware, local schedules, and location-specific policy. A failure or unclear requirement can make a legitimate customer appear non-compliant, create incorrect enforcement, lose revenue, or generate costly support and reconciliation work.

Most individual systems can show their own state. The harder product problem is establishing whether the complete decision chain is trustworthy—and explaining what happened when it is not.

## Personas

- **Product Manager** — requirement clarity, edge cases, acceptance criteria, system health, and release readiness
- **Compliance Operations Manager** — policy configuration, exceptions, decision explanation, and enforcement traceability
- **Integration / Engineering Lead** — reliability, latency, retries, failed payloads, and reproducible defect context
- **Site / Campus Administrator** — location rules, event profiles, operating hours, permits, and UAT

The in-product role switcher demonstrates RBAC for Product Manager, Compliance Admin, Site Admin, and Viewer roles. Consequential actions are visibly unavailable when the selected role lacks permission.

## Main workflows

1. Observe a live vehicle evaluation and open its contextual decision drawer.
2. Trace the inputs, policy version, rule ID, and fail-safe behavior behind that outcome.
3. Import human-written event policy, extract explicit requirements, and review unresolved ambiguity.
4. Simulate student, faculty, and aggregator scenarios before publishing.
5. Investigate the degraded SpotHero synchronization path and inspect a reservation event trace.
6. Generate a reviewable engineering defect with operational acceptance criteria.
7. Inspect release gates and UAT blockers before requesting approval.
8. Follow the full audit story from reservation receipt to a temporary, human-approved entitlement.

## Product decisions

### Review Required is a deliberate state

When an external reservation is confirmed but the internal entitlement has not synchronized, absence of internal state is not evidence of a violation. Guardrail uses **Review Required**, holds enforcement, and directs the condition to an operator.

This is a fail-safe product choice:

- It protects a parker when reliable external evidence exists.
- It distinguishes policy violations from system uncertainty.
- It gives operations a measurable queue rather than hiding failures.
- It preserves the evidence needed to resolve and audit the decision.

### Explainability before efficiency

Every compliance result exposes the source event, credential, policy profile, rule ID, timing, and reason. The app never treats a status badge as a sufficient explanation.

### Configuration over customer-specific code

Rules are modeled as tenant- and location-scoped profiles. Event variants can inherit reusable rules while preserving version and publishing history.

## AI and human-in-the-loop philosophy

AI in this concept can extract explicit statements, identify ambiguity, summarize evidence, classify likely failure points, and draft artifacts. It cannot publish production policy, issue or override a violation, honor a reservation, resolve an incident, or bypass a release gate.

Suggestions remain labeled and reviewable. Consequential actions require an authorized person, an explicit confirmation, a reason, and an audit event.

The demo uses deterministic local behavior rather than an external model API, so the interview flow remains reliable.

## Technical architecture

- Next.js App Router
- React and TypeScript
- A typed domain and deterministic mock-data layer under `lib/`
- Lucide icons
- Native SVG for the compact compliance outcome chart
- CSS design system purpose-built for a dense operations interface
- Client-side interaction state and `localStorage` for role, environment, and location preferences
- Node’s built-in test runner for critical compliance and RBAC behavior
- No backend or special deployment infrastructure

The product uses one coherent fictional tenant—Lakeview University in Chicago—and stable identifiers across vehicles, reservations, policies, incidents, evaluations, requests, releases, and audit events.

## Running locally

Requirements: Node.js 20 or later.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Primary routes:

- `/` — public landing page
- `/app` — live product
- `/app/policies`, `/app/simulator`, `/app/integrations`, `/app/releases`, `/app/audit`
- `/case-study` — product case study
- `/about` — creator contact and independent-concept context

To verify the production build:

```bash
npm run build
npm start
```

Run the critical domain tests:

```bash
npm test
```

## Demo tips

- Press `Cmd + K` or `Ctrl + K` and search `V92 8KL`, `SH-208291`, or `INC-2048`.
- Switch to **Compliance Admin** to enable temporary-entitlement and policy-publishing actions.
- Switch to **Viewer** to demonstrate read-only permissions.
- In Simulator, choose scenario D to show why uncertain integration state becomes Review Required.
- Open SpotHero from Integrations to reach the incident workspace and defect generator.

## Contact

- [Akash Sangami on LinkedIn](https://www.linkedin.com/in/akashsangami)
- [akashsangami@gmail.com](mailto:akashsangami@gmail.com)

## Disclaimer

GLIDE Guardrail is an independent product exploration inspired by the general challenges of parking operations. It does not copy or represent proprietary product screens, data, assets, or internal workflows. It is not affiliated with or endorsed by Premium Parking or GLIDEPARCS.
