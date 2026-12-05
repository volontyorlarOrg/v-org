export const CONTRACT_STATUSES = ["published", "announced", "requested"] as const;

export type ContractStatus = (typeof CONTRACT_STATUSES)[number];

export type HttpMethod = "GET" | "POST" | "PATCH" | "PUT" | "DELETE";

export type Endpoint = {
  readonly method: HttpMethod;
  readonly path: string;
  readonly contract: ContractStatus;
};

export const endpoints = {
  certificateEvents: {
    method: "GET",
    path: "/org/certificates/events",
    contract: "published",
  },
  vacancyCertificates: {
    method: "GET",
    path: "/org/opportunities/{id}/certificates",
    contract: "published",
  },
  pastEventCertificates: {
    method: "GET",
    path: "/org/past-event-rosters/{id}/certificates",
    contract: "published",
  },
  createCertificateBatch: {
    method: "POST",
    path: "/org/certificate-batches",
    contract: "published",
  },
  cancelCertificate: {
    method: "POST",
    path: "/org/certificates/{id}/cancel",
    contract: "published",
  },
  pastEventRosters: {
    method: "GET",
    path: "/org/past-event-rosters",
    contract: "published",
  },
  pastEventRoster: {
    method: "GET",
    path: "/org/past-event-rosters/{id}",
    contract: "published",
  },
  createPastEventRoster: {
    method: "POST",
    path: "/org/past-event-rosters",
    contract: "published",
  },
  addPastEventParticipants: {
    method: "POST",
    path: "/org/past-event-rosters/{id}/participants",
    contract: "published",
  },
  pastEventVolunteer: {
    method: "GET",
    path: "/org/past-event-rosters/volunteer",
    contract: "published",
  },
  logIn: { method: "POST", path: "/auth/org/login", contract: "published" },
  refresh: { method: "POST", path: "/auth/refresh", contract: "published" },
  logOut: { method: "POST", path: "/auth/logout", contract: "published" },
  currentUser: { method: "GET", path: "/me", contract: "published" },

  statistics: { method: "GET", path: "/org/statistics", contract: "published" },
  activity: { method: "GET", path: "/org/activity", contract: "published" },

  vacancies: { method: "GET", path: "/org/opportunities", contract: "published" },
  vacancy: {
    method: "GET",
    path: "/org/opportunities/{id}",
    contract: "published",
  },
  createVacancy: {
    method: "POST",
    path: "/org/opportunities",
    contract: "published",
  },
  updateVacancy: {
    method: "PATCH",
    path: "/org/opportunities/{id}",
    contract: "published",
  },
  uploadVacancyImage: {
    method: "PUT",
    path: "/org/opportunities/{id}/image",
    contract: "published",
  },
  removeVacancyImage: {
    method: "DELETE",
    path: "/org/opportunities/{id}/image",
    contract: "published",
  },
  saveVacancy: {
    method: "PUT",
    path: "/org/opportunities/{id}/saved",
    contract: "published",
  },
  unsaveVacancy: {
    method: "DELETE",
    path: "/org/opportunities/{id}/saved",
    contract: "published",
  },
  submitVacancyForApproval: {
    method: "POST",
    path: "/org/opportunities/{id}/submit-for-approval",
    contract: "published",
  },
  archiveVacancy: {
    method: "POST",
    path: "/org/opportunities/{id}/archive",
    contract: "published",
  },

  applications: { method: "GET", path: "/org/applications", contract: "published" },
  application: {
    method: "GET",
    path: "/org/applications/{id}",
    contract: "published",
  },
  reviewApplication: {
    method: "PATCH",
    path: "/org/applications/{id}/review",
    contract: "published",
  },

  stageDecisions: {
    method: "PUT",
    path: "/org/opportunities/{id}/decisions",
    contract: "published",
  },
  sendDecisions: {
    method: "POST",
    path: "/org/opportunities/{id}/decisions/send",
    contract: "published",
  },
  instructions: {
    method: "GET",
    path: "/org/opportunities/{id}/instructions",
    contract: "published",
  },
  sendInstructions: {
    method: "POST",
    path: "/org/opportunities/{id}/instructions",
    contract: "published",
  },
  retryInstructions: {
    method: "POST",
    path: "/org/opportunities/{id}/instructions/retry",
    contract: "published",
  },

  attendanceSheet: {
    method: "GET",
    path: "/org/opportunities/{id}/attendance-sheet",
    contract: "published",
  },
  searchAttendanceVolunteers: {
    method: "POST",
    path: "/org/opportunities/{id}/attendance-sheet/volunteers/search",
    contract: "published",
  },
  addAttendanceVolunteer: {
    method: "POST",
    path: "/org/opportunities/{id}/attendance-sheet/volunteers",
    contract: "published",
  },
  startAttendanceCorrection: {
    method: "POST",
    path: "/org/opportunities/{id}/attendance-sheet/correction",
    contract: "published",
  },
  saveAttendanceDraft: {
    method: "PUT",
    path: "/org/opportunities/{id}/attendance-sheet",
    contract: "published",
  },
  discardAttendanceDraft: {
    method: "DELETE",
    path: "/org/opportunities/{id}/attendance-sheet/draft",
    contract: "published",
  },
  submitAttendance: {
    method: "POST",
    path: "/org/opportunities/{id}/attendance-sheet/submit",
    contract: "published",
  },

  volunteerExportOptions: {
    method: "GET",
    path: "/org/volunteer-exports/options",
    contract: "published",
  },
  exportVolunteers: {
    method: "POST",
    path: "/org/opportunities/{id}/volunteer-exports",
    contract: "published",
  },
  authorizeGoogleSheetsExport: {
    method: "POST",
    path: "/org/opportunities/{id}/volunteer-exports/google/authorization",
    contract: "published",
  },
  createGoogleSheetsExport: {
    method: "POST",
    path: "/org/volunteer-exports/google",
    contract: "published",
  },

  users: { method: "GET", path: "/org/users", contract: "published" },
  user: { method: "GET", path: "/org/users/{id}", contract: "published" },

  participants: { method: "GET", path: "/org/participants", contract: "published" },
  participant: {
    method: "GET",
    path: "/org/participants/{id}",
    contract: "published",
  },
  proposePastEventChange: {
    method: "PUT",
    path: "/org/past-events/{eventId}",
    contract: "published",
  },
  proposePastEventRemoval: {
    method: "POST",
    path: "/org/past-events/{eventId}/removal",
    contract: "published",
  },
  pastEventRequests: {
    method: "GET",
    path: "/org/past-event-requests",
    contract: "published",
  },
  cancelPastEventRequest: {
    method: "POST",
    path: "/org/past-event-requests/{id}/cancel",
    contract: "published",
  },

  organizations: { method: "GET", path: "/org/organizations", contract: "published" },
} as const satisfies Record<string, Endpoint>;

export type EndpointName = keyof typeof endpoints;

export function pathFor(
  name: EndpointName,
  params: Record<string, string> = {},
): string {
  return endpoints[name].path.replace(/\{(\w+)\}/g, (_match, key: string) => {
    const value = params[key];
    if (!value) throw new Error(`Missing "${key}" for endpoint ${name}`);
    return encodeURIComponent(value);
  });
}

export function isPublished(name: EndpointName): boolean {
  return endpoints[name].contract === "published";
}
