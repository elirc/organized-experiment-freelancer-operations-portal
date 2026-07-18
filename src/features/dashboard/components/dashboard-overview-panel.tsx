"use client";

import { useQuery } from "@tanstack/react-query";
import { BarChart3, CircleDollarSign, Clock3, FileWarning } from "lucide-react";

import { Card } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import { apiClient } from "@/features/shared/api-client";
import { formatCurrency } from "@/lib/utils/format";

type DashboardOverview = {
  counts: {
    leads: number;
    activeClients: number;
    activeProjects: number;
    overdueInvoices: number;
  };
  proposalConversion: {
    accepted: number;
    sent: number;
  };
  revenueSnapshot: {
    outstandingInCents: number;
    paidInCents: number;
  };
  timeSummary: {
    billableMinutes: number;
    nonBillableMinutes: number;
  };
};

export function DashboardOverviewPanel() {
  const overviewQuery = useQuery({
    queryFn: () => apiClient.get<DashboardOverview>("/api/dashboard/overview"),
    queryKey: ["dashboard-overview"],
  });

  const data = overviewQuery.data;

  return (
    <section className="space-y-6">
      <div className="grid gap-4 xl:grid-cols-4">
        <StatCard
          detail="Pipeline health depends on separating leads from active paying accounts."
          icon={<BarChart3 className="size-5" />}
          label="Leads vs Active Clients"
          value={data ? `${data.counts.leads} / ${data.counts.activeClients}` : "..."}
        />
        <StatCard
          detail="Senior engineers watch overdue exposure because it affects operations and cash flow."
          icon={<FileWarning className="size-5" />}
          label="Overdue Invoices"
          value={data ? String(data.counts.overdueInvoices) : "..."}
        />
        <StatCard
          detail="Billable vs non-billable time is core for utilization and invoice readiness."
          icon={<Clock3 className="size-5" />}
          label="Billable Time"
          value={data ? `${Math.round(data.timeSummary.billableMinutes / 60)}h` : "..."}
        />
        <StatCard
          detail="Operations views should surface money state quickly without making finance logic opaque."
          icon={<CircleDollarSign className="size-5" />}
          label="Revenue Snapshot"
          tone="dark"
          value={data ? formatCurrency(data.revenueSnapshot.paidInCents) : "..."}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <Card className="p-6">
          <h2 className="text-xl font-semibold text-slate-950">Operational coaching notes</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="rounded-[1.5rem] border border-slate-200 bg-slate-50 p-4">
              <h3 className="font-semibold text-slate-900">How requests should flow</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Component or hook calls the REST endpoint. The route authenticates, validates with
                Zod, enforces permissions, then delegates to a service. The service owns workflow
                logic and uses repositories for Prisma access.
              </p>
            </div>
            <div className="rounded-[1.5rem] border border-slate-200 bg-slate-50 p-4">
              <h3 className="font-semibold text-slate-900">What juniors often miss</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                CRUD is not the hard part. Stronger engineers worry about transition rules, partial
                failure, reporting queries, permissions, and long-term readability.
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-xl font-semibold text-slate-950">Snapshot</h2>
          <dl className="mt-4 space-y-4 text-sm">
            <div className="flex items-center justify-between rounded-2xl border border-slate-200 px-4 py-3">
              <dt className="text-slate-500">Proposal conversion</dt>
              <dd className="font-semibold text-slate-900">
                {data ? `${data.proposalConversion.accepted} / ${data.proposalConversion.sent}` : "..."}
              </dd>
            </div>
            <div className="flex items-center justify-between rounded-2xl border border-slate-200 px-4 py-3">
              <dt className="text-slate-500">Active projects</dt>
              <dd className="font-semibold text-slate-900">
                {data ? data.counts.activeProjects : "..."}
              </dd>
            </div>
            <div className="flex items-center justify-between rounded-2xl border border-slate-200 px-4 py-3">
              <dt className="text-slate-500">Outstanding balance</dt>
              <dd className="font-semibold text-slate-900">
                {data ? formatCurrency(data.revenueSnapshot.outstandingInCents) : "..."}
              </dd>
            </div>
            <div className="flex items-center justify-between rounded-2xl border border-slate-200 px-4 py-3">
              <dt className="text-slate-500">Non-billable time</dt>
              <dd className="font-semibold text-slate-900">
                {data ? `${Math.round(data.timeSummary.nonBillableMinutes / 60)}h` : "..."}
              </dd>
            </div>
          </dl>
        </Card>
      </div>
    </section>
  );
}
