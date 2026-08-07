import type { AuditEvent, FeedEvent, Integration, Location, PolicyProfile, Tenant, TraceEvent, User } from "./types";

export const tenant: Tenant = { id: "ten-lvu", name: "Lakeview University", city: "Chicago", state: "Illinois" };

export const locations: Location[] = [
  { id: "loc-lot-c", code: "LOT C", name: "Stadium & Event Parking", spaces: 412, type: "Surface" },
  { id: "loc-north", code: "NORTH GARAGE", name: "Faculty + Visitor", spaces: 780, type: "Garage" },
  { id: "loc-health", code: "HEALTH SCIENCES DECK", name: "Hospital / Faculty / ADA", spaces: 526, type: "Deck" }
];

export const users: User[] = [
  { id: "usr-akash", name: "Akash", initials: "AS", role: "Product Manager" },
  { id: "usr-maya", name: "Maya Chen", initials: "MC", role: "Compliance Admin" },
  { id: "usr-jordan", name: "Jordan Ellis", initials: "JE", role: "Site Admin" },
  { id: "usr-view", name: "Akash", initials: "AS", role: "Viewer" }
];

export const policyProfiles: PolicyProfile[] = [
  {
    id: "pol-bball-32", name: "Basketball Event", version: "v3.2", status: "Draft",
    scope: "Lakeview University · LOT C", effective: "Event days · 4:30 PM–11:59 PM",
    rules: [
      { id: "R-104", credential: "Student Permit", outcome: "Invalid after 4:30 PM", detail: "15 minute relocation grace period" },
      { id: "R-105", credential: "Faculty Permit", outcome: "Remains valid", detail: "Event restriction exemption", inherited: true },
      { id: "R-108", credential: "ADA Permit", outcome: "Remains valid", detail: "Accessibility exemption", inherited: true },
      { id: "R-112", credential: "SpotHero Reservation", outcome: "Valid in reservation window", detail: "Hold enforcement if external confirmation is unresolved" },
      { id: "R-116", credential: "Visitor", outcome: "Payment required after 5:00 PM", detail: "Event rate applies" },
      { id: "R-121", credential: "Emergency Vehicle", outcome: "Exempt", detail: "Verified emergency classification" }
    ]
  }
];

const vehicle = (id: string, plate: string, state: string, make: string, color: string) => ({ id, plate, state, make, color });
export const feedEvents: FeedEvent[] = [
  { id: "eval-4108", time: "12:42:18 PM", vehicle: vehicle("veh-abc", "ABC 1234", "IL", "Honda Accord", "Graphite"), location: "LOT C", source: "GLIDE Eye Fixed LPR", credential: "Student Permit", state: "Compliant", detail: "Permit active; event restriction begins at 4:30 PM", rule: "Normal Weekday · R-021" },
  { id: "eval-4107", time: "12:41:52 PM", vehicle: vehicle("veh-v92", "V92 8KL", "IL", "Volvo XC60", "White"), location: "LOT C", source: "SpotHero Reservation", credential: "Sync pending", state: "Review Required", detail: "External reservation confirmed; entitlement synchronization delayed", rule: "Basketball Event v3.2 · R-112" },
  { id: "eval-4106", time: "12:40:27 PM", vehicle: vehicle("veh-743", "743 XYZ", "WI", "Ford Escape", "Blue"), location: "NORTH GARAGE", source: "GLIDE Eye Entry LPR", credential: "No Active Entitlement", state: "Grace Period", detail: "Arrival grace active · 09:42 remaining", rule: "Normal Weekday · R-033" },
  { id: "eval-4105", time: "12:39:58 PM", vehicle: vehicle("veh-park", "PARK 77", "IL", "Toyota Camry", "Black"), location: "LOT C", source: "GLIDE Eye Fixed LPR", credential: "Student Permit", state: "Violation", detail: "Event restriction; relocation grace expired at 4:45 PM", rule: "Basketball Event v3.1 · R-104" },
  { id: "eval-4104", time: "12:38:41 PM", vehicle: vehicle("veh-ada", "8ADA21", "IL", "Subaru Outback", "Silver"), location: "HEALTH SCIENCES DECK", source: "Cloud Permits", credential: "ADA Permit", state: "Compliant", detail: "ADA permit verified and active", rule: "Normal Weekday · R-018" },
  { id: "eval-4103", time: "12:36:09 PM", vehicle: vehicle("veh-fac", "LVU 512", "IL", "Audi Q5", "Gray"), location: "LOT C", source: "Cloud Permits", credential: "Faculty Permit", state: "Compliant", detail: "Faculty permit remains valid during event profile", rule: "Basketball Event v3.2 · R-105" },
  { id: "eval-4102", time: "12:34:55 PM", vehicle: vehicle("veh-pay", "CHI 804", "IL", "Hyundai Tucson", "Blue"), location: "NORTH GARAGE", source: "Payment Service", credential: "Visitor Payment", state: "Compliant", detail: "Payment session active through 2:30 PM", rule: "Normal Weekday · R-041" },
  { id: "eval-4101", time: "12:32:16 PM", vehicle: vehicle("veh-res", "22 SPOT", "WI", "Kia Sportage", "Green"), location: "LOT C", source: "SpotHero Reservation", credential: "Prepaid Reservation", state: "Compliant", detail: "Reservation confirmed within active window", rule: "Basketball Event v3.2 · R-112" },
  { id: "eval-4100", time: "12:30:48 PM", vehicle: vehicle("veh-stu", "LVU 903", "IL", "Mazda CX-5", "Red"), location: "LOT C", source: "Cloud Permits", credential: "Student Permit", state: "Compliant", detail: "Permit active before relocation cutoff", rule: "Basketball Event v3.2 · R-104" },
  { id: "eval-4099", time: "12:28:03 PM", vehicle: vehicle("veh-emg", "MED 218", "IL", "Ford Explorer", "White"), location: "HEALTH SCIENCES DECK", source: "GLIDE Eye Entry LPR", credential: "Emergency Vehicle", state: "Compliant", detail: "Verified emergency classification exempt", rule: "Emergency Override · R-121" }
];

