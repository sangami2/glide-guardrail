const centralTimeZone="America/Chicago";

export function formatCentralTime(value:string|Date,{seconds=false,hour12=true}:{seconds?:boolean;hour12?:boolean}={}){
  return new Intl.DateTimeFormat("en-US",{timeZone:centralTimeZone,hour:"numeric",minute:"2-digit",...(seconds?{second:"2-digit"}:{}),hour12}).format(new Date(value));
}

export function formatCentralDateTime(value:string|Date){
  return new Intl.DateTimeFormat("en-US",{timeZone:centralTimeZone,dateStyle:"medium",timeStyle:"long"}).format(new Date(value));
}

export function formatCentralDayLabel(value:string|Date=new Date()){
  const parts=new Intl.DateTimeFormat("en-US",{timeZone:centralTimeZone,weekday:"long",month:"long",day:"numeric"}).formatToParts(new Date(value));
  const values=Object.fromEntries(parts.map(part=>[part.type,part.value]));
  return `${values.weekday} · ${values.month} ${values.day}`;
}
