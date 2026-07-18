import { Sidebar } from "@/components/layout/sidebar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { AppSession } from "@/lib/auth/session";

type AppShellProps = {
  children: React.ReactNode;
  session: AppSession;
};

export function AppShell({ children, session }: AppShellProps) {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(38,166,154,0.12),_transparent_26%),linear-gradient(180deg,_#f7f3ea,_#edf2ef)] p-4 lg:p-6">
      <div className="mx-auto grid min-h-[calc(100vh-2rem)] max-w-7xl gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
        <Sidebar
          user={{
            email: session.user.email,
            name: session.user.name,
            role: session.user.role,
          }}
        />

        <div className="space-y-4">
          <Card className="flex flex-col gap-3 rounded-[1.75rem] border-white/50 bg-white/75 p-5 backdrop-blur md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Freelancer operations control plane</p>
              <h1 className="mt-1 text-2xl font-semibold text-slate-950">
                Backend-first product workflows with explicit reviewable boundaries
              </h1>
            </div>

            <div className="flex flex-wrap gap-2">
              <Badge tone="accent">RBAC enforced server-side</Badge>
              <Badge tone="success">REST + React Query</Badge>
              <Badge tone="warning">Audit-aware workflows</Badge>
            </div>
          </Card>

          <main>{children}</main>
        </div>
      </div>
    </div>
  );
}
