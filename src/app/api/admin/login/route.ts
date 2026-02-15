import { NextRequest, NextResponse } from "next/server";
import { setSessionCookie } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const { password } = await req.json();

    const expected = process.env.ADMIN_PASSWORD;
    if (!expected) {
      return NextResponse.json({ error: "Server config error" }, { status: 500 });
    }

    if (password !== expected) {
      return NextResponse.json({ error: "Nesprávné heslo." }, { status: 401 });
    }

    const res = NextResponse.json({ success: true });
    res.headers.set("Set-Cookie", await setSessionCookie());
    return res;
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
}
