import { describe, expect, it } from "vitest";

import { isIssuable, rosterRowOf } from "@/lib/certificates/view";

const volunteer = {
  id: "volunteer-1",
  displayName: "Dilnoza Karimova",
  username: "dilnoza_k",
  avatarUrl: null,
};

describe("who the organisation can send a certificate to", () => {
  it("offers participants never sent, returned, withdrawn or revoked", () => {
    expect(isIssuable("none")).toBe(true);
    expect(isIssuable("rejected")).toBe(true);
    expect(isIssuable("cancelled")).toBe(true);
    expect(isIssuable("revoked")).toBe(true);
  });

  it("never offers a certificate waiting for approval or already issued", () => {
    expect(isIssuable("pending")).toBe(false);
    expect(isIssuable("approved")).toBe(false);
  });
});

describe("a roster row from the API", () => {
  it("reads a participant never sent as none", () => {
    expect(
      rosterRowOf({ participationId: "p-1", volunteer, hours: 4, certificate: null }),
    ).toEqual({
      participationId: "p-1",
      volunteer: { id: "volunteer-1", name: "Dilnoza Karimova", username: "dilnoza_k" },
      hours: 4,
      state: "none",
      certificateId: null,
      praise: null,
      reviewNote: null,
    });
  });

  it("takes the state, praise and note of the latest certificate", () => {
    expect(
      rosterRowOf({
        participationId: "p-2",
        volunteer,
        hours: null,
        certificate: {
          id: "c-1",
          status: "revoked",
          praise: "Stayed late",
          reviewNote: "Wrong hours",
        },
      }),
    ).toMatchObject({
      hours: null,
      state: "revoked",
      certificateId: "c-1",
      praise: "Stayed late",
      reviewNote: "Wrong hours",
    });
  });

  it("names a volunteer without a display name by username", () => {
    expect(
      rosterRowOf({
        participationId: "p-3",
        volunteer: { ...volunteer, displayName: null },
        hours: 2,
        certificate: null,
      }).volunteer.name,
    ).toBe("@dilnoza_k");
  });
});
