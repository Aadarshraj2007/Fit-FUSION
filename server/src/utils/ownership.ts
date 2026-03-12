export const ensureOwner = (resourceUserId: number, userId: number) => {
  if (resourceUserId !== userId) {
    const e: any = new Error("Unauthorized");
    e.status = 403;
    throw e;
  }
};