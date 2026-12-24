import { requireChatGPTUser } from "../chatgpt-auth";
import Brand from "../brand";
import Inbox from "./inbox";
import { isOwner } from "../inbox-owner";

export const dynamic = "force-dynamic";
export const metadata = { title: "Enquiries | Legate Advisory", robots: { index: false, follow: false } };

export default async function InboxPage() {
  await requireChatGPTUser("/enquiries");
  return <main className="inbox">
    <header className="inbox-header"><Brand/><a href="/">View website</a></header>
    {await isOwner() ? <Inbox/> : <p role="alert">This private inbox is only available to the site owner.</p>}
  </main>;
}
