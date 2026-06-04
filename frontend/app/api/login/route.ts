import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();
    const baseUrl = process.env.STRAPI_API_URL || "http://localhost:1337";

    // 1. Authenticate with Strapi's core auth system
    const strapiRes = await fetch(`${baseUrl}/api/auth/local`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier: email, password }),
    });

    if (!strapiRes.ok) {
      return NextResponse.json(
        { error: "Authentication failed" },
        { status: 401 },
      );
    }

    const data = await strapiRes.json();
    const jwt = data.jwt;

    // 2. Bake the JWT securely into an HttpOnly cookie
    const cookieStore = await cookies();
    cookieStore.set("strapi_jwt", jwt, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 60 * 60 * 24 * 30, // 1 month
      path: "/",
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
