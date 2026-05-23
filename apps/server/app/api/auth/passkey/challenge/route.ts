import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateChallenge } from "@veriden/core";

// GET /api/auth/passkey/challenge
// Returns a random challenge for the client to sign
export async function GET() {
  const challenge = generateChallenge();

  // Store challenge in DB (expires in 5 minutes)
  await prisma.challenge.create({
    data: {
      challenge,
      expiresAt: new Date(Date.now() + 5 * 60 * 1000),
    },
  });

  return NextResponse.json({ challenge });
}
