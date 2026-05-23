import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifySignature } from "@veriden/core";
import { createSession } from "@/lib/session";

// POST /api/auth/passkey/verify
// Verifies the signed challenge and issues a session
export async function POST(req: Request) {
  const { signature, challenge, publicKey } = await req.json();

  // 1. Find and validate challenge
  const storedChallenge = await prisma.challenge.findUnique({
    where: { challenge },
  });

  if (!storedChallenge || storedChallenge.expiresAt < new Date()) {
    return NextResponse.json({ error: "Challenge expired or invalid" }, { status: 401 });
  }

  // 2. Find user by public key
  const user = await prisma.user.findFirst({
    where: { publicKey },
  });

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  // 3. Verify signature using user's stored public key
  const isValid = await verifySignature(challenge, signature, user.publicKey!);

  if (!isValid) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  // 4. Delete used challenge
  await prisma.challenge.delete({ where: { challenge } });

  // 5. Create session
  const session = await createSession(user.id);

  return NextResponse.json({
    id: user.id,
    email: user.email,
    phone: user.phone,
    name: user.name,
    publicKey: user.publicKey,
    token: session.token,
  });
}
