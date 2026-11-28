import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { company } from "@/content/site";
import { findStaffCardByCode } from "@/content/staff";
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

export default async function VerifyPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const card = findStaffCardByCode(decodeURIComponent(code));
  const expired = card ? todayInLagos() > card.validTo : false;
  const valid = card && card.status === "active" && !expired;

  const verdict = !card
    ? { title: "Not recognised", tone: "bg-panel text-ink", text: "This link does not match any VGIS staff card. Please do not accept the card." }
    : valid
      ? { title: "Verified", tone: "bg-orange text-ink", text: `${card.name} is a current member of staff at ${company.legalName}.` }
      : { title: "No longer valid", tone: "bg-ink text-paper", text: `This card ${card.status === "revoked" ? "has been withdrawn" : "has expired"}. Please do not accept it.` };

  return (
    <>
      <PageHero eyebrow="Staff ID verification" title={verdict.title} lede="Scanned from a VGIS staff ID card." crumbs={[{ name: "Staff ID verification", path: `/v/${code}` }]} />
      <section className="wrap max-w-3xl py-16">
        <div className={`${verdict.tone} p-6 text-lg font-semibold`}>{verdict.text}</div>
        {card && (
          <div className="mt-8 flex flex-col gap-8 border-t border-line pt-8 sm:flex-row">
          <div className="relative aspect-[4/5] w-40 shrink-0 bg-panel">
            <Image src={`/staff/${card.code}.jpg`} alt={card.name} fill sizes="160px" className="object-cover" />
          </div>
          <dl className="grid flex-1 grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2">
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
          </div>
        )}
        <div className="mt-10 border-l-4 border-orange bg-panel p-5">
          <p className="font-semibold">Check the web address before you trust this page.</p>
          <p className="mt-1 text-muted">
            A genuine VGIS staff card only ever opens a page on <strong className="text-ink">3dvgis.com</strong>, with an address that
            starts <strong className="text-ink">https://3dvgis.com/v/</strong>. If the QR code opened any other website, or the photo
            here does not match the person holding the card, the card is counterfeit. Do not accept it.
          </p>
        </div>
        <p className="mt-8 text-muted">
          To report a lost card or a suspected fake, email{" "}
          <a className="link-underline" href={`mailto:${company.emails.primary}`}>{company.emails.primary}</a> or call us. You can also reach us through the{" "}
          <Link className="link-underline" href="/contact">contact page</Link>.
        </p>
      </section>
    </>
  );
}