export const integrations: Integration[] = [
  { id: "int-lpr", name: "GLIDE Eye LPR", status: "Healthy", volume: "128,412", success: "99.99%", latency: "18 ms", errors: 8, incident: "42d ago", trend: [97,98,98,99,98,99,99,100] },
  { id: "int-permits", name: "Cloud Permits", status: "Healthy", volume: "34,882", success: "99.98%", latency: "43 ms", errors: 7, incident: "19d ago", trend: [98,98,99,99,99,98,99,99] },
  { id: "int-payments", name: "Payment Service", status: "Healthy", volume: "18,291", success: "99.95%", latency: "81 ms", errors: 9, incident: "8d ago", trend: [97,99,98,99,98,99,99,99] },
  { id: "int-spothero", name: "SpotHero", status: "Degraded", volume: "6,482", success: "99.61%", latency: "486 ms", errors: 26, incident: "Active · INC-2048", trend: [99,98,99,96,91,89,92,90] },
  { id: "int-hotel", name: "Hotel PMS", status: "Healthy", volume: "2,147", success: "99.93%", latency: "112 ms", errors: 2, incident: "31d ago", trend: [98,97,99,98,99,99,98,99] }
];

export const incidentTrace: TraceEvent[] = [
  { time: "12:33:02.104", name: "ReservationReceived", detail: "SH-208291", status: "pass" },
  { time: "12:33:02.179", name: "ReservationValidated", detail: "PASS · schema v2.4", status: "pass" },
  { time: "12:33:02.311", name: "EntitlementCreateRequested", detail: "REQ-8C91A", status: "pass" },
  { time: "12:33:07.313", name: "EntitlementCreateTimeout", detail: "HTTP 504 · 5,002 ms", status: "fail" },
  { time: "12:33:08.011", name: "RetryScheduled", detail: "Backoff 10 seconds", status: "pending" },
  { time: "12:33:18.484", name: "RetryAttempted", detail: "Attempt 2 of 3", status: "pass" },
  { time: "12:33:23.486", name: "RetryFailed", detail: "HTTP 504 · 5,002 ms", status: "fail" }
];

export const auditEvents: AuditEvent[] = [
  { id: "aud-881", time: "18:03:02", title: "SpotHero reservation received", actor: "System", source: "Reservation Service", objectId: "SH-208291", type: "Reservation", location: "LOT C", detail: "Validated inbound aggregator payload.", requestId: "REQ-8C91A" },
  { id: "aud-882", time: "18:03:03", title: "Reservation validated", actor: "Reservation Service", source: "SpotHero", objectId: "SH-208291", type: "Validation", location: "LOT C", detail: "Required vehicle, facility, window and payment fields present.", requestId: "REQ-8C91A" },
  { id: "aud-883", time: "18:03:04", title: "Entitlement creation attempted", actor: "Entitlement Service", source: "Reservation Service", objectId: "SH-208291", type: "Entitlement", location: "LOT C", detail: "Create request issued for LOT C.", requestId: "REQ-8C91A" },
  { id: "aud-884", time: "18:03:09", title: "API timeout", actor: "Entitlement Service", source: "Entitlement API", objectId: "SH-208291", type: "Error", location: "LOT C", detail: "Request exceeded 5 second timeout. HTTP 504.", requestId: "REQ-8C91A" },
  { id: "aud-885", time: "18:05:21", title: "Compliance evaluation placed on hold", actor: "Compliance Engine", source: "Guardrail", objectId: "V92 8KL", type: "Compliance", location: "LOT C", detail: "Fail-safe state applied because external confirmation exists.", before: "Unknown", after: "Review Required", requestId: "REQ-8C91A" },
  { id: "aud-886", time: "18:11:22", title: "Temporary entitlement approved", actor: "Priya Nair", source: "Operations Console", objectId: "SH-208291", type: "Override", location: "LOT C", detail: "Reservation evidence reviewed; 90-minute temporary entitlement approved.", before: "Missing entitlement", after: "Temporary entitlement · expires 19:41", requestId: "REQ-BF229" },
  { id: "aud-887", time: "18:11:23", title: "Vehicle marked compliant", actor: "Compliance Engine", source: "Guardrail", objectId: "V92 8KL", type: "Compliance", location: "LOT C", detail: "Re-evaluation completed against temporary entitlement.", before: "Review Required", after: "Compliant", requestId: "REQ-BF229" }
];

export const complianceChart = [
  { hour: "1a", compliant: 82, review: 4, violation: 3 }, { hour: "3a", compliant: 77, review: 3, violation: 2 },
  { hour: "5a", compliant: 71, review: 2, violation: 2 }, { hour: "7a", compliant: 124, review: 5, violation: 4 },
  { hour: "9a", compliant: 188, review: 6, violation: 7 }, { hour: "11a", compliant: 213, review: 12, violation: 9 },
  { hour: "1p", compliant: 201, review: 8, violation: 6 }
];
