import { env } from "cloudflare:workers";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { enquiries } from "@/db/schema";
import { isOwner } from "@/app/inbox-owner";
import { z } from "zod";

export const dynamic="force-dynamic";
const error=(status:number)=>new Response(null,{status,headers:{"Cache-Control":"private, no-store"}});
export async function GET(request:Request){
  try{
    if(!await isOwner())return error(403);
    const id=z.string().uuid().safeParse(new URL(request.url).searchParams.get("id"));
    if(!id.success)return error(400);
    const record=await getDb().select({id:enquiries.id}).from(enquiries).where(and(eq(enquiries.id,id.data),eq(enquiries.service,"Careers"))).get();
    if(!record)return error(404);
    if(!env.BUCKET)return error(503);
    const pdf=await env.BUCKET.get("resumes/"+record.id+".pdf");
    if(!pdf)return error(404);
    return new Response(pdf.body,{headers:{"Content-Type":"application/pdf","Content-Disposition":'attachment; filename="resume.pdf"',"X-Content-Type-Options":"nosniff","Cache-Control":"private, no-store"}});
  }catch{return error(503);}
}
