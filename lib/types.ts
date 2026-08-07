export type Role = "Product Manager" | "Compliance Admin" | "Site Admin" | "Viewer";
export type Health = "Healthy" | "Degraded" | "Incident";
export type ComplianceState = "Compliant" | "Review Required" | "Grace Period" | "Violation";

export interface Tenant { id: string; name: string; city: string; state: string }
export interface Location { id: string; code: string; name: string; spaces: number; type: string }
export interface User { id: string; name: string; initials: string; role: Role }
export interface Vehicle { id: string; plate: string; state: string; make: string; color: string }
export interface Permit { id: string; type: string; holder: string; validThrough: string }
export interface Reservation { id: string; source: string; start: string; end: string; paymentState: string; syncState: string }
export interface ComplianceRule { id: string; credential: string; outcome: string; detail: string; inherited?: boolean }
export interface PolicyProfile { id: string; name: string; version: string; status: string; scope: string; effective: string; rules: ComplianceRule[] }
export interface FeedEvent {
  id: string; time: string; vehicle: Vehicle; location: string; source: string;
  credential: string; state: ComplianceState; detail: string; rule: string;
}
export interface Integration {
  id: string; name: string; status: Health; volume: string; success: string;
  latency: string; errors: number; incident: string; trend: number[];
}
export interface TraceEvent { time: string; name: string; detail: string; status: "pass" | "fail" | "pending" }
export interface AuditEvent {
  id: string; time: string; title: string; actor: string; source: string; objectId: string;
  type: string; location: string; detail: string; before?: string; after?: string; requestId: string;
}
