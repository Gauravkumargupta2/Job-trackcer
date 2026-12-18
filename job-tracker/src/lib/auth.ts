import { cookies } from "next/headers";
import { COOKIE, createToken, verifyToken } from "./token";

export async function getUserId(): Promise<number | null> {
  const token = cookies().get(COOKIE)?.value;
  if (!token) return null;
  return verifyToken(token);
}

export async function startSession(userId: number) {
  const token = await createToken(userId);
  cookies().set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export function endSession() {
  cookies().delete(COOKIE);
}
