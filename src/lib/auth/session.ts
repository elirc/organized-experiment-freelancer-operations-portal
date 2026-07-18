import { Role } from "@prisma/client";
import { cookies } from "next/headers";

import { UnauthorizedError } from "@/lib/api/errors";
import { getDemoState } from "@/lib/demo/state";

const SESSION_COOKIE_NAME = "portal_session";

export type AppSession = {
  sessionId: string;
  user: {
    email: string;
    id: string;
    name: string;
    role: Role;
  };
};

type DemoSessionPayload = {
  userId: string;
};

function encodeSession(payload: DemoSessionPayload) {
  return Buffer.from(JSON.stringify(payload)).toString("base64url");
}

function decodeSession(value: string): DemoSessionPayload | null {
  try {
    return JSON.parse(Buffer.from(value, "base64url").toString("utf8")) as DemoSessionPayload;
  } catch {
    return null;
  }
}

export async function createSession(userId: string) {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, encodeSession({ userId }), {
    httpOnly: true,
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });

  const user = getDemoState().users.find((entry) => entry.id === userId);

  if (!user) {
    throw new UnauthorizedError();
  }

  return {
    sessionId: user.id,
    user: {
      email: user.email,
      id: user.id,
      name: user.name,
      role: user.role,
    },
  };
}

export async function clearSession() {
  const cookieStore = await cookies();

  cookieStore.set(SESSION_COOKIE_NAME, "", {
    expires: new Date(0),
    httpOnly: true,
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
}

export async function getCurrentSession(): Promise<AppSession | null> {
  const cookieStore = await cookies();
  const rawSession = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (!rawSession) {
    return null;
  }

  const payload = decodeSession(rawSession);

  if (!payload) {
    return null;
  }

  const user = getDemoState().users.find((entry) => entry.id === payload.userId);

  if (!user) {
    return null;
  }

  return {
    sessionId: user.id,
    user: {
      email: user.email,
      id: user.id,
      name: user.name,
      role: user.role,
    },
  };
}

export async function requireSession() {
  const session = await getCurrentSession();

  if (!session) {
    throw new UnauthorizedError();
  }

  return session;
}
