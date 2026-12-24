CREATE TABLE `enquiries` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`service` text NOT NULL,
	`message` text NOT NULL,
	`created` integer DEFAULT (unixepoch()) NOT NULL,
	`handled` integer DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE INDEX `enquiries_time` ON `enquiries` (`created`);--> statement-breakpoint
CREATE TABLE `inbox_owner` (
	`slot` integer PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL
);
