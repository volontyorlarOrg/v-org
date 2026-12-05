import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";

import { StatusBadge } from "@/components/portal/status-badge";
import {
  QUEUE_ACTIONS,
  QueueMain,
  QueueRow,
  QueueSide,
} from "@/components/queue/queue";
import { Register, RegisterNote } from "@/components/register/register";
import { LoadFailure } from "@/components/states/load-failure";
import { PageHeader } from "@/components/states/page-header";
import { buttonClass } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { failureOf, isReady } from "@/lib/api/load";
import { loadCertificateEvents } from "@/lib/certificates/data.server";
import {
  SOURCE_SEGMENTS,
  type EventRegister,
  type EventSummary,
} from "@/lib/certificates/view";
import { certificateEventHref } from "@/lib/routing/routes";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/certificates">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "certificates" });
  return { title: t("title") };
}

export default async function CertificatesPage({
  params,
}: PageProps<"/[locale]/certificates">) {
  const { locale } = await params;
  setRequestLocale(locale);

  const [t, format] = await Promise.all([
    getTranslations("certificates"),
    getFormatter(),
  ]);

  const events = await loadCertificateEvents();
  const failure = failureOf(events);
  const toIssue = isReady(events) ? events.data.items.toIssue : [];
  const waiting = isReady(events) ? events.data.items.waiting : [];
  const issued = isReady(events) ? events.data.items.issued : [];
  const totals = isReady(events)
    ? events.data.totals
    : { toIssue: 0, waiting: 0, issued: 0 };

  const rows = (items: EventSummary[], register: EventRegister) => (
    <ol className="divide-y divide-border">
      {items.map((event) => {
        const href = certificateEventHref(SOURCE_SEGMENTS[event.source], event.id);
        return (
          <QueueRow key={`${event.source}-${event.id}`}>
            <QueueMain
              title={
                <Link href={href} className="hover:text-primary-ink hover:underline">
                  {event.title}
                </Link>
              }
              meta={
                <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <StatusBadge label={t(`source.${event.source}`)} tone="neutral" />
                  <span>{format.dateTime(new Date(event.eventDate), "date")}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {t("row.participants", { count: event.counts.participants })}
                  </span>
                </span>
              }
            />
            <QueueSide>
              {event.counts.notSent > 0 ? (
                <span className="font-medium text-ink">
                  {t("row.notSent", { count: event.counts.notSent })}
                </span>
              ) : null}
              {event.counts.returned > 0 ? (
                <span className="font-medium text-danger-ink">
                  {t("row.returned", { count: event.counts.returned })}
                </span>
              ) : null}
              {event.counts.pending > 0 ? (
                <span className="font-medium text-warning-ink">
                  {t("row.pending", { count: event.counts.pending })}
                </span>
              ) : null}
              {event.counts.approved > 0 ? (
                <span>{t("row.approved", { count: event.counts.approved })}</span>
              ) : null}
            </QueueSide>
            <div className={`flex ${QUEUE_ACTIONS}`}>
              <Link
                href={href}
                className={buttonClass({
                  size: "row",
                  variant: register === "toIssue" ? "primary" : "outline",
                })}
              >
                {register === "toIssue" ? t("row.issue") : t("row.view")}
                <span className="sr-only"> — {event.title}</span>
              </Link>
            </div>
          </QueueRow>
        );
      })}
    </ol>
  );

  return (
    <>
      <PageHeader title={t("title")} description={t("description")} />

      {failure ? <LoadFailure failure={failure} /> : null}

      {isReady(events) ? (
        <>
          <Register
            id="to-issue"
            title={t("sections.toIssue")}
            count={totals.toIssue}
            countLabel={t("sections.toIssueLabel")}
            countTone="waiting"
            description={t("sections.toIssueDescription")}
          >
            {toIssue.length === 0 ? (
              <RegisterNote
                title={t("empty.title")}
                description={t("empty.description")}
              />
            ) : (
              rows(toIssue, "toIssue")
            )}
          </Register>

          {waiting.length > 0 ? (
            <Register
              id="waiting"
              title={t("sections.waiting")}
              count={totals.waiting}
              countLabel={t("sections.waitingLabel")}
              description={t("sections.waitingDescription")}
            >
              {rows(waiting, "waiting")}
            </Register>
          ) : null}

          {issued.length > 0 ? (
            <Register
              id="issued"
              title={t("sections.issued")}
              count={totals.issued}
              countLabel={t("sections.issuedLabel")}
            >
              {rows(issued, "issued")}
            </Register>
          ) : null}
        </>
      ) : null}
    </>
  );
}
