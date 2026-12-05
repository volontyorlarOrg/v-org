import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { IssueDesk } from "@/components/certificates/issue-desk";
import { StatusBadge } from "@/components/portal/status-badge";
import { Register } from "@/components/register/register";
import { LoadFailure } from "@/components/states/load-failure";
import { PageHeader } from "@/components/states/page-header";
import { failureOf, isReady } from "@/lib/api/load";
import { loadCertificateRoster } from "@/lib/certificates/data.server";
import { issueDeskLabels } from "@/lib/certificates/labels.server";
import { sourceFromSegment } from "@/lib/certificates/view";
import { navHref } from "@/lib/routing/routes";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/certificates/[source]/[id]">): Promise<Metadata> {
  const { locale, source, id } = await params;
  const t = await getTranslations({ locale, namespace: "certificates" });
  const kind = sourceFromSegment(source);
  const roster = kind ? await loadCertificateRoster(kind, id) : null;
  return {
    title: roster && isReady(roster) ? roster.data.event.title : t("title"),
  };
}

export default async function CertificateDeskPage({
  params,
}: PageProps<"/[locale]/certificates/[source]/[id]">) {
  const { locale, source, id } = await params;
  setRequestLocale(locale);

  const kind = sourceFromSegment(source);
  if (!kind) notFound();

  const [t, format, labels] = await Promise.all([
    getTranslations("certificates"),
    getFormatter(),
    issueDeskLabels(),
  ]);

  const roster = await loadCertificateRoster(kind, id);
  const failure = failureOf(roster);
  const back = { href: navHref("certificates"), label: t("desk.back") };

  if (!isReady(roster)) {
    return (
      <>
        <PageHeader title={t("title")} back={back} />
        {failure ? <LoadFailure failure={failure} /> : null}
      </>
    );
  }

  const { event, rows, counts } = roster.data;

  return (
    <>
      <PageHeader
        title={event.title}
        back={back}
        description={t("desk.description")}
        meta={
          <>
            <StatusBadge label={t(`source.${event.source}`)} tone="neutral" />
            <span>
              {t("desk.date", {
                date: format.dateTime(new Date(event.eventDate), "date"),
              })}
            </span>
            {counts.notSent > 0 ? (
              <span className="font-medium text-ink">
                {t("row.notSent", { count: counts.notSent })}
              </span>
            ) : null}
            {counts.returned > 0 ? (
              <span className="font-medium text-danger-ink">
                {t("row.returned", { count: counts.returned })}
              </span>
            ) : null}
            {counts.pending > 0 ? (
              <span className="font-medium text-warning-ink">
                {t("row.pending", { count: counts.pending })}
              </span>
            ) : null}
            {counts.approved > 0 ? (
              <span>{t("row.approved", { count: counts.approved })}</span>
            ) : null}
          </>
        }
      />

      <Register
        id="participants"
        title={t("desk.roster")}
        count={rows.length}
        countLabel={t("desk.rosterLabel")}
      >
        <IssueDesk
          source={event.source}
          eventId={event.id}
          rows={rows.map((row) => ({
            ...row,
            hoursLabel:
              row.hours === null ? null : t("desk.hours", { count: row.hours }),
          }))}
          labels={labels}
        />
      </Register>
    </>
  );
}
