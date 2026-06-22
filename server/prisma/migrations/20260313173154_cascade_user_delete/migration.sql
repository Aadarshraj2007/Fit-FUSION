-- DropForeignKey
ALTER TABLE `challengeparticipant` DROP FOREIGN KEY `ChallengeParticipant_userId_fkey`;

-- AddForeignKey
ALTER TABLE `ChallengeParticipant` ADD CONSTRAINT `ChallengeParticipant_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
