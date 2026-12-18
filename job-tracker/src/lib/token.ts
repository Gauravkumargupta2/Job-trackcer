// Edge-safe JWT helpers (used by both middleware and route handlers)
import { SignJWT, jwtVerify } from "jose";

export const COOKIE = "jt_token";

function secret() {
  const s = process.env.JWT_SECRET;
  if (!s) {
    if (process.env.NODE_ENV === "production") throw new Error("JWT_SECRET is not set");
    return new TextEncoder().encode("dev-only-secret");
  }
  return new TextEncoder().encode(s);
}

export async function createToken(userId: number): Promise<string> {
  return new SignJWT({ uid: userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret());
}

export async function verifyToken(token: string): Promise<number | null> {
  try {
    const { payload } = await jwtVerify(token, secret());
    const uid = Number(payload.uid);
    return Number.isInteger(uid) ? uid : null;
  } catch {
    return null;
  }
}
