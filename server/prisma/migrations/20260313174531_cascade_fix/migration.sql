-- DropForeignKey
ALTER TABLE `diet` DROP FOREIGN KEY `Diet_planId_fkey`;

-- DropForeignKey
ALTER TABLE `post` DROP FOREIGN KEY `Post_threadId_fkey`;

-- DropForeignKey
ALTER TABLE `workout` DROP FOREIGN KEY `Workout_planId_fkey`;

-- DropIndex
DROP INDEX `Diet_planId_fkey` ON `diet`;

-- DropIndex
DROP INDEX `Post_threadId_fkey` ON `post`;

-- DropIndex
DROP INDEX `Workout_planId_fkey` ON `workout`;

-- AddForeignKey
ALTER TABLE `Diet` ADD CONSTRAINT `Diet_planId_fkey` FOREIGN KEY (`planId`) REFERENCES `Plan`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Workout` ADD CONSTRAINT `Workout_planId_fkey` FOREIGN KEY (`planId`) REFERENCES `Plan`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Post` ADD CONSTRAINT `Post_threadId_fkey` FOREIGN KEY (`threadId`) REFERENCES `Thread`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
