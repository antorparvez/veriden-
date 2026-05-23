import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/session";

// POST /api/auth/otp/verify
export async function POST(req: Request) {
  const { phone, otp } = await req.json();

  if (!phone || !otp) {
    return NextResponse.json({ error: "Phone and OTP required" }, { status: 400 });
  }

  // Find valid OTP
  const otpRecord = await prisma.otpCode.findFirst({
    where: {
      phone,
      code: otp,
      used: false,
      expiresAt: { gte: new Date() },
    },
    orderBy: { createdAt: "desc" },
  });

  if (!otpRecord) {
    return NextResponse.json({ error: "Invalid or expired OTP" }, { status: 401 });
  }

  // Mark OTP as used
  await prisma.otpCode.update({
    where: { id: otpRecord.id },
    data: { used: true },
  });

  // Find or create user
  let user = await prisma.user.findUnique({ where: { phone } });

  if (!user) {
    user = await prisma.user.create({
      data: { phone },
    });
  }

  const session = await createSession(user.id);

  return NextResponse.json({
    id: user.id,
    phone: user.phone,
    email: user.email,
    name: user.name,
    token: session.token,
  });
}
