import { redirect } from "next/navigation";
import { isAuthenticated } from "@/lib/auth";
import LoginForm from "./LoginForm";

export default async function AdminLoginPage() {
  if (await isAuthenticated()) {
    redirect("/admin/objednavky");
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <span className="text-4xl">🦷</span>
          <h1 className="mt-4 text-2xl font-bold text-gray-900">
            DentCare Admin
          </h1>
          <p className="mt-1 text-gray-500 text-sm">
            Přihlašte se pro správu objednávek
          </p>
        </div>
        <LoginForm />
      </div>
    </div>
  );
}
