import { Router } from "express";
import prisma from "../prisma";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { asyncHandler } from "../utils/asyncHandler";
import { createAndSendOtpForUser, verifyOtpForUser } from "../services/otpService";
import { validate } from "../middleware/validate";
import { requestOtpSchema, verifyOtpSchema } from "../validators/schemas";
import { ensureAuth } from "../middleware/auth";
import { JWT_SECRET } from "../config";

const router = Router();
const SALT_ROUNDS = 10;

/**
 * 🔐 Strong password regex helper (ADDED)
 */
function isStrongPassword(password: string) {
  const strongPasswordRegex =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/;
  return strongPasswordRegex.test(password);
}

/**
 * Helper to create JWT
 */
function generateToken(user: any) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: "7d" }
  );
}

/**
 * Signup (hashed password)
 */
router.post(
  "/signup",
  asyncHandler(async (req: any, res: any) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email, and password are required" });
    }

    // 🔐 Strong password check (ADDED)
    if (!isStrongPassword(password)) {
      return res.status(400).json({
        message:
          "Password must be at least 8 characters long and include uppercase, lowercase, number, and special character",
      });
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        isVerified: true,
        role: "user",
      },
    });

    const token = generateToken(user);

    res.json({
      success: true,
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
  })
);

/**
 * Login (LAZY PASSWORD MIGRATION APPLIED)
 */
router.post(
  "/login",
  asyncHandler(async (req: any, res: any) => {
    const { email, password } = req.body;

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    /**
     * 🔁 LAZY MIGRATION
     */
    const isHashed = user.password.startsWith("$2b$");

    if (!isHashed) {
      const newHashedPassword = await bcrypt.hash(user.password, SALT_ROUNDS);

      await prisma.user.update({
        where: { id: user.id },
        data: { password: newHashedPassword },
      });

      user.password = newHashedPassword;
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = generateToken(user);

    res.json({
      success: true,
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
  })
);

/**
 * Reset password after OTP verification
 */
router.post(
  "/reset-password",
  asyncHandler(async (req: any, res: any) => {
    const { email, code, newPassword } = req.body;

    if (!email || !code || !newPassword) {
      return res.status(400).json({
        message: "Email, OTP code and new password are required",
      });
    }

    // 🔐 strong password check
    if (!isStrongPassword(newPassword)) {
      return res.status(400).json({
        message:
          "Password must be at least 8 characters long and include uppercase, lowercase, number, and special character",
      });
    }

    // verify OTP
    const otpData = await verifyOtpForUser(email, code.trim());

    if (!otpData) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired OTP",
      });
    }

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, SALT_ROUNDS);

    await prisma.user.update({
      where: { email },
      data: { password: hashedPassword },
    });

    res.json({
      success: true,
      message: "Password reset successfully",
    });
  })
);

/**
 * Request OTP
 */
router.post(
  "/request-otp",
  validate(requestOtpSchema),
  asyncHandler(async (req: any, res: any) => {
    const { name, email, password, signup } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });

    if (signup) {
      if (user) {
        return res.status(400).json({ message: "User already exists. Please login." });
      }

      if (!name || !password) {
        return res.status(400).json({ message: "Name and password required for signup" });
      }

      // 🔐 Strong password check for OTP signup (ADDED)
      if (!isStrongPassword(password)) {
        return res.status(400).json({
          message:
            "Password must be at least 8 characters long and include uppercase, lowercase, number, and special character",
        });
      }

      const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
      await createAndSendOtpForUser(null, email, name, hashedPassword);
    } else {
      if (!user) {
        return res.status(400).json({ message: "User not found. Please sign up." });
      }

      await createAndSendOtpForUser(user.id, email);
    }

    res.json({ message: "OTP sent successfully" });
  })
);

/**
 * Verify OTP
 */
router.post(
  "/verify-otp",
  validate(verifyOtpSchema),
  asyncHandler(async (req: any, res: any) => {
    const { email, code } = req.body;

    const tempData =
      (await verifyOtpForUser(null, code.trim())) ||
      (await verifyOtpForUser(email, code.trim()));

    if (!tempData) {
      return res.status(400).json({ success: false, error: "Invalid or expired OTP" });
    }

    let user = await prisma.user.findUnique({ where: { email } });

    if (!user && tempData.tempName && tempData.tempPassword) {
      user = await prisma.user.create({
        data: {
          name: tempData.tempName,
          email,
          password: tempData.tempPassword,
          isVerified: true,
          role: "user",
        },
      });
    }

    const token = generateToken(user);

    res.json({
      success: true,
      message: "OTP verified successfully",
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
  })
);

/**
 * Check if user exists
 */
router.get(
  "/check-user",
  asyncHandler(async (req: any, res: any) => {
    const { email } = req.query;
    const user = await prisma.user.findUnique({ where: { email: String(email) } });
    res.json({ exists: !!user });
  })
);

/**
 * Get logged-in user info
 */
router.get(
  "/me",
  ensureAuth,
  asyncHandler(async (req: any, res: any) => {
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (!user) return res.status(404).json({ message: "User not found" });

    res.json({ id: user.id, name: user.name, email: user.email, role: user.role });
  })
);

/**
 * Update user profile
 */
router.put(
  "/update",
  ensureAuth,
  asyncHandler(async (req: any, res: any) => {
    const userId = req.user.id;
    const { name, email } = req.body;

    if (!name || !email) {
      return res.status(400).json({ message: "Name and email required" });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing && existing.id !== userId) {
      return res.status(400).json({ message: "Email already in use" });
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { name, email },
    });

    res.json({
      success: true,
      user: {
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
      },
    });
  })
);

/**
 * Delete account
 */
router.delete(
  "/delete-account",
  ensureAuth,
  asyncHandler(async (req: any, res: any) => {
    const userId = req.user.id;

    await prisma.challengeParticipant.deleteMany({ where: { userId } });
    await prisma.user.delete({ where: { id: userId } });

    res.json({ message: "Account deleted successfully" });
  })
);

export default router;