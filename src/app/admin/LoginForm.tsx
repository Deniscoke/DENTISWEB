"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export default function LoginForm() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const password = new FormData(e.currentTarget).get("password") as string;

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      if (res.ok) {
        router.push("/admin/objednavky");
        return;
      }

      const data = await res.json();
      setError(data.error || "Chyba přihlášení.");
    } catch {
      setError("Chyba připojení.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
      <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
        Heslo
      </label>
      <input
        type="password"
        id="password"
        name="password"
        required
        autoFocus
        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
        placeholder="Zadejte heslo"
      />
      {error && (
        <p className="mt-2 text-sm text-red-600">{error}</p>
      )}
      <button
        type="submit"
        disabled={loading}
        className="mt-4 w-full px-4 py-3 bg-sky-500 hover:bg-sky-600 disabled:bg-sky-300 text-white font-semibold rounded-xl transition-colors"
      >
        {loading ? "Přihlašuji..." : "Přihlásit se"}
      </button>
    </form>
  );
}
