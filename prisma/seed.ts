import { hash } from "bcryptjs";
import { addDays, subDays } from "date-fns";

import {
  AttachmentCategory,
  ClientStatus,
  CommunicationType,
  DeliverableStatus,
  DeliverableType,
  InvoiceLineItemType,
  InvoiceStatus,
  MilestoneStatus,
  NotificationChannel,
  NotificationStatus,
  Priority,
  ProjectStatus,
  ProposalStatus,
  Role,
  TaskStatus,
  TimeEntryStatus,
} from "@prisma/client";

import { prisma } from "@/lib/db/prisma";

async function main() {
  const passwordHash = await hash("Password123!", 10);

  await prisma.notificationLog.deleteMany();
  await prisma.backgroundJob.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.fileAsset.deleteMany();
  await prisma.communication.deleteMany();
  await prisma.deliverableHistory.deleteMany();
  await prisma.deliverable.deleteMany();
  await prisma.invoiceStatusHistory.deleteMany();
  await prisma.invoiceLineItem.deleteMany();
  await prisma.invoice.deleteMany();
  await prisma.timeEntryHistory.deleteMany();
  await prisma.timeEntry.deleteMany();
  await prisma.task.deleteMany();
  await prisma.milestone.deleteMany();
  await prisma.projectStatusHistory.deleteMany();
  await prisma.projectMember.deleteMany();
  await prisma.project.deleteMany();
  await prisma.proposalStatusHistory.deleteMany();
  await prisma.proposalRevision.deleteMany();
  await prisma.proposal.deleteMany();
  await prisma.clientStatusHistory.deleteMany();
  await prisma.clientNote.deleteMany();
  await prisma.clientContact.deleteMany();
  await prisma.clientUserAccess.deleteMany();
  await prisma.client.deleteMany();
  await prisma.session.deleteMany();
  await prisma.user.deleteMany();

  const [admin, teamMember, clientUser] = await Promise.all([
    prisma.user.create({
      data: {
        email: "admin@opsportal.dev",
        name: "Avery Stone",
        passwordHash,
        role: Role.ADMIN,
      },
    }),
    prisma.user.create({
      data: {
        email: "ops@opsportal.dev",
        name: "Jordan Lee",
        passwordHash,
        role: Role.TEAM_MEMBER,
      },
    }),
    prisma.user.create({
      data: {
        email: "client@northstar.dev",
        name: "Morgan Vale",
        passwordHash,
        role: Role.CLIENT,
      },
    }),
  ]);

  const northstar = await prisma.client.create({
    data: {
      companyEmail: "hello@northstar.dev",
      industry: "SaaS",
      name: "Northstar Labs",
      phone: "+1-415-555-0199",
      primaryCurrency: "USD",
      relationshipOwnerId: admin.id,
      relationshipSummary: "Long-term product engineering client with active build and advisory work.",
      slug: "northstar-labs",
      status: ClientStatus.ACTIVE,
      tags: ["retainer", "product", "priority"],
      website: "https://northstar.dev",
      clientUsers: {
        create: {
          userId: clientUser.id,
        },
      },
      contacts: {
        create: [
          {
            email: "morgan@northstar.dev",
            isPrimary: true,
            name: "Morgan Vale",
            title: "Founder",
          },
          {
            email: "finance@northstar.dev",
            name: "Northstar Finance",
            title: "Finance",
          },
        ],
      },
      notes: {
        create: [
          {
            body: "Prefers weekly written summaries and milestone-based check-ins.",
            createdById: admin.id,
          },
        ],
      },
      statusHistory: {
        create: {
          changedById: admin.id,
          toStatus: ClientStatus.ACTIVE,
        },
      },
    },
  });

  const harbor = await prisma.client.create({
    data: {
      industry: "E-commerce",
      name: "Harbor & Pine",
      primaryCurrency: "USD",
      relationshipOwnerId: teamMember.id,
      relationshipSummary: "Lead for operations automation project.",
      slug: "harbor-and-pine",
      status: ClientStatus.LEAD,
      tags: ["lead", "automation"],
      contacts: {
        create: {
          email: "sam@harborpine.co",
          isPrimary: true,
          name: "Sam Ortega",
          title: "COO",
        },
      },
      statusHistory: {
        create: {
          changedById: teamMember.id,
          toStatus: ClientStatus.LEAD,
        },
      },
    },
  });

  const lighthouse = await prisma.client.create({
    data: {
      industry: "Agency",
      name: "Lighthouse Creative",
      primaryCurrency: "USD",
      relationshipOwnerId: admin.id,
      relationshipSummary: "Past client with paused monthly retainer.",
      slug: "lighthouse-creative",
      status: ClientStatus.INACTIVE,
      tags: ["inactive", "design"],
      statusHistory: {
        create: {
          changedById: admin.id,
          toStatus: ClientStatus.INACTIVE,
        },
      },
    },
  });

  const northstarProject = await prisma.project.create({
    data: {
      budgetInCents: 1800000,
      clientId: northstar.id,
      code: "NS-OPS-01",
      description: "Freelancer operations portal for internal admin and client coordination.",
      healthSummary: "On track with a small invoice reconciliation follow-up.",
      name: "Operations Portal Rollout",
      ownerId: admin.id,
      priority: Priority.HIGH,
      startDate: subDays(new Date(), 18),
      status: ProjectStatus.ACTIVE,
      targetEndDate: addDays(new Date(), 45),
      internalNotes: "Client wants PDF invoice exports before handoff.",
      members: {
        create: [
          { roleLabel: "Lead Engineer", userId: admin.id },
          { roleLabel: "Delivery Engineer", userId: teamMember.id },
        ],
      },
      statusHistory: {
        create: {
          changedById: admin.id,
          toStatus: ProjectStatus.ACTIVE,
        },
      },
      milestones: {
        create: [
          {
            dueDate: addDays(new Date(), 10),
            name: "Admin Operations Foundation",
            orderIndex: 1,
            status: MilestoneStatus.IN_PROGRESS,
          },
          {
            dueDate: addDays(new Date(), 25),
            name: "Client Collaboration Surface",
            orderIndex: 2,
            status: MilestoneStatus.PLANNED,
          },
        ],
      },
    },
    include: {
      milestones: true,
    },
  });

  const northstarTask = await prisma.task.createMany({
    data: [
      {
        assigneeId: teamMember.id,
        description: "Finish CRM filters, search, and tag handling.",
        dueDate: addDays(new Date(), 5),
        milestoneId: northstarProject.milestones[0].id,
        priority: Priority.HIGH,
        projectId: northstarProject.id,
        status: TaskStatus.IN_PROGRESS,
        title: "Client module workflow pass",
      },
      {
        assigneeId: admin.id,
        description: "Lock invoice status transitions and overdue reminder job hooks.",
        dueDate: addDays(new Date(), 7),
        milestoneId: northstarProject.milestones[0].id,
        priority: Priority.URGENT,
        projectId: northstarProject.id,
        status: TaskStatus.TODO,
        title: "Invoice workflow hardening",
      },
    ],
  });

  void northstarTask;

  const proposal = await prisma.proposal.create({
    data: {
      assumptions: "Client will provide branding assets and invoice billing contact.",
      clientId: harbor.id,
      createdById: admin.id,
      currency: "USD",
      internalNotes: "Lead is warm but expects tighter scope framing.",
      pricingSummary: "Discovery sprint + implementation roadmap",
      revisionNumber: 2,
      scopeSummary: "CRM cleanup, reporting dashboard, and invoice automation.",
      status: ProposalStatus.SENT,
      subtotalInCents: 850000,
      totalInCents: 850000,
      title: "Operations Automation Proposal",
      updatedById: admin.id,
      validUntil: addDays(new Date(), 14),
      sentAt: subDays(new Date(), 2),
      revisions: {
        create: [
          {
            createdById: admin.id,
            note: "Initial draft",
            revisionNumber: 1,
            scopeSummary: "Initial discovery + follow-up implementation plan.",
            subtotalInCents: 780000,
            totalInCents: 780000,
          },
          {
            createdById: admin.id,
            note: "Expanded reporting scope",
            revisionNumber: 2,
            scopeSummary: "CRM cleanup, reporting dashboard, and invoice automation.",
            subtotalInCents: 850000,
            totalInCents: 850000,
          },
        ],
      },
      statusHistory: {
        create: [
          {
            changedById: admin.id,
            toStatus: ProposalStatus.DRAFT,
          },
          {
            changedById: admin.id,
            fromStatus: ProposalStatus.DRAFT,
            note: "Sent after pricing review.",
            toStatus: ProposalStatus.SENT,
          },
        ],
      },
    },
  });

  const invoice = await prisma.invoice.create({
    data: {
      balanceInCents: 420000,
      clientId: northstar.id,
      createdById: admin.id,
      currency: "USD",
      dueDate: addDays(new Date(), 7),
      internalNotes: "Pending payment confirmation from finance contact.",
      invoiceNumber: "INV-2026-0042",
      issuedAt: subDays(new Date(), 5),
      projectId: northstarProject.id,
      status: InvoiceStatus.ISSUED,
      subtotalInCents: 420000,
      taxInCents: 0,
      totalInCents: 420000,
      updatedById: admin.id,
      lineItems: {
        create: [
          {
            description: "Milestone 1 implementation",
            lineTotalInCents: 360000,
            quantity: 1,
            sortOrder: 1,
            type: InvoiceLineItemType.FIXED_FEE,
            unitPriceInCents: 360000,
          },
          {
            description: "Manual adjustment for additional review cycle",
            lineTotalInCents: 60000,
            quantity: 1,
            sortOrder: 2,
            type: InvoiceLineItemType.ADJUSTMENT,
            unitPriceInCents: 60000,
          },
        ],
      },
      statusHistory: {
        create: [
          { changedById: admin.id, toStatus: InvoiceStatus.DRAFT },
          {
            changedById: admin.id,
            fromStatus: InvoiceStatus.DRAFT,
            note: "Issued to client billing contact.",
            toStatus: InvoiceStatus.ISSUED,
          },
        ],
      },
    },
  });

  await prisma.timeEntry.createMany({
    data: [
      {
        approvedAt: subDays(new Date(), 1),
        approvedById: admin.id,
        billable: true,
        description: "Implemented dashboard reporting summaries.",
        invoiceId: invoice.id,
        minutes: 180,
        projectId: northstarProject.id,
        status: TimeEntryStatus.INVOICED,
        userId: teamMember.id,
        workDate: subDays(new Date(), 3),
      },
      {
        approvedAt: subDays(new Date(), 1),
        approvedById: admin.id,
        billable: true,
        description: "Reviewed proposal revision and project plan.",
        minutes: 120,
        projectId: northstarProject.id,
        status: TimeEntryStatus.APPROVED,
        userId: admin.id,
        workDate: subDays(new Date(), 2),
      },
      {
        billable: false,
        description: "Internal planning and backlog refinement.",
        minutes: 90,
        projectId: northstarProject.id,
        status: TimeEntryStatus.SUBMITTED,
        userId: teamMember.id,
        workDate: subDays(new Date(), 1),
      },
    ],
  });

  const deliverable = await prisma.deliverable.create({
    data: {
      clientVisible: true,
      description: "Interactive admin dashboard and reporting views.",
      dueDate: addDays(new Date(), 9),
      ownerId: teamMember.id,
      projectId: northstarProject.id,
      reviewNotes: "Waiting on invoice alert row styling feedback.",
      status: DeliverableStatus.IN_REVIEW,
      title: "Operations dashboard package",
      type: DeliverableType.CODE,
      history: {
        create: [
          { changedById: teamMember.id, toStatus: DeliverableStatus.PLANNED },
          {
            changedById: teamMember.id,
            fromStatus: DeliverableStatus.PLANNED,
            toStatus: DeliverableStatus.IN_PROGRESS,
          },
          {
            changedById: admin.id,
            fromStatus: DeliverableStatus.IN_PROGRESS,
            note: "Moved to review after internal QA.",
            toStatus: DeliverableStatus.IN_REVIEW,
          },
        ],
      },
    },
  });

  await prisma.communication.createMany({
    data: [
      {
        clientId: northstar.id,
        createdById: admin.id,
        internalOnly: false,
        occurredAt: subDays(new Date(), 2),
        projectId: northstarProject.id,
        subject: "Weekly delivery update",
        summary: "Shared milestone progress and next invoice timing.",
        type: CommunicationType.EMAIL,
      },
      {
        clientId: harbor.id,
        createdById: teamMember.id,
        internalOnly: true,
        nextAction: "Follow up after finance review on Tuesday.",
        occurredAt: subDays(new Date(), 1),
        proposalId: proposal.id,
        subject: "Proposal follow-up note",
        summary: "Lead asked for a clearer assumptions section and timeline framing.",
        type: CommunicationType.NOTE,
      },
    ],
  });

  await prisma.fileAsset.createMany({
    data: [
      {
        category: AttachmentCategory.CLIENT_DOCUMENT,
        clientId: northstar.id,
        contentType: "application/pdf",
        fileName: "northstar-sow.pdf",
        sizeBytes: 145000,
        storagePath: "/uploads/northstar-sow.pdf",
        uploadedById: admin.id,
      },
      {
        category: AttachmentCategory.DELIVERABLE_ASSET,
        contentType: "text/markdown",
        deliverableId: deliverable.id,
        fileName: "dashboard-release-notes.md",
        sizeBytes: 4200,
        storagePath: "/uploads/dashboard-release-notes.md",
        uploadedById: teamMember.id,
      },
    ],
  });

  const reminderJob = await prisma.backgroundJob.create({
    data: {
      payload: {
        deliverableId: deliverable.id,
        dueDate: deliverable.dueDate?.toISOString() ?? null,
        recipient: clientUser.email,
      },
      relatedEntityId: deliverable.id,
      relatedEntityType: "deliverable",
      scheduledFor: addDays(new Date(), 1),
      type: "DELIVERABLE_REMINDER",
    },
  });

  await prisma.notificationLog.createMany({
    data: [
      {
        channel: NotificationChannel.EMAIL,
        jobId: reminderJob.id,
        payload: {
          invoiceId: invoice.id,
        },
        recipient: "finance@northstar.dev",
        status: NotificationStatus.PENDING,
        templateKey: "invoice-issued",
      },
      {
        channel: NotificationChannel.EMAIL,
        payload: {
          proposalId: proposal.id,
        },
        recipient: "sam@harborpine.co",
        sentAt: subDays(new Date(), 2),
        status: NotificationStatus.SENT,
        templateKey: "proposal-sent",
      },
    ],
  });

  await prisma.auditLog.createMany({
    data: [
      {
        action: "client.created",
        actorId: admin.id,
        entityId: northstar.id,
        entityType: "client",
        summary: "Created client Northstar Labs",
      },
      {
        action: "proposal.sent",
        actorId: admin.id,
        entityId: proposal.id,
        entityType: "proposal",
        summary: "Sent proposal Operations Automation Proposal",
      },
      {
        action: "invoice.issued",
        actorId: admin.id,
        entityId: invoice.id,
        entityType: "invoice",
        summary: "Issued invoice INV-2026-0042",
      },
    ],
  });

  void lighthouse;
  console.log("Seeded freelancer operations portal data.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
