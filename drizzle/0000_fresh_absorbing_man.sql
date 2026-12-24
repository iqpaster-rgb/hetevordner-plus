CREATE TABLE `demo_orders` (
	`id` text PRIMARY KEY NOT NULL,
	`customer` text NOT NULL,
	`i` integer NOT NULL,
	`j` integer NOT NULL,
	`n` integer NOT NULL,
	`price` integer NOT NULL,
	`link` text NOT NULL,
	`state` text NOT NULL,
	`created` integer NOT NULL,
	`updated` integer NOT NULL,
	`tx` text,
	`amount` integer,
	`recipient` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX `demo_orders_tx_unique` ON `demo_orders` (`tx`);--> statement-breakpoint
CREATE INDEX `by_customer` ON `demo_orders` (`customer`,`created`);--> statement-breakpoint
CREATE INDEX `by_created` ON `demo_orders` (`created`);