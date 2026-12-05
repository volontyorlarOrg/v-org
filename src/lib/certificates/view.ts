import type {
  CERTIFICATE_SOURCES,
  CERTIFICATE_STATUSES,
  CertificateEventPage,
  CertificateRosterResponse,
  EVENT_REGISTERS,
} from "@/lib/certificates/schemas";

export type CertificateSource = (typeof CERTIFICATE_SOURCES)[number];

export type CertificateStatus = (typeof CERTIFICATE_STATUSES)[number];

export type ParticipantState = "none" | CertificateStatus;

export type EventRegister = (typeof EVENT_REGISTERS)[number];

export type RosterVolunteer = {
  id: string;
  name: string;
  username: string;
};

export type RosterRow = {
  participationId: string;
  volunteer: RosterVolunteer;
  hours: number | null;
  state: ParticipantState;
  certificateId: string | null;
  praise: string | null;
  reviewNote: string | null;
};

export type EventCounts = CertificateRosterResponse["counts"];

export type EventSummary = {
  source: CertificateSource;
  id: string;
  title: string;
  eventDate: string;
  counts: EventCounts;
  register: EventRegister;
};

const ISSUABLE: ReadonlySet<ParticipantState> = new Set([
  "none",
  "rejected",
  "cancelled",
  "revoked",
]);

export function isIssuable(state: ParticipantState): boolean {
  return ISSUABLE.has(state);
}

export function rosterRowOf(row: CertificateRosterResponse["rows"][number]): RosterRow {
  return {
    participationId: row.participationId,
    volunteer: {
      id: row.volunteer.id,
      name: row.volunteer.displayName?.trim() || `@${row.volunteer.username}`,
      username: row.volunteer.username,
    },
    hours: row.hours,
    state: row.certificate?.status ?? "none",
    certificateId: row.certificate?.id ?? null,
    praise: row.certificate?.praise ?? null,
    reviewNote: row.certificate?.reviewNote ?? null,
  };
}

export function eventSummaryOf(
  item: CertificateEventPage["items"][number],
): EventSummary {
  return {
    source: item.source,
    id: item.id,
    title: item.title,
    eventDate: item.eventDate,
    counts: item.counts,
    register: item.state,
  };
}

export const SOURCE_SEGMENTS: Record<CertificateSource, string> = {
  vacancy: "vacancy",
  pastEvent: "past-event",
};

export function sourceFromSegment(segment: string): CertificateSource | null {
  if (segment === "vacancy") return "vacancy";
  if (segment === "past-event") return "pastEvent";
  return null;
}
