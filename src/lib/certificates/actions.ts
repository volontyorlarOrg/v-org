"use server";

import { revalidatePath } from "next/cache";

import { failedResult, type ActionResult } from "@/lib/api/action-result";
import { write } from "@/lib/api/gateway.server";
import { issueInputSchema, withdrawInputSchema } from "@/lib/certificates/schemas";

function recipientsOf(formData: FormData): unknown {
  try {
    return JSON.parse(String(formData.get("recipients") ?? "[]"));
  } catch {
    return null;
  }
}

export async function issueCertificatesAction(
  _previous: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = issueInputSchema.safeParse({
    submissionId: formData.get("submissionId"),
    source: formData.get("source"),
    eventId: formData.get("eventId"),
    recipients: recipientsOf(formData),
  });
  if (!parsed.success) return failedResult("validationFailed");

  const { submissionId, source, eventId, recipients } = parsed.data;
  const result = await write("createCertificateBatch", {
    body: {
      submissionId,
      source,
      eventId,
      recipients: recipients.map(({ participationId, praise }) =>
        praise ? { participationId, praise } : { participationId },
      ),
    },
  });
  if (result.status === "ok") revalidatePath("/", "layout");
  return result;
}

export async function withdrawCertificateAction(
  _previous: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = withdrawInputSchema.safeParse({
    certificateId: formData.get("certificateId"),
  });
  if (!parsed.success) return failedResult("validationFailed");

  const result = await write("cancelCertificate", {
    params: { id: parsed.data.certificateId },
  });
  if (result.status === "ok") revalidatePath("/", "layout");
  return result;
}
