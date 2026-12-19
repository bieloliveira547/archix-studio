CREATE TABLE `projects` (
	`id` varchar(64) NOT NULL,
	`projectName` varchar(160) NOT NULL,
	`state` text NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `projects_id` PRIMARY KEY(`id`)
);
