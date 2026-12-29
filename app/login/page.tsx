import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/login-form";
import { isAdmin } from "@/lib/session";

export const metadata: Metadata = { title: "Masuk admin | Catatan Pinjaman" };

export default async function LoginPage() {
  if (await isAdmin()) redirect("/");
  return (
    <div className="glass mx-auto mt-4 max-w-md rounded-panel p-6 sm:mt-16">
      <h1>Masuk admin</h1>
      <p className="mt-2 mb-6 text-ink-2">
        Khusus pemilik catatan. Kalau cuma mau melihat daftarnya, tidak perlu masuk.
      </p>
      <LoginForm />
    </div>
  );
}
