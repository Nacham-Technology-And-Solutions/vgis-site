/**
 * Staff ID cards that can be verified at /v/<code> (the QR code on each card opens that page).
 * The code is random so card links can't be guessed from ID numbers; never reuse a code.
 *
 * ID format: VGIS-YY-NNN, where YY is the year the card was first issued and NNN is the staff
 * number in order of issue. Cards are valid for two years (owner, 28 Nov 2026).
 * To withdraw a card (lost, or the person has left), set `status: "revoked"`; the page then says
 * the card is no longer valid. Keep revoked entries so old cards can't be reused.
 */
export type StaffCard = {
  id: string;
  /** Random, unguessable code in the card's QR link: 3dvgis.com/v/<code>. */
  code: string;
  name: string;
  role: string;
  /** ISO date the card was issued. */
  issued: string;
  /** ISO date the card stops being valid (end of that day, Lagos time). */
  validTo: string;
  status: "active" | "revoked";
};

export const staffCards: StaffCard[] = [
  { id: "VGIS-26-001", code: "3kgwhe3sgd", name: "Precious Ebubechukwu Chikezie", role: "CEO / Lead Visualisation Specialist", issued: "2026-11-28", validTo: "2028-11-30", status: "active" },
  { id: "VGIS-26-002", code: "9crz6un7k9", name: "Glory Uchechukwu Ngene", role: "Secretary / Live Imagery Specialist", issued: "2026-11-28", validTo: "2028-11-30", status: "active" },
  { id: "VGIS-26-003", code: "y4r746rnp8", name: "Ejiro Fortune Abohwo", role: "Engineer", issued: "2026-11-28", validTo: "2028-11-30", status: "active" },
];

export const findStaffCardByCode = (code: string) => staffCards.find((c) => c.code === code.trim().toLowerCase());
