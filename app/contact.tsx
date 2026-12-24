"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { CalendarDays, Check, ChevronDown, LoaderCircle, LockKeyhole, Mail } from "lucide-react";
import MeetingCalendar from "./calendar";
import { serviceNames, serviceLabels, type Service } from "./services";
import { dayChoices, meetingInstant, meetingLabel, meetingTimes, validMeeting } from "./meeting";

export type Mode = "meeting" | "message";
type Props = {
  service: Service;
  onChange: (value: Service) => void;
  mode: Mode;
  onMode: (value: Mode) => void;
  sent: boolean;
  onSent: (sent: boolean) => void;
};

export default function Contact({ service, onChange, mode, onMode, sent, onSent }: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [now, setNow] = useState(0);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [receivedTime, setReceivedTime] = useState("");
  const notice = useRef<HTMLHeadingElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const meeting = mode === "meeting";
  const days = now ? dayChoices(now) : [];
  const times = date ? meetingTimes.filter(t => meetingInstant(date, t.value) > now) : [];
  const selectedDate = days.some(d => d.value === date) ? date : "";
  const selectedTime = selectedDate && times.some(t => t.value === time) ? time : "";
  const localTime = selectedTime ? new Date(meetingInstant(selectedDate, selectedTime)) : null;

  useEffect(() => {
    const update = () => setNow(Date.now());
    update();
    const tick = window.setInterval(update, 30000);
    window.addEventListener("focus", update);
    return () => { window.clearInterval(tick); window.removeEventListener("focus", update); };
  }, []);
  useEffect(() => { setError(""); }, [mode]);
  useEffect(() => {
    if (sent) notice.current?.focus();
  }, [sent]);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const fields = new FormData(event.currentTarget);
    const data = Object.fromEntries(fields);
    if (!String(data.name).trim() || String(data.message).trim().length < 5) {
      setError("Please enter your name and at least five characters about your project.");
      return;
    }
    if (meeting && !validMeeting(selectedDate, selectedTime)) {
      setNow(Date.now());
      setError("Please choose a future weekday and time.");
      return;
    }
    setBusy(true); setError("");
    try {
      const body = meeting ? { ...data, meeting: { date, time } } : data;
      const response = await fetch("/api/enquiries", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body), signal: AbortSignal.timeout(20000),
      });
      const result = await response.json() as { ok?: boolean; error?: string };
      if (!response.ok || !result.ok) {
        setError(result.error || "Please check your details and try again.");
        return;
      }
      setReceivedTime(meeting ? meetingLabel(meetingInstant(date, time) / 1000) : "");
      setDate(""); setTime(""); onChange("General enquiry"); onSent(true);
    } catch {
      setError("We couldn’t confirm delivery. Please check your connection and try again.");
    } finally { setBusy(false); }
  }
  function reset() {
    onSent(false);
    requestAnimationFrame(() => form.current?.querySelector("input")?.focus());
  }
  if (sent) return <div className="form-box sent" role="status">
    <div className="sent-check"><Check size={32}/></div>
    <h3 ref={notice} tabIndex={-1}>{receivedTime ? "Meeting Request Received" : "Message Received"}</h3>
    {receivedTime && <strong>{receivedTime}</strong>}
    <p>{receivedTime ? "Your meeting request is pending confirmation. We will confirm the time or suggest an alternative by email." : "Thank you for your enquiry. We will respond to the email address you provided."}</p>
    <button className="btn outline" onClick={reset}>Send Another Enquiry</button>
  </div>;

  return <form ref={form} className="form-box" onSubmit={send} aria-label="Get in Touch">
    <fieldset disabled={busy}>
      <legend className="sr-only">Contact Legate Advisory</legend>
      <div className="mode" role="group" aria-label="Contact options">
        <button type="button" aria-pressed={meeting} onClick={() => onMode("meeting")}><CalendarDays size={18}/>Request a Meeting</button>
        <button type="button" aria-pressed={!meeting} onClick={() => onMode("message")}><Mail size={18}/>Send a Message</button>
      </div>
      <div className="fields-row">
        <label>Full Name<input required name="name" autoComplete="name" placeholder="Your name" maxLength={100}/></label>
        <label>Email Address<input required name="email" type="email" autoComplete="email" placeholder="you@company.com" maxLength={254}/></label>
      </div>
      <label>Service of Interest
        <span className="select-box"><select name="service" value={service} onChange={e => onChange(e.target.value as Service)}>
          {serviceNames.map(item => <option key={item} value={item}>{serviceLabels[item]}</option>)}
        </select><ChevronDown aria-hidden="true" size={18}/></span>
      </label>
      {meeting && <div className="preferences">
        <div className="meeting-fields">
          <div><p className="field-label">Preferred Date</p><MeetingCalendar days={days} value={selectedDate} onChange={d=>{setDate(d);setTime("");}}/></div>
          <label>Preferred Time (IST)
            <span className="select-box"><select required aria-describedby="times-help" disabled={!selectedDate} value={selectedTime} onChange={e => setTime(e.target.value)}>
              <option value="" disabled>Choose a time</option>
              {times.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select><ChevronDown aria-hidden="true" size={18}/></span>
          </label>
        </div>
        {localTime && localTime.getTimezoneOffset() !== -330 && <p className="hint" role="status">Your local time is {localTime.toLocaleString("en-GB", {weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true, timeZoneName: "short"})}.</p>}
        <p className="hint" id="times-help">Monday to Friday, India Standard Time (UTC+5:30). Your meeting will be confirmed by email.</p>
      </div>}
      <label>Project Requirements<textarea required rows={3} name="message" placeholder="Describe your requirements or business challenge." minLength={5} maxLength={2000}/></label>
      <input hidden autoComplete="off" name="website" tabIndex={-1}/>
      <p className="fine-print"><LockKeyhole size={15}/>We use your details to respond to this enquiry. Please do not include passwords or confidential information.</p>
      {error && <p className="error" role="alert">{error}</p>}
      <button className="btn primary submit" disabled={busy} type="submit">{busy ? <><LoaderCircle className="spin" size={19}/>Sending…</> : meeting ? "Send Meeting Request" : "Send Message"}</button>
    </fieldset>
  </form>;
}
