import { env } from "cloudflare:workers";
import { and, eq, gt } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { enquiries } from "@/db/schema";

export const dynamic = "force-dynamic";
const limit = 5 * 1024 * 1024;
const reply = (body:object,status=200)=>Response.json(body,{status,headers:{"Cache-Control":"private, no-store"}});
const schema=z.object({
  name:z.string().trim().min(1).max(100).regex(/^[^\r\n]+$/),
  email:z.string().trim().email().max(254).toLowerCase(),
  interest:z.enum(["Business intelligence & reporting","Data engineering & Microsoft Fabric","IT consulting & managed services","Other"]),
  note:z.string().trim().max(1500),
  consent:z.literal("yes"),
  website:z.literal(""),
});
export async function POST(request:Request) {
  try {
    if(request.headers.get("sec-fetch-site")==="cross-site" || !request.headers.get("content-type")?.startsWith("multipart/form-data;")) return reply({error:"Invalid upload."},400);
    const max=limit+65536;
    if(Number(request.headers.get("content-length"))>max || !request.body) return reply({error:"The PDF must be no larger than 5 MB."},413);
    const reader=request.body.getReader(); const chunks:Uint8Array[]=[]; let length=0;
    while(true){const {done,value}=await reader.read();if(done)break;length+=value.byteLength;if(length>max){await reader.cancel();return reply({error:"The PDF must be no larger than 5 MB."},413);}chunks.push(value);}
    const bytes=new Uint8Array(length);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length;}
    let form:FormData;
    try{form=await new Response(bytes,{headers:{"Content-Type":request.headers.get("content-type")!}}).formData();}catch{return reply({error:"Invalid upload."},400);}
    const parsed=schema.safeParse({name:form.get("name"),email:form.get("email"),interest:form.get("interest"),note:form.get("note"),consent:form.get("consent"),website:form.get("website")});
    const file=form.get("resume");
    if(!parsed.success || !(file instanceof File)) return reply({error:"Complete all required fields, including permission to review your résumé."},400);
    if(file.size>limit) return reply({error:"The PDF must be no larger than 5 MB."},413);
    if(file.size<12 || !file.name.toLowerCase().endsWith(".pdf") || !["application/pdf","application/octet-stream",""].includes(file.type)) return reply({error:"Upload a valid PDF résumé."},400);
    const content=await file.arrayBuffer();const decoder=new TextDecoder();
    if(!/^%PDF-\d\.\d/.test(decoder.decode(content.slice(0,12))) || !/%%EOF\s*$/.test(decoder.decode(content.slice(-2048)))) return reply({error:"Upload a valid PDF résumé."},400);
    if(!env.BUCKET) throw new Error("Missing storage");
    const {name,email,interest,note}=parsed.data; const db=getDb();
    const recent=await db.select({id:enquiries.id}).from(enquiries).where(and(eq(enquiries.email,email),eq(enquiries.service,"Careers"),gt(enquiries.created,Math.floor(Date.now()/1000)-600))).limit(2);
    if(recent.length>=2) return reply({error:"Please wait ten minutes before submitting another résumé."},429);
    const id=crypto.randomUUID();const key="resumes/"+id+".pdf";
    await env.BUCKET.put(key,content,{httpMetadata:{contentType:"application/pdf"}});
    try{await db.insert(enquiries).values({id,name,email,service:"Careers",message:interest+(note?"\n\n"+note:""),meetingAt:null});}
    catch(e){await env.BUCKET.delete(key);throw e;}
    return reply({ok:true},201);
  }catch{return reply({error:"We couldn’t receive your résumé. Please try again."},503);}
}
