"use client";

import {
  Ban,
  BadgeCheck,
  CircleDashed,
  Hourglass,
  MessageSquarePlus,
  Undo2,
  type LucideIcon,
} from "lucide-react";
import { useMemo, useState } from "react";

import { FormDialog, type FormDialogLabels } from "@/components/forms/form-dialog";
import { StatusBadge, type StatusTone } from "@/components/portal/status-badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { ActionResult } from "@/lib/api/action-result";
import {
  issueCertificatesAction,
  withdrawCertificateAction,
} from "@/lib/certificates/actions";
import { PRAISE_MAX } from "@/lib/certificates/schemas";
import {
  isIssuable,
  type ParticipantState,
  type RosterRow,
} from "@/lib/certificates/view";

export type IssueDeskLabels = {
  selectAll: string;
  select: string;
  status: Record<ParticipantState, string>;
  addPraise: string;
  removePraise: string;
  praise: string;
  praisePlaceholder: string;
  praiseHelp: string;
  praiseCount: string;
  reviewNote: string;
  revokedNote: string;
  selected: string;
  withPraise: string;
  send: string;
  issueDescriptionWithPraise: string;
  issueDialog: Omit<FormDialogLabels, "description"> & { description: string };
  withdraw: string;
  withdrawDialog: FormDialogLabels;
};

export type DeskRow = RosterRow & { hoursLabel: string | null };

const STATUS: Record<ParticipantState, { tone: StatusTone; icon: LucideIcon }> = {
  none: { tone: "draft", icon: CircleDashed },
  pending: { tone: "waiting", icon: Hourglass },
  approved: { tone: "person", icon: BadgeCheck },
  rejected: { tone: "danger", icon: Ban },
  cancelled: { tone: "neutral", icon: Undo2 },
  revoked: { tone: "danger", icon: Ban },
};

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_match, key: string) =>
    String(values[key] ?? ""),
  );
}

