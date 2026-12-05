import { z } from "zod";

export const PRAISE_MAX = 500;

export const CERTIFICATE_SOURCES = ["vacancy", "pastEvent"] as const;

export const CERTIFICATE_STATUSES = [
  "pending",
  "approved",
  "rejected",
  "cancelled",
  "revoked",
] as const;

export const EVENT_REGISTERS = ["toIssue", "waiting", "issued"] as const;

export const issueInputSchema = z.object({
  submissionId: z.uuid(),
  source: z.enum(CERTIFICATE_SOURCES),
  eventId: z.uuid(),
  recipients: z
    .array(
      z.object({
        participationId: z.uuid(),
        praise: z.string().trim().max(PRAISE_MAX, "tooLong").optional(),
      }),
    )
    .min(1, "required")
    .max(500, "tooMany"),
});

export const withdrawInputSchema = z.object({
  certificateId: z.uuid(),
});

export type IssueInput = z.infer<typeof issueInputSchema>;

const countsSchema = z.object({
  participants: z.number().int().nonnegative(),
  notSent: z.number().int().nonnegative(),
  returned: z.number().int().nonnegative(),
  pending: z.number().int().nonnegative(),
  approved: z.number().int().nonnegative(),
});

const eventSchema = z.object({
  source: z.enum(CERTIFICATE_SOURCES),
  id: z.string().min(1),
  title: z.string(),
  eventDate: z.string().min(1),
});

export const certificateEventPageSchema = z.object({
  items: z.array(
    eventSchema.extend({
      state: z.enum(EVENT_REGISTERS),
      counts: countsSchema,
    }),
  ),
  page: z.number().int(),
  pageSize: z.number().int(),
  total: z.number().int().nonnegative(),
  totals: z.object({
    toIssue: z.number().int().nonnegative(),
    waiting: z.number().int().nonnegative(),
    issued: z.number().int().nonnegative(),
  }),
});

export const certificateRosterSchema = z.object({
  event: eventSchema,
  counts: countsSchema,
  rows: z.array(
    z.object({
      participationId: z.string().min(1),
      volunteer: z.object({
        id: z.string().min(1),
        displayName: z.string().nullable(),
        username: z.string(),
        avatarUrl: z.string().nullable(),
      }),
      hours: z.number().nullable(),
      certificate: z
        .object({
          id: z.string().min(1),
          status: z.enum(CERTIFICATE_STATUSES),
          praise: z.string().nullable(),
          reviewNote: z.string().nullable(),
        })
        .nullable(),
    }),
  ),
});

export type CertificateEventPage = z.infer<typeof certificateEventPageSchema>;
export type CertificateRosterResponse = z.infer<typeof certificateRosterSchema>;
