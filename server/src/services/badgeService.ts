// import prisma from "../prisma";

// export const awardBadges = async (userId: string) => {
//   const completed = await prisma.challengeParticipant.count({ where: { userId } });
//   let name: string | null = null;
//   if (completed >= 20) name = "Gold";
//   else if (completed >= 10) name = "Silver";
//   else if (completed >= 5) name = "Bronze";

//   if (name) {
//     const exists = await prisma.badge.findFirst({ where: { userId, name } });
//     if (!exists) {
//       await prisma.badge.create({ data: { userId, name, iconUrl: `/icons/${name.toLowerCase()}.png` } });
//     }
//   }
//   return name;
// };