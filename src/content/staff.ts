/**
 * Staff ID cards that can be verified at /verify/<ID> (the QR code on each card opens that page).
 *
 * ID format: VGIS-YY-NNN, where YY is the year the card was first issued and NNN is the staff
 * number in order of issue. Cards are valid for two years (owner, 28 Nov 2026).
 * To withdraw a card (lost, or the person has left), set `status: "revoked"`; the page then says
 * the card is no longer valid. Keep revoked entries so old cards can't be reused.
 */
export type StaffCard = {
  id: string;
  name: string;
  role: string;
  /** ISO date the card was issued. */
  issued: string;
  /** ISO date the card stops being valid (end of that day, Lagos time). */
  validTo: string;
  status: "active" | "revoked";
};

export const staffCards: StaffCard[] = [
  { id: "VGIS-26-001", name: "Precious Ebubechukwu Chikezie", role: "CEO / Lead Visualisation Specialist", issued: "2026-11-28", validTo: "2028-11-30", status: "active" },
  { id: "VGIS-26-002", name: "Glory Uchechukwu Ngene", role: "Secretary / Live Imagery Specialist", issued: "2026-11-28", validTo: "2028-11-30", status: "active" },
  { id: "VGIS-26-003", name: "Ejiro Fortune Abohwo", role: "Engineer", issued: "2026-11-28", validTo: "2028-11-30", status: "active" },
];

export const findStaffCard = (id: string) => staffCards.find((c) => c.id.toLowerCase() === id.trim().toLowerCase());
