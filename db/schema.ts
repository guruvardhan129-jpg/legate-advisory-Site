import { sql } from "drizzle-orm";
import { integer, sqliteTable, text, index } from "drizzle-orm/sqlite-core";

export const enquiries = sqliteTable("enquiries", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  service: text("service").notNull(),
  message: text("message").notNull(),
  meetingAt: integer("meeting_at"),
  created: integer("created").notNull().default(sql`(unixepoch())`),
  handled: integer("handled", { mode: "boolean" }).notNull().default(false),
}, table => [index("enquiries_time").on(table.created)]);

// After verifying the owner, pin the inbox to their site-specific user ID.
export const inboxOwner = sqliteTable("inbox_owner", {
  slot: integer("slot").primaryKey(),
  userId: text("user_id").notNull(),
});
