import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { email } = await request.json();
    const baseUrl = process.env.STRAPI_API_URL || "http://localhost:1337";

    // 1. Request Strapi to send the password reset email
    const strapiRes = await fetch(`${baseUrl}/api/auth/forgot-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });

    if (!strapiRes.ok) {
      return NextResponse.json(
        { error: "Failed to send password reset email" },
        { status: 400 },
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
