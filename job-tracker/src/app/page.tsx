import Link from "next/link";
import { redirect } from "next/navigation";
import { getUserId } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function Home() {
  if (await getUserId()) redirect("/dashboard");
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center px-6 text-center">
      <span className="mb-4 rounded-full bg-indigo-100 px-3 py-1 text-xs font-medium text-indigo-700">
        Built for job hunters
      </span>
      <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Stop losing track of your job applications</h1>
      <p className="mt-4 max-w-xl text-slate-600">
        Log every application, move it through your pipeline, get follow-up reminders, and see your response rate,
        interview rate and best-performing job sources at a glance.
      </p>
      <div className="mt-8 flex gap-3">
        <Link href="/register" className="btn-primary">Get started free</Link>
        <Link href="/login" className="btn-secondary">Log in</Link>
      </div>
    </main>
  );
}
