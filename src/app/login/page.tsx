"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { apiClient } from "@/features/shared/api-client";

type LoginResponse = {
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
};

const demoAccounts = [
  { email: "admin@opsportal.dev", password: "Password123!", label: "Admin / Owner" },
  { email: "ops@opsportal.dev", password: "Password123!", label: "Team Member" },
  { email: "client@northstar.dev", password: "Password123!", label: "Client" },
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState(demoAccounts[0].email);
  const [password, setPassword] = useState(demoAccounts[0].password);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loginMutation = useMutation({
    mutationFn: (payload: { email: string; password: string }) =>
      apiClient.post<LoginResponse>("/api/auth/login", payload),
    onSuccess: () => {
      router.push("/");
      router.refresh();
    },
    onError: (error) => {
      setErrorMessage(error instanceof Error ? error.message : "Login failed.");
    },
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    loginMutation.mutate({ email, password });
  }

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(38,166,154,0.18),_transparent_38%),linear-gradient(180deg,_#07141a,_#0d1c24_45%,_#f3efe5_45%,_#f8f4eb_100%)] px-6 py-12">
      <div className="mx-auto grid min-h-[calc(100vh-6rem)] max-w-6xl gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <section className="flex flex-col justify-between rounded-[2rem] border border-white/10 bg-slate-950/65 p-8 text-slate-100 shadow-2xl backdrop-blur lg:p-12">
          <div className="space-y-6">
            <span className="inline-flex rounded-full border border-teal-300/30 bg-teal-300/10 px-3 py-1 text-sm font-medium text-teal-100">
              Freelancer Operations Portal
            </span>
            <div className="space-y-4">
              <h1 className="max-w-2xl font-sans text-4xl font-semibold tracking-tight text-white lg:text-6xl">
                A production-style operations system for backend-heavy product engineering practice.
              </h1>
              <p className="max-w-2xl text-base leading-7 text-slate-300 lg:text-lg">
                Manage clients, proposals, projects, time, invoices, deliverables, communications,
                and operational reporting with explicit auth, reviewable business logic, and
                service-layer boundaries.
              </p>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <Card className="border-white/10 bg-white/5 p-4">
              <p className="text-sm text-slate-400">Workflow-first</p>
              <p className="mt-2 text-lg font-semibold text-white">Status histories and auditability</p>
            </Card>
            <Card className="border-white/10 bg-white/5 p-4">
              <p className="text-sm text-slate-400">Backend-focused</p>
              <p className="mt-2 text-lg font-semibold text-white">Route, policy, service, repository</p>
            </Card>
            <Card className="border-white/10 bg-white/5 p-4">
              <p className="text-sm text-slate-400">AI-supervised</p>
              <p className="mt-2 text-lg font-semibold text-white">Docs and review guidance included</p>
            </Card>
          </div>
        </section>

        <section className="flex items-center">
          <Card className="w-full rounded-[2rem] border border-slate-200 bg-white/90 p-6 shadow-xl backdrop-blur lg:p-8">
            <div className="space-y-2">
              <h2 className="text-2xl font-semibold text-slate-950">Sign in</h2>
              <p className="text-sm leading-6 text-slate-600">
                Use the seeded demo accounts after running Prisma migrations and the seed script.
              </p>
            </div>

            <div className="mt-6 space-y-3">
              {demoAccounts.map((account) => (
                <button
                  key={account.label}
                  className="flex w-full items-center justify-between rounded-2xl border border-slate-200 px-4 py-3 text-left transition hover:border-teal-400 hover:bg-teal-50"
                  onClick={() => {
                    setEmail(account.email);
                    setPassword(account.password);
                  }}
                  type="button"
                >
                  <span className="font-medium text-slate-900">{account.label}</span>
                  <span className="text-sm text-slate-500">{account.email}</span>
                </button>
              ))}
            </div>

            <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
              <label className="block space-y-2">
                <span className="text-sm font-medium text-slate-700">Email</span>
                <input
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-200"
                  name="email"
                  onChange={(event) => setEmail(event.target.value)}
                  value={email}
                />
              </label>
              <label className="block space-y-2">
                <span className="text-sm font-medium text-slate-700">Password</span>
                <input
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-200"
                  name="password"
                  onChange={(event) => setPassword(event.target.value)}
                  type="password"
                  value={password}
                />
              </label>

              {errorMessage ? (
                <p className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                  {errorMessage}
                </p>
              ) : null}

              <Button className="w-full" isLoading={loginMutation.isPending} type="submit">
                Access Portal
              </Button>
            </form>
          </Card>
        </section>
      </div>
    </main>
  );
}
