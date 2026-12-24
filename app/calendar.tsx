"use client";
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const fmt = new Intl.DateTimeFormat("en-IN",{month:"long",year:"numeric",timeZone:"UTC"});
export default function MeetingCalendar({days, value, onChange}:{days:{value:string,label:string}[],value:string,onChange:(value:string)=>void}) {
  const months = [...new Set(days.map(d=>d.value.slice(0,7)))];
  const [chosenMonth,setChosenMonth] = useState("");
  const month = months.includes(chosenMonth) ? chosenMonth : value && months.includes(value.slice(0,7)) ? value.slice(0,7) : months[0];
  if (!month) return <p className="hint">Loading available weekdays…</p>;
  const index = months.indexOf(month);
  const [year,m] = month.split("-").map(Number);
  const first = new Date(Date.UTC(year,m-1,1));
  const count = new Date(Date.UTC(year,m,0)).getUTCDate();
  const padding = (first.getUTCDay()+6)%7;
  return <div className="date-calendar" role="group" aria-label="Preferred meeting date">
    <div className="calendar-head">
      <button type="button" aria-label="Previous month" disabled={index===0} onClick={()=>setChosenMonth(months[index-1])}><ChevronLeft size={20}/></button>
      <strong aria-live="polite">{fmt.format(first)}</strong>
      <button type="button" aria-label="Next month" disabled={index===months.length-1} onClick={()=>setChosenMonth(months[index+1])}><ChevronRight size={20}/></button>
    </div>
    <div className="calendar-grid">
      {["Mo","Tu","We","Th","Fr","Sa","Su"].map(d=><span className="calendar-weekday" key={d}>{d}</span>)}
      {Array.from({length:padding},(_,i)=><span key={"blank"+i}/>)}
      {Array.from({length:count},(_,i)=>{
        const iso=month+"-"+String(i+1).padStart(2,"0");
        const option=days.find(d=>d.value===iso);
        return <button type="button" key={iso} disabled={!option} aria-pressed={value===iso} aria-label={option?.label ?? iso+" unavailable"} onClick={()=>onChange(iso)}>{i+1}</button>
      })}
    </div>
    <p className="hint" aria-live="polite">{days.find(d=>d.value===value)?.label ?? "Select an available weekday."}</p>
  </div>;
}
