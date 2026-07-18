import { Role } from "@prisma/client";

import { ForbiddenError } from "@/lib/api/errors";

export type Permission =
  | "dashboard.read"
  | "clients.read"
  | "clients.write"
  | "proposals.read"
  | "proposals.write"
  | "projects.read"
  | "projects.write"
  | "time.read"
  | "time.write"
  | "invoices.read"
  | "invoices.write"
  | "deliverables.read"
  | "deliverables.write"
  | "communications.read"
  | "communications.write"
  | "files.write"
  | "jobs.read";

const rolePermissions: Record<Role, Permission[]> = {
  ADMIN: [
    "dashboard.read",
    "clients.read",
    "clients.write",
    "proposals.read",
    "proposals.write",
    "projects.read",
    "projects.write",
    "time.read",
    "time.write",
    "invoices.read",
    "invoices.write",
    "deliverables.read",
    "deliverables.write",
    "communications.read",
    "communications.write",
    "files.write",
    "jobs.read",
  ],
  CLIENT: [
    "dashboard.read",
    "clients.read",
    "proposals.read",
    "projects.read",
    "invoices.read",
    "deliverables.read",
    "communications.read",
  ],
  TEAM_MEMBER: [
    "dashboard.read",
    "clients.read",
    "clients.write",
    "proposals.read",
    "proposals.write",
    "projects.read",
    "projects.write",
    "time.read",
    "time.write",
    "invoices.read",
    "deliverables.read",
    "deliverables.write",
    "communications.read",
    "communications.write",
    "files.write",
  ],
};

export function hasPermission(role: Role, permission: Permission) {
  return rolePermissions[role].includes(permission);
}

export function assertPermission(role: Role, permission: Permission) {
  if (!hasPermission(role, permission)) {
    throw new ForbiddenError();
  }
}
