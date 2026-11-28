import type { Metadata } from "next";
import Link from "next/link";
import { company } from "@/content/site";
import { findStaffCard } from "@/content/staff";
import { PageHero } from "@/components/blocks";

// Always evaluated on request, so a card shows as expired the day after its end date.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Staff ID verification",
  description: "Check that a VGIS staff ID card is genuine and current.",
  robots: { index: false, follow: false },
};

const formatDate = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Lagos" });

function todayInLagos() {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Lagos" }); // YYYY-MM-DD
}

export default async function VerifyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const card = findStaffCard(decodeURIComponent(id));
  const expired = card ? todayInLagos() > card.validTo : false;
  const valid = card && card.status === "active" && !expired;

  const verdict = !card
    ? { title: "Not recognised", tone: "bg-panel text-ink", text: `There is no VGIS staff card with the ID ${decodeURIComponent(id)}.` }
    : valid
      ? { title: "Verified", tone: "bg-orange text-ink", text: `${card.name} is a current member of staff at ${company.legalName}.` }
      : { title: "No longer valid", tone: "bg-ink text-paper", text: `This card ${card.status === "revoked" ? "has been withdrawn" : "has expired"}. Please do not accept it.` };

  return (
    <>
      <PageHero eyebrow="Staff ID verification" title={verdict.title} lede="Scanned from a VGIS staff ID card." crumbs={[{ name: "Staff ID verification", path: `/verify/${id}` }]} />
      <section className="wrap max-w-3xl py-16">
        <div className={`${verdict.tone} p-6 text-lg font-semibold`}>{verdict.text}</div>
        {card && (
          <dl className="mt-8 grid grid-cols-1 gap-x-8 gap-y-5 border-t border-line pt-8 sm:grid-cols-2">
            <div>
              <dt className="eyebrow">Name</dt>
              <dd className="mt-1 text-xl">{card.name}</dd>
            </div>
            <div>
              <dt className="eyebrow">Role</dt>
              <dd className="mt-1 text-xl">{card.role}</dd>
            </div>
            <div>
              <dt className="eyebrow">Staff ID</dt>
              <dd className="mt-1 text-xl">{card.id}</dd>
            </div>
            <div>
              <dt className="eyebrow">Valid to</dt>
              <dd className="mt-1 text-xl">{formatDate(card.validTo)}</dd>
            </div>
          </dl>
        )}
        <p className="mt-10 text-muted">
          To report a lost card or a suspected fake, email{" "}
          <a className="link-underline" href={`mailto:${company.emails.primary}`}>{company.emails.primary}</a> or call us. You can also reach us through the{" "}
          <Link className="link-underline" href="/contact">contact page</Link>.
        </p>
      </section>
    </>
  );
}
