// Store an absolute time. The site always offers meetings in India Standard Time.
const offset = 330 * 60 * 1000;
const day = 86_400_000;

export function dateInIndia(now = Date.now()) {
  return new Date(now + offset).toISOString().slice(0, 10);
}

export function weekday(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00Z");
  return Number.isFinite(date.valueOf()) && date.toISOString().slice(0, 10) === value &&
    date.getUTCDay() >= 1 && date.getUTCDay() <= 5;
}

export const meetingTimes = Array.from({ length: 48 }, (_, i) => {
  const hour = Math.floor(i / 2);
  const minutes = i % 2 ? "30" : "00";
  return {
    value: String(hour).padStart(2, "0") + ":" + minutes,
    label: String(hour % 12 || 12) + ":" + minutes + (hour < 12 ? " am" : " pm"),
  };
});

export function meetingInstant(date: string, time: string) {
  return Date.parse(date + "T" + time + ":00+05:30");
}

export function validMeeting(date: string, time: string, now = Date.now()) {
  return weekday(date) && meetingTimes.some(item => item.value === time) &&
    meetingInstant(date, time) > now && dayChoices(now).some(day => day.value === date);
}

const dateStyle = new Intl.DateTimeFormat("en-IN", {
  weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata",
});
export function dayChoices(now: number) {
  const choices: { value: string; label: string }[] = [];
  for (let n = 0; choices.length < 30; n++) {
    const value = dateInIndia(now + n * day);
    if (weekday(value) && meetingInstant(value, meetingTimes.at(-1)!.value) > now) {
      choices.push({ value, label: dateStyle.format(new Date(value + "T00:00:00Z")) });
    }
  }
  return choices;
}
export function meetingLabel(timestamp: number) {
  const instant = new Date(timestamp * 1000);
  const time = instant.toLocaleTimeString("en-IN", {
    timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit", hour12: true,
  });
  return dateStyle.format(instant) + " at " + time + " IST";
}
