import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    // Přijímáme code a obě hesla
    const { code, password, passwordConfirmation } = await request.json();

    const baseUrl = process.env.STRAPI_API_URL || "http://localhost:1337";

    const strapiRes = await fetch(`${baseUrl}/api/auth/reset-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code,
        password,
        passwordConfirmation,
      }),
    });

    const data = await strapiRes.json();

    if (!strapiRes.ok) {
      console.error("Strapi Error:", data);
      return NextResponse.json(
        { error: "Failed to reset password" },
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
