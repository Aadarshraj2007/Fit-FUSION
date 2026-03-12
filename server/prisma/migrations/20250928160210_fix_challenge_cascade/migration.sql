-- DropForeignKey
ALTER TABLE `challengeparticipant` DROP FOREIGN KEY `ChallengeParticipant_challengeId_fkey`;

-- DropIndex
DROP INDEX `ChallengeParticipant_challengeId_fkey` ON `challengeparticipant`;

-- AddForeignKey
ALTER TABLE `ChallengeParticipant` ADD CONSTRAINT `ChallengeParticipant_challengeId_fkey` FOREIGN KEY (`challengeId`) REFERENCES `Challenge`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
