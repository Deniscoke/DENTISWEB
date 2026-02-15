import { neon } from "@neondatabase/serverless";

/**
 * Returns a SQL query function connected to the Neon/Vercel Postgres database.
 * Requires DATABASE_URL environment variable (auto-set by Vercel Postgres integration).
 */
export function getDb() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not set");
  }
  return neon(url);
}

/* ── Types ── */

export type AppointmentStatus = "new" | "confirmed" | "done" | "canceled";

export interface Appointment {
  id: string;
  created_at: string;
  status: AppointmentStatus;
  patient_name: string;
  phone: string;
  email: string | null;
  preferred_date: string | null;
  message: string | null;
  note: string | null;
  source: string;
}
