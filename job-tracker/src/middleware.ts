import { NextRequest, NextResponse } from "next/server";
import { COOKIE, verifyToken } from "@/lib/token";

export async function middleware(req: NextRequest) {
  const token = req.cookies.get(COOKIE)?.value;
  const uid = token ? await verifyToken(token) : null;
  if (!uid) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = { matcher: ["/dashboard/:path*", "/applications/:path*"] };
