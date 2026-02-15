"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import AdminNav from "@/components/AdminNav";
import type { Appointment, AppointmentStatus } from "@/lib/db";

const STATUS_LABELS: Record<AppointmentStatus, string> = {
  new: "Nová",
  confirmed: "Potvrzená",
  done: "Dokončená",
  canceled: "Zrušená",
};

export default function AppointmentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [apt, setApt] = useState<Appointment | null>(null);
  const [note, setNote] = useState("");
  const [status, setStatus] = useState<AppointmentStatus>("new");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/admin/appointments")
      .then((r) => r.json())
      .then((rows: Appointment[]) => {
        const found = rows.find((r) => r.id === id);
        if (found) {
          setApt(found);
          setNote(found.note || "");
          setStatus(found.status as AppointmentStatus);
        }
      });
  }, [id]);

  async function handleSave() {
    setSaving(true);
    await fetch("/api/admin/appointments", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status, note }),
    });
    setSaving(false);
    router.push("/admin/objednavky");
  }

  if (!apt) {
    return (
      <>
        <AdminNav />
        <div className="max-w-3xl mx-auto px-4 py-12 text-center text-gray-400">
          Načítám...
        </div>
      </>
    );
  }

  return (
    <>
      <AdminNav />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <button
          onClick={() => router.push("/admin/objednavky")}
          className="text-sm text-sky-600 hover:text-sky-700 mb-4 inline-block"
        >
          ← Zpět na objednávky
        </button>

        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h1 className="text-xl font-bold text-gray-900 mb-6">
            {apt.patient_name}
          </h1>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-gray-500">Telefon</dt>
              <dd className="font-medium">
                <a href={`tel:${apt.phone}`} className="text-sky-600">
                  {apt.phone}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-gray-500">E-mail</dt>
              <dd className="font-medium">{apt.email || "—"}</dd>
            </div>
            <div>
              <dt className="text-gray-500">Vytvořeno</dt>
              <dd className="font-medium">
                {new Date(apt.created_at).toLocaleString("cs-CZ")}
              </dd>
            </div>
            <div>
              <dt className="text-gray-500">Preferovaný termín</dt>
              <dd className="font-medium">{apt.preferred_date || "—"}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-gray-500">Zpráva</dt>
              <dd className="font-medium whitespace-pre-wrap">
                {apt.message || "—"}
              </dd>
            </div>
          </dl>

          <hr className="my-6 border-gray-100" />

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <select
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as AppointmentStatus)
                }
                className="w-full sm:w-auto px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500"
              >
                {(
                  Object.entries(STATUS_LABELS) as [AppointmentStatus, string][]
                ).map(([val, label]) => (
                  <option key={val} value={val}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Interní poznámka
              </label>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={3}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 resize-y"
                placeholder="Poznámka pro interní potřebu..."
              />
            </div>

            <button
              onClick={handleSave}
              disabled={saving}
              className="px-6 py-2.5 bg-sky-500 hover:bg-sky-600 disabled:bg-sky-300 text-white font-semibold rounded-xl transition-colors"
            >
              {saving ? "Ukládám..." : "Uložit změny"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
