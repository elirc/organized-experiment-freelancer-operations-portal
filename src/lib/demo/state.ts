import {
  ClientStatus,
  CommunicationType,
  DeliverableStatus,
  DeliverableType,
  InvoiceStatus,
  Priority,
  ProjectStatus,
  ProposalStatus,
  Role,
  TimeEntryStatus,
} from "@prisma/client";

type HistoryEntry<TStatus extends string> = {
  at: string;
  byUserId: string;
  from?: TStatus;
  note?: string;
  to: TStatus;
};

export type DemoUser = {
  clientIds: string[];
  email: string;
  id: string;
  name: string;
  password: string;
  role: Role;
};

export type DemoClient = {
  id: string;
  industry: string;
  name: string;
  ownerId: string;
  primaryContact: string;
  relationshipSummary: string;
  status: ClientStatus;
  tags: string[];
  updatedAt: string;
  website?: string;
  notes: string[];
  history: HistoryEntry<ClientStatus>[];
};

export type DemoProposal = {
  clientId: string;
  id: string;
  internalNotes: string;
  revisionNumber: number;
  scopeSummary: string;
  status: ProposalStatus;
  title: string;
  totalInCents: number;
  updatedAt: string;
  validUntil: string;
  history: HistoryEntry<ProposalStatus>[];
};

export type DemoProject = {
  activeTaskCount: number;
  budgetInCents: number;
  clientId: string;
  id: string;
  name: string;
  ownerId: string;
  priority: Priority;
  progressSummary: string;
  startDate: string;
  status: ProjectStatus;
  targetEndDate: string;
  history: HistoryEntry<ProjectStatus>[];
};

export type DemoTimeEntry = {
  billable: boolean;
  description: string;
  id: string;
  invoiceId?: string;
  minutes: number;
  projectId: string;
  status: TimeEntryStatus;
  userId: string;
  workDate: string;
};

export type DemoInvoice = {
  balanceInCents: number;
  clientId: string;
  dueDate: string;
  id: string;
  invoiceNumber: string;
  issuedAt: string;
  lineItems: Array<{ description: string; totalInCents: number }>;
  notes: string;
  projectId?: string;
  status: InvoiceStatus;
  totalInCents: number;
  history: HistoryEntry<InvoiceStatus>[];
};

export type DemoDeliverable = {
  dueDate: string;
  id: string;
  ownerId: string;
  projectId: string;
  reviewNotes: string;
  status: DeliverableStatus;
  title: string;
  type: DeliverableType;
  history: HistoryEntry<DeliverableStatus>[];
};

export type DemoCommunication = {
  clientId: string;
  createdById: string;
  id: string;
  internalOnly: boolean;
  nextAction?: string;
  occurredAt: string;
  subject: string;
  summary: string;
  type: CommunicationType;
  projectId?: string;
  proposalId?: string;
  invoiceId?: string;
};

export type DemoJob = {
  id: string;
  scheduledFor: string;
  status: "pending" | "completed";
  summary: string;
};

export type DemoState = {
  clients: DemoClient[];
  communications: DemoCommunication[];
  deliverables: DemoDeliverable[];
  invoices: DemoInvoice[];
  jobs: DemoJob[];
  projects: DemoProject[];
  proposals: DemoProposal[];
  timeEntries: DemoTimeEntry[];
  users: DemoUser[];
};

function nowIso() {
  return new Date().toISOString();
}

function daysFromNow(days: number) {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
}

function daysAgo(days: number) {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
}

