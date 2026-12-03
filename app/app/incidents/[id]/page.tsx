import InvestigatorApp from "@/components/investigator/app-shell";

export default async function IncidentRoute({params}:{params:Promise<{id:string}>}) {
  const {id}=await params;
  return <InvestigatorApp initialView="incident" incidentId={id}/>;
}
