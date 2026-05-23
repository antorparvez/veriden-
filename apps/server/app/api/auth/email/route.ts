import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/session";

// POST /api/auth/email
// Login or register with email + password (password pre-hashed client-side)
export async function POST(req: Request) {
  const { email, hashedPassword, salt, name } = await req.json();

  if (!email || !hashedPassword) {
    return NextResponse.json({ error: "Email and password required" }, { status: 400 });
  }

  // Find existing user
  let user = await prisma.user.findUnique({ where: { email } });

  if (!user) {
    // Register new user
    user = await prisma.user.create({
      data: {
        email,
        name: name || email.split("@")[0],
        passwordHash: hashedPassword,
        passwordSalt: salt,
      },
    });
  } else {
    // Login — verify password
    // Note: password was hashed client-side with the stored salt
    // We re-hash with the stored salt on the client before sending
    if (user.passwordHash !== hashedPassword) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }
  }

  const session = await createSession(user.id);

  return NextResponse.json({
    id: user.id,
    email: user.email,
    name: user.name,
    token: session.token,
  });
}
