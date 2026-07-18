import { Role } from "@prisma/client";

import { hasPermission } from "@/lib/auth/permissions";

describe("permissions", () => {
  it("allows admins to write invoices", () => {
    expect(hasPermission(Role.ADMIN, "invoices.write")).toBe(true);
  });

  it("prevents clients from writing invoices", () => {
    expect(hasPermission(Role.CLIENT, "invoices.write")).toBe(false);
  });

  it("allows team members to write deliverables but not invoices", () => {
    expect(hasPermission(Role.TEAM_MEMBER, "deliverables.write")).toBe(true);
    expect(hasPermission(Role.TEAM_MEMBER, "invoices.write")).toBe(false);
  });
});