function createInitialState(): DemoState {
  const users: DemoUser[] = [
    {
      clientIds: [],
      email: "admin@opsportal.dev",
      id: "user_admin",
      name: "Avery Stone",
      password: "Password123!",
      role: Role.ADMIN,
    },
    {
      clientIds: [],
      email: "ops@opsportal.dev",
      id: "user_ops",
      name: "Jordan Lee",
      password: "Password123!",
      role: Role.TEAM_MEMBER,
    },
    {
      clientIds: ["client_northstar"],
      email: "client@northstar.dev",
      id: "user_client",
      name: "Morgan Vale",
      password: "Password123!",
      role: Role.CLIENT,
    },
  ];

  return {
    clients: [
      {
        history: [{ at: daysAgo(30), byUserId: "user_admin", to: ClientStatus.ACTIVE }],
        id: "client_northstar",
        industry: "SaaS",
        name: "Northstar Labs",
        notes: ["Prefers weekly written updates and milestone-based invoicing."],
        ownerId: "user_admin",
        primaryContact: "Morgan Vale",
        relationshipSummary: "Active build client with product engineering and finance workflows in flight.",
        status: ClientStatus.ACTIVE,
        tags: ["priority", "retainer", "product"],
        updatedAt: nowIso(),
        website: "northstar.dev",
      },
      {
        history: [{ at: daysAgo(10), byUserId: "user_ops", to: ClientStatus.LEAD }],
        id: "client_harbor",
        industry: "E-commerce",
        name: "Harbor & Pine",
        notes: ["Lead wants a clearer phased rollout before committing."],
        ownerId: "user_ops",
        primaryContact: "Sam Ortega",
        relationshipSummary: "Warm lead for automation and reporting cleanup.",
        status: ClientStatus.LEAD,
        tags: ["lead", "automation"],
        updatedAt: nowIso(),
      },
      {
        history: [{ at: daysAgo(45), byUserId: "user_admin", to: ClientStatus.INACTIVE }],
        id: "client_lighthouse",
        industry: "Agency",
        name: "Lighthouse Creative",
        notes: ["Past client, paused while budget resets."],
        ownerId: "user_admin",
        primaryContact: "Elena Brooks",
        relationshipSummary: "Inactive retainer with future restart potential.",
        status: ClientStatus.INACTIVE,
        tags: ["inactive", "design"],
        updatedAt: nowIso(),
      },
    ],
    communications: [
      {
        clientId: "client_northstar",
        createdById: "user_admin",
        id: "comm_1",
        internalOnly: false,
        occurredAt: daysAgo(2),
        projectId: "project_ops_portal",
        subject: "Weekly delivery update",
        summary: "Shared milestone progress, invoice timing, and pending review items.",
        type: CommunicationType.EMAIL,
      },
      {
        clientId: "client_harbor",
        createdById: "user_ops",
        id: "comm_2",
        internalOnly: true,
        nextAction: "Follow up after Tuesday budget review.",
        occurredAt: daysAgo(1),
        proposalId: "proposal_harbor",
        subject: "Proposal follow-up note",
        summary: "Lead asked for clearer assumptions and resourcing details.",
        type: CommunicationType.NOTE,
      },
    ],
    deliverables: [
      {
        dueDate: daysFromNow(8),
        history: [
          { at: daysAgo(7), byUserId: "user_ops", to: DeliverableStatus.PLANNED },
          {
            at: daysAgo(4),
            byUserId: "user_ops",
            from: DeliverableStatus.PLANNED,
            to: DeliverableStatus.IN_PROGRESS,
          },
          {
            at: daysAgo(1),
            byUserId: "user_admin",
            from: DeliverableStatus.IN_PROGRESS,
            note: "Moved to internal review.",
            to: DeliverableStatus.IN_REVIEW,
          },
        ],
        id: "deliverable_dashboard",
        ownerId: "user_ops",
        projectId: "project_ops_portal",
        reviewNotes: "Waiting on invoice alert styling feedback.",
        status: DeliverableStatus.IN_REVIEW,
        title: "Operations dashboard package",
        type: DeliverableType.CODE,
      },
    ],
    invoices: [
      {
        balanceInCents: 420000,
        clientId: "client_northstar",
        dueDate: daysFromNow(7),
        history: [
          { at: daysAgo(6), byUserId: "user_admin", to: InvoiceStatus.DRAFT },
          {
            at: daysAgo(5),
            byUserId: "user_admin",
            from: InvoiceStatus.DRAFT,
            note: "Issued to finance contact.",
            to: InvoiceStatus.ISSUED,
          },
        ],
        id: "invoice_42",
        invoiceNumber: "INV-2026-0042",
        issuedAt: daysAgo(5),
        lineItems: [
          { description: "Milestone 1 implementation", totalInCents: 360000 },
          { description: "Additional review cycle", totalInCents: 60000 },
        ],
        notes: "Pending confirmation from client finance.",
        projectId: "project_ops_portal",
        status: InvoiceStatus.ISSUED,
        totalInCents: 420000,
      },
      {
        balanceInCents: 0,
        clientId: "client_lighthouse",
        dueDate: daysAgo(21),
        history: [
          { at: daysAgo(35), byUserId: "user_admin", to: InvoiceStatus.DRAFT },
          {
            at: daysAgo(33),
            byUserId: "user_admin",
            from: InvoiceStatus.DRAFT,
            to: InvoiceStatus.PAID,
          },
        ],
        id: "invoice_41",
        invoiceNumber: "INV-2026-0041",
        issuedAt: daysAgo(34),
        lineItems: [{ description: "Creative systems handoff", totalInCents: 240000 }],
        notes: "Paid on time.",
        status: InvoiceStatus.PAID,
        totalInCents: 240000,
      },
    ],
    jobs: [
      {
        id: "job_1",
        scheduledFor: daysFromNow(1),
        status: "pending",
        summary: "Deliverable reminder for Operations dashboard package",
      },
      {
        id: "job_2",
        scheduledFor: daysAgo(1),
        status: "completed",
        summary: "Proposal sent notification for Harbor & Pine",
      },
    ],
    projects: [
      {
        activeTaskCount: 5,
        budgetInCents: 1800000,
        clientId: "client_northstar",
        history: [{ at: daysAgo(18), byUserId: "user_admin", to: ProjectStatus.ACTIVE }],
        id: "project_ops_portal",
        name: "Operations Portal Rollout",
        ownerId: "user_admin",
        priority: Priority.HIGH,
        progressSummary: "Admin operations foundation is on track; invoice reconciliation still needs review.",
        startDate: daysAgo(18),
        status: ProjectStatus.ACTIVE,
        targetEndDate: daysFromNow(45),
      },
      {
        activeTaskCount: 0,
        budgetInCents: 850000,
        clientId: "client_harbor",
        history: [{ at: daysAgo(4), byUserId: "user_ops", to: ProjectStatus.PLANNED }],
        id: "project_harbor_discovery",
        name: "Harbor Discovery Track",
        ownerId: "user_ops",
        priority: Priority.MEDIUM,
        progressSummary: "Project shell prepared pending proposal acceptance.",
        startDate: daysFromNow(14),
        status: ProjectStatus.PLANNED,
        targetEndDate: daysFromNow(60),
      },
    ],
    proposals: [
      {
        clientId: "client_harbor",
        history: [
          { at: daysAgo(6), byUserId: "user_admin", to: ProposalStatus.DRAFT },
          {
            at: daysAgo(2),
            byUserId: "user_admin",
            from: ProposalStatus.DRAFT,
            note: "Sent after pricing review.",
            to: ProposalStatus.SENT,
          },
        ],
        id: "proposal_harbor",
        internalNotes: "Lead expects a cleaner phase breakdown and delivery timeline.",
        revisionNumber: 2,
        scopeSummary: "CRM cleanup, reporting dashboard, and invoice automation.",
        status: ProposalStatus.SENT,
        title: "Operations Automation Proposal",
        totalInCents: 850000,
        updatedAt: nowIso(),
        validUntil: daysFromNow(14),
      },
    ],
    timeEntries: [
      {
        billable: true,
        description: "Implemented dashboard reporting summaries.",
        id: "time_1",
        invoiceId: "invoice_42",
        minutes: 180,
        projectId: "project_ops_portal",
        status: TimeEntryStatus.INVOICED,
        userId: "user_ops",
        workDate: daysAgo(3),
      },
      {
        billable: true,
        description: "Reviewed proposal revision and project plan.",
        id: "time_2",
        minutes: 120,
        projectId: "project_ops_portal",
        status: TimeEntryStatus.APPROVED,
        userId: "user_admin",
        workDate: daysAgo(2),
      },
      {
        billable: false,
        description: "Internal planning and backlog refinement.",
        id: "time_3",
        minutes: 90,
        projectId: "project_ops_portal",
        status: TimeEntryStatus.SUBMITTED,
        userId: "user_ops",
        workDate: daysAgo(1),
      },
    ],
    users,
  };
}

declare global {
  var __demoPortalState__: DemoState | undefined;
}

export function getDemoState() {
  if (!global.__demoPortalState__) {
    global.__demoPortalState__ = createInitialState();
  }

  return global.__demoPortalState__;
}

export function createDemoId(prefix: string) {
  return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
}

export function getUserName(state: DemoState, userId: string) {
  return state.users.find((user) => user.id === userId)?.name ?? "Unknown";
}

export function getClientName(state: DemoState, clientId: string) {
  return state.clients.find((client) => client.id === clientId)?.name ?? "Unknown client";
}

export function getProjectName(state: DemoState, projectId: string) {
  return state.projects.find((project) => project.id === projectId)?.name ?? "Unknown project";
}
