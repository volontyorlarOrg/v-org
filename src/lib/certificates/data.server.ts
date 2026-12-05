import "server-only";

import { read } from "@/lib/api/gateway.server";
import { firstFailure, isReady, mapLoaded, ready, type Loaded } from "@/lib/api/load";
import {
  certificateEventPageSchema,
  certificateRosterSchema,
  EVENT_REGISTERS,
  type CertificateRosterResponse,
} from "@/lib/certificates/schemas";
import {
  eventSummaryOf,
  rosterRowOf,
  type CertificateSource,
  type EventCounts,
  type EventRegister,
  type EventSummary,
  type RosterRow,
} from "@/lib/certificates/view";

const EVENT_PAGE_SIZE = 100;

export type CertificateEventList = {
  items: Record<EventRegister, EventSummary[]>;
  totals: Record<EventRegister, number>;
};

export type CertificateRoster = {
  event: CertificateRosterResponse["event"];
  rows: RosterRow[];
  counts: EventCounts;
};

export async function loadCertificateEvents(): Promise<Loaded<CertificateEventList>> {
  const pages = await Promise.all(
    EVENT_REGISTERS.map((state) =>
      read("certificateEvents", {
        schema: certificateEventPageSchema,
        query: { state, page: 1, pageSize: EVENT_PAGE_SIZE },
      }),
    ),
  );
  const failure = firstFailure(...pages);
  if (failure) return failure;
  const [toIssue, waiting, issued] = pages.map((page) =>
    isReady(page) ? page.data : null,
  );
  if (!toIssue || !waiting || !issued)
    return { state: "failed", code: "server", retryable: true };
  return ready({
    items: {
      toIssue: toIssue.items.map(eventSummaryOf),
      waiting: waiting.items.map(eventSummaryOf),
      issued: issued.items.map(eventSummaryOf),
    },
    totals: toIssue.totals,
  });
}

export async function loadCertificateRoster(
  source: CertificateSource,
  id: string,
): Promise<Loaded<CertificateRoster>> {
  const roster = await read(
    source === "vacancy" ? "vacancyCertificates" : "pastEventCertificates",
    { schema: certificateRosterSchema, params: { id } },
  );
  return mapLoaded(roster, (data) => ({
    event: data.event,
    rows: data.rows.map(rosterRowOf),
    counts: data.counts,
  }));
}
