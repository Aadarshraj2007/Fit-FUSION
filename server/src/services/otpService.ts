import prisma from "../prisma";
import nodemailer from "nodemailer";
import { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM, OTP_TTL_MINUTES } from "../config";

const transporter = nodemailer.createTransport({
  host: SMTP_HOST,
  port: SMTP_PORT,
  secure: SMTP_PORT === 465,
  auth: { user: SMTP_USER, pass: SMTP_PASS },
});

// Send OTP email
export const sendOtpEmail = async (email: string, code: string) => {
  try {
    await transporter.sendMail({
      from: {name:"FitFusion",
             address: SMTP_FROM!
      },
      to: email,
      subject: "FITFUSION OTP",
      text: `Your FITFUSION OTP is ${code}. It expires in ${OTP_TTL_MINUTES} minutes.`,
    });
    //console.log(`📧 OTP sent to ${email}`);
  } catch (err) {
    console.error("❌ Failed to send OTP email:", err);
  }
  //console.log(`🔑 OTP for ${email}: ${code} (expires in ${OTP_TTL_MINUTES} minutes)`);
};

export const createAndSendOtpForUser = async (
  userId: string | null,
  email: string,
  tempName?: string,
  tempPassword?: string
) => {
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  const expiresAt = new Date(Date.now() + OTP_TTL_MINUTES * 60 * 1000);

  await prisma.otp.create({
    data: {
      code,
      expiresAt,
      userId,
      tempName: tempName || null,
      tempPassword: tempPassword || null,
      email: email,
    },
  });

  await sendOtpEmail(email, code);
  return code;
};

export const verifyOtpForUser = async (
  email: string,
  code: string
) => {
  const record = await prisma.otp.findFirst({
    where: {
      email,
      code
    },
    orderBy: { createdAt: "desc" }
  });

  if (!record) return null;
  if (record.expiresAt < new Date()) return null;

  const tempData = {
    tempName: record.tempName,
    tempPassword: record.tempPassword
  };

  await prisma.otp.delete({
    where: { id: record.id }
  });

  return tempData;
};