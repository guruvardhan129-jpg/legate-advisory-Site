"use client";
import { useState, type FormEvent } from "react";
import { Check, LockKeyhole, LoaderCircle } from "lucide-react";
export default function CareerForm(){
  const [busy,setBusy]=useState(false),[sent,setSent]=useState(false),[error,setError]=useState("");
  async function send(event:FormEvent<HTMLFormElement>){
    event.preventDefault();if(busy)return;
    const data=new FormData(event.currentTarget);const file=data.get("resume");
    if(!(file instanceof File)||!file.name.toLowerCase().endsWith(".pdf")||!file.size||file.size>5*1024*1024){setError("Choose a PDF résumé no larger than 5 MB.");return;}
    setBusy(true);setError("");
    try{const response=await fetch("/api/careers",{method:"POST",body:data,signal:AbortSignal.timeout(45000)});const result=await response.json() as {ok?:boolean;error?:string};if(!response.ok||!result.ok){setError(result.error||"Please try again.");return;}setSent(true);}
    catch{setError("We couldn’t confirm delivery. Please check your connection and try again.");}finally{setBusy(false);}
  }
  if(sent)return <div className="form-box sent" role="status"><div className="sent-check"><Check size={32}/></div><h3>Résumé Received</h3><p>Thank you for your interest. We will contact you by email if a suitable opportunity becomes available.</p><a className="btn outline" href="/">Return to Homepage</a></div>;
  return <form className="form-box career-form" onSubmit={send}><fieldset disabled={busy}><legend className="sr-only">Express Interest</legend>
    <h3>Express Interest</h3>
    <label>Full Name<input name="name" required autoComplete="name" maxLength={100}/></label>
    <label>Email Address<input name="email" type="email" required autoComplete="email" maxLength={254}/></label>
    <label>Area of Interest<select name="interest" required defaultValue=""><option value="" disabled>Select an area</option><option value="Business intelligence &amp; reporting">Business Intelligence &amp; Reporting</option><option value="Data engineering &amp; Microsoft Fabric">Data Engineering &amp; Microsoft Fabric</option><option value="IT consulting &amp; managed services">IT Consulting &amp; Managed Services</option><option>Other</option></select></label>
    <label>Résumé (PDF, up to 5 MB)<input type="file" name="resume" accept=".pdf,application/pdf" required/></label>
    <label>Additional Information (Optional)<textarea name="note" rows={3} maxLength={1500}/></label>
    <label className="consent"><input type="checkbox" name="consent" value="yes" required/>I agree that Legate Advisory may review and retain my application for future opportunities.</label>
    <input hidden name="website" autoComplete="off" tabIndex={-1}/>
    <p className="fine-print"><LockKeyhole size={16}/>Only the site owner can access your submission.</p>
    {error&&<p className="error" role="alert">{error}</p>}
    <button className="btn primary submit" type="submit">{busy?<><LoaderCircle size={19} className="spin"/>Sending…</>:"Submit Résumé"}</button>
  </fieldset></form>;
}
