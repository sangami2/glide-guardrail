import { answerClaudeQuestion, investigateIncident } from "@/lib/claude-investigator";
import { incidentById } from "@/lib/incidents";

export async function POST(request:Request) {
  try {
    const body=await request.json() as {incidentId?:string;question?:string};
    if(!body.incidentId||!incidentById[body.incidentId])return Response.json({error:"A valid incidentId is required."},{status:400});
    if(body.question){
      if(body.question.trim().length<4)return Response.json({error:"Question is too short."},{status:400});
      return Response.json(await answerClaudeQuestion(body.incidentId,body.question));
    }
    const output=await investigateIncident(body.incidentId);
    return Response.json(output);
  } catch(error) {
    const message=error instanceof Error?error.message:"Investigation failed";
    return Response.json({error:message},{status:message.includes("API_KEY")?503:500});
  }
}
