import { ClientStatus, InvoiceStatus, ProjectStatus, ProposalStatus } from "@prisma/client";

import { getDemoState } from "@/lib/demo/state";

export const dashboardService = {
  async getOverview() {
    const state = getDemoState();
    const leads = state.clients.filter((client) => client.status === ClientStatus.LEAD).length;
    const activeClients = state.clients.filter((client) => client.status === ClientStatus.ACTIVE).length;
    const activeProjects = state.projects.filter((project) => project.status === ProjectStatus.ACTIVE).length;
    const overdueInvoices = state.invoices.filter((invoice) => invoice.status === InvoiceStatus.OVERDUE).length;
    const paidInCents = state.invoices
      .filter((invoice) => invoice.status === InvoiceStatus.PAID)
      .reduce((sum, invoice) => sum + invoice.totalInCents, 0);
    const outstandingInCents = state.invoices
      .filter(
        (invoice) =>
          invoice.status === InvoiceStatus.ISSUED || invoice.status === InvoiceStatus.OVERDUE,
      )
      .reduce((sum, invoice) => sum + invoice.balanceInCents, 0);
    const billableMinutes = state.timeEntries
      .filter((entry) => entry.billable)
      .reduce((sum, entry) => sum + entry.minutes, 0);
    const nonBillableMinutes = state.timeEntries
      .filter((entry) => !entry.billable)
      .reduce((sum, entry) => sum + entry.minutes, 0);
    const sent = state.proposals.filter((proposal) => proposal.status === ProposalStatus.SENT).length;
    const accepted = state.proposals.filter((proposal) => proposal.status === ProposalStatus.ACCEPTED).length;

    return {
      counts: {
        activeClients,
        activeProjects,
        leads,
        overdueInvoices,
      },
      proposalConversion: {
        accepted,
        sent,
      },
      revenueSnapshot: {
        outstandingInCents,
        paidInCents,
      },
      timeSummary: {
        billableMinutes,
        nonBillableMinutes,
      },
    };
  },
};
