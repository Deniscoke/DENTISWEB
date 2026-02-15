import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, phone, email, message } = body;

    // Validation
    if (!name || typeof name !== "string" || name.trim().length < 2) {
      return NextResponse.json({ error: "Jméno je povinné." }, { status: 400 });
    }
    if (!phone || typeof phone !== "string" || phone.trim().length < 6) {
      return NextResponse.json({ error: "Telefon je povinný." }, { status: 400 });
    }

    const sanitizedMessage =
      typeof message === "string" ? message.slice(0, 2000) : null;
    const sanitizedEmail =
      typeof email === "string" && email.includes("@") ? email.slice(0, 200) : null;

    // Insert into Vercel Postgres
    const sql = getDb();
    await sql`
      INSERT INTO appointments (patient_name, phone, email, message, source)
      VALUES (${name.trim()}, ${phone.trim()}, ${sanitizedEmail}, ${sanitizedMessage}, 'web')
    `;

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Contact form error:", err);
    return NextResponse.json(
      { error: "Interní chyba serveru." },
      { status: 500 }
    );
  }
}
