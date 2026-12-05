import "server-only";

import { getTranslations } from "next-intl/server";

import type { IssueDeskLabels } from "@/components/certificates/issue-desk";
import type { FormDialogLabels } from "@/components/forms/form-dialog";

const SHARED_ERRORS = [
  "required",
  "tooLong",
  "validationFailed",
  "forbidden",
  "sessionExpired",
  "awaitingContract",
  "network",
  "timeout",
  "rateLimited",
  "unavailable",
  "server",
] as const;

const CERTIFICATE_ERRORS = [
  "certificateEventNotFound",
  "certificateNotEligible",
  "certificateAlreadyIssued",
  "certificateNotFound",
  "certificateNotPending",
] as const;

export async function issueDeskLabels(): Promise<IssueDeskLabels> {
  const [t, common, errors] = await Promise.all([
    getTranslations("certificates"),
    getTranslations("common"),
    getTranslations("errors"),
  ]);
  const raw = (key: string) => String(t.raw(key as "title"));
  const dialog = {
    cancel: common("cancel"),
    close: common("close"),
    summary: common("fixFields"),
    fallbackError: errors("server"),
    errors: {
      ...Object.fromEntries(SHARED_ERRORS.map((key) => [key, errors(key)])),
      ...Object.fromEntries(CERTIFICATE_ERRORS.map((key) => [key, t(`errors.${key}`)])),
    },
  } satisfies Partial<FormDialogLabels>;

  return {
    selectAll: raw("desk.selectAll"),
    select: raw("desk.select"),
    status: {
      none: t("desk.status.none"),
      pending: t("desk.status.pending"),
      approved: t("desk.status.approved"),
      rejected: t("desk.status.rejected"),
      cancelled: t("desk.status.cancelled"),
      revoked: t("desk.status.revoked"),
    },
    addPraise: t("desk.addPraise"),
    removePraise: t("desk.removePraise"),
    praise: t("desk.praise"),
    praisePlaceholder: t("desk.praisePlaceholder"),
    praiseHelp: t("desk.praiseHelp"),
    praiseCount: raw("desk.praiseCount"),
    reviewNote: raw("desk.reviewNote"),
    revokedNote: raw("desk.revokedNote"),
    selected: raw("desk.selected"),
    withPraise: raw("desk.withPraise"),
    send: t("desk.send"),
    issueDescriptionWithPraise: raw("desk.issueDescriptionWithPraise"),
    issueDialog: {
      ...dialog,
      title: t("desk.issueTitle"),
      description: raw("desk.issueDescription"),
      submit: t("desk.issueSubmit"),
      pending: t("desk.issuePending"),
      success: t("desk.issueSuccess"),
    },
    withdraw: t("desk.withdraw"),
    withdrawDialog: {
      ...dialog,
      title: t("desk.withdrawTitle"),
      description: raw("desk.withdrawDescription"),
      submit: t("desk.withdrawSubmit"),
      pending: t("desk.withdrawPending"),
      success: t("desk.withdrawSuccess"),
    },
  };
}
