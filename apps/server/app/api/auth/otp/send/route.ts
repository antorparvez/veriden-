import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendSms } from "@/lib/sms";
import { createSession } from "@/lib/session";

// POST /api/auth/otp/send
export async function POST(req: Request) {
  const url = new URL(req.url);
  const action = url.pathname.endsWith("/send") ? "send" : "verify";

  const body = await req.json();

  if (action === "send") {
    const { phone } = body;

    if (!phone) {
      return NextResponse.json({ error: "Phone number required" }, { status: 400 });
    }

    // Rate limit: max 3 OTPs per phone per 10 minutes
    const recentOtps = await prisma.otpCode.count({
      where: {
        phone,
        createdAt: { gte: new Date(Date.now() - 10 * 60 * 1000) },
      },
    });

    if (recentOtps >= 3) {
      return NextResponse.json(
        { error: "Too many OTP requests. Try again in 10 minutes." },
        { status: 429 }
      );
    }

    // Generate 6-digit OTP
    const code = Math.floor(100000 + Math.random() * 900000).toString();

    await prisma.otpCode.create({
      data: {
        phone,
        code,
        expiresAt: new Date(Date.now() + 5 * 60 * 1000), // 5 minutes
      },
    });

    // Send SMS
    await sendSms(phone, `Your VerIDen code: ${code}\nExpires in 5 minutes.`);

    return NextResponse.json({ success: true });
  }

  return NextResponse.json({ error: "Not found" }, { status: 404 });
}
