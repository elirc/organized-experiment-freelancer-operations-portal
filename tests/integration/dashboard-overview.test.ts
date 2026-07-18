import { dashboardService } from "@/modules/dashboard/service";

describe("dashboardService.getOverview", () => {
  it("returns seeded operational counts from the learning-mode store", async () => {
    const overview = await dashboardService.getOverview();

    expect(overview.counts.leads).toBe(1);
    expect(overview.counts.activeClients).toBe(1);
    expect(overview.counts.activeProjects).toBe(1);
    expect(overview.proposalConversion.sent).toBe(1);
    expect(overview.revenueSnapshot.paidInCents).toBe(240000);
    expect(overview.revenueSnapshot.outstandingInCents).toBe(420000);
    expect(overview.timeSummary.billableMinutes).toBe(300);
    expect(overview.timeSummary.nonBillableMinutes).toBe(90);
  });
});
