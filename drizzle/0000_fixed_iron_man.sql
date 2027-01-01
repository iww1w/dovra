CREATE TABLE `requests` (
	`id` text PRIMARY KEY NOT NULL,
	`received` integer NOT NULL,
	`sender` text NOT NULL,
	`kind` text NOT NULL,
	`customer` text NOT NULL,
	`phone` text NOT NULL,
	`selection` text NOT NULL,
	`comment` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `sender_received` ON `requests` (`sender`,`received`);