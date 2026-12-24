"use client";
import { useState, useEffect } from "react";
import { Check, InboxIcon, Mail, RotateCw } from "lucide-react";
import { meetingLabel } from "../meeting";
import type { enquiries } from "@/db/schema";

type Enquiry = typeof enquiries.$inferSelect;
const date = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short",
});
function replyLink(item: Enquiry) {
  const address = "mailto:" + encodeURIComponent(item.email).replace("%40", "@");
  const topic = item.meetingAt ? "Meeting request" : item.service;
  const greeting = "Hello " + item.name + ",\n\n";
  const body = item.meetingAt
    ? greeting + "Thank you for requesting a meeting on " + meetingLabel(item.meetingAt) + ".\n\n"
    : greeting;
  return address + "?subject=" + encodeURIComponent("Legate Advisory | " + topic) + "&body=" + encodeURIComponent(body);
}

export default function Inbox() {
  const [rows, setRows] = useState<Enquiry[]>([]);
  const [error, setError] = useState("");
  const [more, setMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState("");
  async function load(offset = 0) {
    setLoading(true); setError("");
    try {
      const res = await fetch("/api/enquiries?offset=" + offset, { cache: "no-store" });
      const data = await res.json() as { error: string, rows: Enquiry[], more: boolean };
      if (!res.ok) { setError(data.error); return; }
      setRows(previous => offset === 0 ? data.rows : [...previous, ...data.rows]);
      setMore(data.more);
    } catch { setError("Could not load enquiries. Please refresh."); }
    finally { setLoading(false); }
  }
  useEffect(() => { void load(); }, []);
  async function toggle(item: Enquiry) {
    setUpdating(item.id); setError("");
    try {
      const res = await fetch("/api/enquiries", {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: item.id, handled: !item.handled }),
      });
      if (!res.ok) throw new Error();
      setRows(items => items.map(row => row.id === item.id ? {...row, handled: !row.handled} : row));
    } catch { setError("Could not update this enquiry. Please try again."); }
    finally { setUpdating(""); }
  }
  return <>
    <div className="inbox-title"><h1>Private inbox<span>.</span></h1><button className="btn outline small" disabled={loading || !!updating} onClick={() => load()}><RotateCw size={16}/>Refresh</button></div>
    {error && <p role="alert" className="error">{error}</p>}
    {!error && !rows.length && !loading && <div className="empty"><InboxIcon size={42}/><h2>No enquiries yet</h2><p>Meeting requests, messages and career applications will appear here.</p></div>}
    {rows.map(item => <article key={item.id} className="lead">
      <div className="lead-meta"><strong>{item.handled ? "Handled" : "Open"} · {item.service}</strong><span>{date.format(item.created * 1000)} IST</span></div>
      <h2>{item.name}</h2><div>{item.email}</div>
      {item.meetingAt != null && <div className="meeting-note">Requested meeting · {meetingLabel(item.meetingAt)}</div>}
      <p>{item.message}</p>
      <div className="row"><a className="btn dark small" href={replyLink(item)}><Mail size={16}/>Reply by email</a>
      {item.service==="Careers" && <a className="btn outline small" href={"/api/careers/resume?id="+encodeURIComponent(item.id)}>Download PDF résumé</a>}
      <button disabled={!!updating || loading} className="btn small outline" onClick={() => toggle(item)}>{item.handled ? "Reopen" : <><Check size={16}/>Mark handled</>}</button></div>
    </article>)}
    {loading && <p role="status">Loading enquiries…</p>}
    {more && !loading && <button className="btn outline" onClick={() => load(rows.length)}>Load more</button>}
  </>;
}
