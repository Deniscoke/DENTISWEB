"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import AdminNav from "@/components/AdminNav";
import type { Appointment, AppointmentStatus } from "@/lib/db";

const STATUS_LABELS: Record<AppointmentStatus, string> = {
  new: "Nová",
  confirmed: "Potvrzená",
  done: "Dokončená",
  canceled: "Zrušená",
};

const STATUS_COLORS: Record<AppointmentStatus, string> = {
  new: "bg-blue-100 text-blue-700",
  confirmed: "bg-emerald-100 text-emerald-700",
  done: "bg-gray-100 text-gray-600",
  canceled: "bg-red-100 text-red-700",
};

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [filter, setFilter] = useState<AppointmentStatus | "all">("all");
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setLoading(true);
    const params = filter !== "all" ? `?status=${filter}` : "";
    const res = await fetch(`/api/admin/appointments${params}`);
    if (res.ok) {
      setAppointments(await res.json());
    }
    setLoading(false);
  }, [filter]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  async function updateStatus(id: string, status: AppointmentStatus) {
    await fetch("/api/admin/appointments", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    fetchData();
  }

  return (
    <>
      <AdminNav />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Objednávky</h1>
          <div className="flex gap-1">
            {(["all", "new", "confirmed", "done", "canceled"] as const).map(
              (s) => (
                <button
                  key={s}
                  onClick={() => setFilter(s)}
                  className={`px-3 py-1.5 text-sm rounded-lg font-medium transition-colors ${
                    filter === s
                      ? "bg-sky-500 text-white"
                      : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  {s === "all" ? "Vše" : STATUS_LABELS[s]}
                </button>
              )
            )}
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12 text-gray-400">Načítám...</div>
        ) : appointments.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            Žádné objednávky.
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-left text-gray-500 text-xs uppercase tracking-wider">
                  <th className="px-4 py-3">Datum</th>
                  <th className="px-4 py-3">Pacient</th>
                  <th className="px-4 py-3">Telefon</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Akce</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {appointments.map((a) => (
                  <tr key={a.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 text-gray-500 whitespace-nowrap">
                      {new Date(a.created_at).toLocaleDateString("cs-CZ", {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/admin/objednavky/${a.id}`}
                        className="font-medium text-gray-900 hover:text-sky-600"
                      >
                        {a.patient_name}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{a.phone}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block px-2.5 py-0.5 text-xs font-medium rounded-full ${
                          STATUS_COLORS[a.status as AppointmentStatus]
                        }`}
                      >
                        {STATUS_LABELS[a.status as AppointmentStatus]}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        {a.status === "new" && (
                          <button
                            onClick={() => updateStatus(a.id, "confirmed")}
                            className="px-2.5 py-1 text-xs bg-emerald-50 text-emerald-700 rounded-lg hover:bg-emerald-100 transition-colors"
                          >
                            Potvrdit
                          </button>
                        )}
                        {(a.status === "new" || a.status === "confirmed") && (
                          <button
                            onClick={() => updateStatus(a.id, "done")}
                            className="px-2.5 py-1 text-xs bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors"
                          >
                            Hotovo
                          </button>
                        )}
                        {a.status !== "canceled" && a.status !== "done" && (
                          <button
                            onClick={() => updateStatus(a.id, "canceled")}
                            className="px-2.5 py-1 text-xs bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
                          >
                            Zrušit
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
