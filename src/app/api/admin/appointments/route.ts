import { NextRequest, NextResponse } from "next/server";
import { getDb, type AppointmentStatus } from "@/lib/db";
import { verifyToken, COOKIE_NAME } from "@/lib/auth";

async function isAuthed(req: NextRequest): Promise<boolean> {
  const token = req.cookies.get(COOKIE_NAME)?.value;
  return !!token && (await verifyToken(token)) !== null;
}

/** GET /api/admin/appointments?status=new&month=2025-02 */
export async function GET(req: NextRequest) {
  if (!(await isAuthed(req))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const sql = getDb();
  const status = req.nextUrl.searchParams.get("status");
  const month = req.nextUrl.searchParams.get("month"); // YYYY-MM

  let rows;
  if (status && month) {
    rows = await sql`
      SELECT * FROM appointments
      WHERE status = ${status}
        AND to_char(created_at, 'YYYY-MM') = ${month}
      ORDER BY created_at DESC
    `;
  } else if (status) {
    rows = await sql`
      SELECT * FROM appointments
      WHERE status = ${status}
      ORDER BY created_at DESC
    `;
  } else if (month) {
    rows = await sql`
      SELECT * FROM appointments
      WHERE to_char(created_at, 'YYYY-MM') = ${month}
      ORDER BY created_at DESC
    `;
  } else {
    rows = await sql`
      SELECT * FROM appointments
      ORDER BY created_at DESC
      LIMIT 200
    `;
  }

  return NextResponse.json(rows);
}

/** PATCH /api/admin/appointments  { id, status, note? } */
export async function PATCH(req: NextRequest) {
  if (!(await isAuthed(req))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { id, status, note } = body as {
    id: string;
    status?: AppointmentStatus;
    note?: string;
  };

  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }

  const sql = getDb();

  if (status && note !== undefined) {
    await sql`
      UPDATE appointments SET status = ${status}, note = ${note} WHERE id = ${id}
    `;
  } else if (status) {
    await sql`
      UPDATE appointments SET status = ${status} WHERE id = ${id}
    `;
  } else if (note !== undefined) {
    await sql`
      UPDATE appointments SET note = ${note} WHERE id = ${id}
    `;
  }

  return NextResponse.json({ success: true });
}