export function IssueDesk({
  source,
  eventId,
  rows,
  labels,
}: {
  source: string;
  eventId: string;
  rows: readonly DeskRow[];
  labels: IssueDeskLabels;
}) {
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [praise, setPraise] = useState<Readonly<Record<string, string>>>({});
  const [praising, setPraising] = useState<ReadonlySet<string>>(new Set());
  const [confirming, setConfirming] = useState(false);
  const [submissionId, setSubmissionId] = useState("");

  const notSent = useMemo(() => rows.filter((row) => row.state === "none"), [rows]);
  const chosen = rows.filter((row) => selected.has(row.participationId));
  const praised = chosen.filter((row) => (praise[row.participationId] ?? "").trim());
  const allChosen =
    notSent.length > 0 && notSent.every((row) => selected.has(row.participationId));

  const toggle = (id: string) =>
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const toggleAll = () =>
    setSelected((current) => {
      const next = new Set(current);
      for (const row of notSent) {
        if (allChosen) next.delete(row.participationId);
        else next.add(row.participationId);
      }
      return next;
    });

  const togglePraise = (id: string) =>
    setPraising((current) => {
      const next = new Set(current);
      if (next.has(id)) {
        next.delete(id);
        setPraise((values) => ({ ...values, [id]: "" }));
      } else next.add(id);
      return next;
    });

  const recipients = JSON.stringify(
    chosen.map((row) => {
      const text = (praise[row.participationId] ?? "").trim();
      return text
        ? { participationId: row.participationId, praise: text }
        : { participationId: row.participationId };
    }),
  );

  const issue = async (previous: ActionResult, formData: FormData) => {
    const outcome = await issueCertificatesAction(previous, formData);
    if (outcome.status === "ok") {
      setSelected(new Set());
      setPraise({});
      setPraising(new Set());
    }
    return outcome;
  };

  return (
    <div className="flex flex-col">
      {notSent.length > 0 ? (
        <label className="flex min-h-11 cursor-pointer items-center gap-3 border-b border-border px-4 text-sm font-medium text-ink">
          <input
            type="checkbox"
            checked={allChosen}
            onChange={toggleAll}
            className="size-4 accent-[var(--color-action)]"
          />
          {fill(labels.selectAll, { count: notSent.length })}
        </label>
      ) : null}

      <ul className="divide-y divide-border">
        {rows.map((row) => {
          const open = isIssuable(row.state);
          const isChosen = selected.has(row.participationId);
          const status = STATUS[row.state];
          const writing = isChosen && praising.has(row.participationId);
          const text = praise[row.participationId] ?? "";
          return (
            <li
              key={row.participationId}
              data-selected={isChosen || undefined}
              className="grid grid-cols-[1rem_2rem_minmax(0,1fr)] items-center gap-x-3 gap-y-2 px-4 py-3 data-[selected]:bg-surface-sunk/60 sm:grid-cols-[1rem_2rem_minmax(0,1fr)_auto]"
            >
              {open ? (
                <input
                  type="checkbox"
                  checked={isChosen}
                  onChange={() => toggle(row.participationId)}
                  aria-label={fill(labels.select, {
                    name: row.volunteer.name,
                  })}
                  className="size-4 shrink-0 accent-[var(--color-action)]"
                />
              ) : (
                <span aria-hidden="true" className="size-4 shrink-0" />
              )}
              <span
                aria-hidden="true"
                className="grid size-8 shrink-0 place-items-center rounded-full bg-surface-sunk text-xs font-semibold text-ink-muted"
              >
                {initials(row.volunteer.name)}
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-ink">
                  {row.volunteer.name}
                </span>
                <span className="block text-[0.8125rem] text-ink-muted">
                  @{row.volunteer.username}
                  {row.hoursLabel ? ` · ${row.hoursLabel}` : null}
                </span>
              </span>
              {row.state !== "none" || isChosen ? (
                <div className="col-start-3 flex flex-wrap items-center gap-x-3 gap-y-2 sm:col-start-4 sm:row-start-1">
                  {row.state === "none" ? null : (
                    <StatusBadge
                      label={labels.status[row.state]}
                      tone={status.tone}
                      icon={status.icon}
                    />
                  )}
                  {isChosen ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="row"
                      onClick={() => togglePraise(row.participationId)}
                      aria-expanded={writing}
                    >
                      <MessageSquarePlus aria-hidden="true" />
                      {writing ? labels.removePraise : labels.addPraise}
                    </Button>
                  ) : null}
                  {row.state === "pending" && row.certificateId ? (
                    <FormDialog
                      action={withdrawCertificateAction}
                      labels={{
                        ...labels.withdrawDialog,
                        description: fill(labels.withdrawDialog.description ?? "", {
                          name: row.volunteer.name,
                        }),
                      }}
                      fields={{ certificateId: row.certificateId }}
                      size="sm"
                      trigger={
                        <Button type="button" variant="outline" size="row">
                          {labels.withdraw}
                        </Button>
                      }
                    />
                  ) : null}
                </div>
              ) : null}

              {writing ? (
                <div className="col-[3/-1] mt-1 flex flex-col gap-1.5">
                  <label
                    htmlFor={`praise-${row.participationId}`}
                    className="text-sm font-medium text-ink"
                  >
                    {labels.praise}
                  </label>
                  <Textarea
                    id={`praise-${row.participationId}`}
                    value={text}
                    maxLength={PRAISE_MAX}
                    rows={3}
                    placeholder={labels.praisePlaceholder}
                    onChange={(event) =>
                      setPraise((values) => ({
                        ...values,
                        [row.participationId]: event.target.value,
                      }))
                    }
                  />
                  <p className="flex justify-between gap-3 text-xs text-ink-muted">
                    <span>{labels.praiseHelp}</span>
                    <span className="tabular whitespace-nowrap">
                      {fill(labels.praiseCount, {
                        count: text.length,
                        max: PRAISE_MAX,
                      })}
                    </span>
                  </p>
                </div>
              ) : null}

              {!isChosen && row.praise && row.state !== "none" ? (
                <p className="col-[3/-1] mt-1 border-l-2 border-accent pl-3 text-sm text-ink italic">
                  {row.praise}
                </p>
              ) : null}

              {row.state === "rejected" && row.reviewNote ? (
                <p className="col-[3/-1] mt-1 text-sm text-ink-muted">
                  {fill(labels.reviewNote, { note: row.reviewNote })}
                </p>
              ) : null}

              {row.state === "revoked" && row.reviewNote ? (
                <p className="col-[3/-1] mt-1 text-sm text-ink-muted">
                  {fill(labels.revokedNote, { note: row.reviewNote })}
                </p>
              ) : null}
            </li>
          );
        })}
      </ul>

      {chosen.length > 0 ? (
        <div className="sticky bottom-0 z-10 flex flex-wrap items-center gap-3 border-t border-border bg-surface px-4 py-3">
          <p className="text-sm text-ink">
            <span className="font-semibold">
              {fill(labels.selected, { count: chosen.length })}
            </span>
            {praised.length > 0 ? (
              <span className="text-ink-muted">
                {" · "}
                {fill(labels.withPraise, { count: praised.length })}
              </span>
            ) : null}
          </p>
          <div className="ml-auto">
            <FormDialog
              action={issue}
              open={confirming}
              onOpenChange={(next) => {
                if (next) setSubmissionId(crypto.randomUUID());
                setConfirming(next);
              }}
              labels={{
                ...labels.issueDialog,
                description:
                  praised.length > 0
                    ? fill(labels.issueDescriptionWithPraise, {
                        count: chosen.length,
                        praised: praised.length,
                      })
                    : fill(labels.issueDialog.description, { count: chosen.length }),
              }}
              fields={{ submissionId, source, eventId, recipients }}
              trigger={
                <Button type="button" size="sm">
                  {labels.send}
                </Button>
              }
            >
              <ul className="flex flex-col gap-2 text-sm text-ink">
                {chosen.map((row) => {
                  const words = (praise[row.participationId] ?? "").trim();
                  return (
                    <li key={row.participationId} className="min-w-0">
                      <p>{row.volunteer.name}</p>
                      {words ? (
                        <p className="mt-0.5 line-clamp-2 text-xs break-words text-ink-muted">
                          {words}
                        </p>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            </FormDialog>
          </div>
        </div>
      ) : null}
    </div>
  );
}
