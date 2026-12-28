"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { BadgeCheck, ExternalLink, RefreshCw } from "lucide-react";
import { CertShield } from "./cert-shield";
import { Reveal } from "./reveal";
import {
  certifications,
  certSlug,
  certStateLabel,
  formatCertDate,
  getCertStatus,
  type Certification,
  type CertStatus,
} from "@/lib/certifications";
import { useNow } from "@/lib/use-now";

export function CertificationList() {
  const now = useNow();

  // The tile clicked on the home page arrives as #sc-200. CSS :target misses client-side navigation.
  const [selected, setSelected] = useState("");
  useEffect(() => {
    const read = () => setSelected(window.location.hash.slice(1));
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {certifications.map((cert, i) => (
        <Reveal key={cert.code} delay={(i % 2) * 0.1} className="h-full">
          <CertCard
            cert={cert}
            status={now === null ? null : getCertStatus(cert, now)}
            selected={selected === certSlug(cert)}
          />
        </Reveal>
      ))}
    </div>
  );
}

function CertCard({
  cert,
  status,
  selected,
}: {
  cert: Certification;
  status: CertStatus | null;
  selected: boolean;
}) {
  const alert = status?.state === "expired" || status?.state === "expiring";

  return (
    <article
      id={certSlug(cert)}
      className={`group relative flex h-full scroll-mt-28 flex-col overflow-hidden rounded-2xl border bg-surface/50 transition-all duration-300 ${
        alert
          ? "border-crimson/30 hover:border-crimson/60"
          : "border-line hover:border-violet/50 hover:shadow-[0_10px_30px_-10px_rgba(185,133,255,0.18)]"
      } ${selected ? "ring-1 ring-violet-bright" : ""}`}
    >
      <div aria-hidden className="cert-guilloche" />

      <div className="relative flex flex-1 flex-col p-6 sm:p-7">
        <div className="flex items-start gap-5 sm:gap-6">
          <CertShield
            cert={cert}
            expired={status?.state === "expired"}
            className="h-[72px] w-16 sm:h-[81px] sm:w-[72px]"
          />
          <div className="min-w-0 flex-1">
            <p className="font-mono text-[11px] uppercase tracking-[.16em] text-dim">{cert.issuer} Certified</p>
            <h2 className="mt-2 font-display text-xl font-bold leading-snug tracking-tight text-ink">{cert.name}</h2>
            <p className="mt-2 font-mono text-xs text-violet-bright">
              Exam {cert.code} · {cert.level}
            </p>
          </div>
        </div>

        <div className="mb-6 mt-6">
          <h3 className="font-mono text-[10px] uppercase tracking-[.16em] text-dim">Skills assessed</h3>
          <ul className="mt-3 space-y-2">
            {cert.skills.map((skill) => (
              <li key={skill} className="relative pl-5 text-sm leading-relaxed text-muted">
                <span aria-hidden className="absolute left-0 text-violet-bright">
                  ▹
                </span>
                {skill}
              </li>
            ))}
          </ul>
        </div>

        {status?.state === "expired" && <RecertifyingBanner />}

        <dl className="mt-auto grid grid-cols-2 gap-x-4 gap-y-4 border-t border-line pt-5 font-mono text-xs sm:grid-cols-3">
          <Detail label="Issued">
            <time dateTime={cert.earned}>{formatCertDate(cert.earned)}</time>
          </Detail>
          <Detail label={status?.state === "expired" ? "Expired" : "Valid until"}>
            {cert.expires ? <time dateTime={cert.expires}>{formatCertDate(cert.expires)}</time> : "No expiry"}
          </Detail>
          <Detail label="Credential ID" className="col-span-2 sm:col-span-1">
            {cert.credentialId}
          </Detail>
        </dl>

        <div className="mt-5 flex items-center justify-between gap-4">
          <span
            className={`inline-flex items-center gap-1.5 font-mono text-[11px] ${
              alert ? "text-crimson-bright" : "text-muted"
            }`}
          >
            {status && (
              <>
                {status.state === "expired" ? (
                  <RefreshCw aria-hidden className="h-3.5 w-3.5" />
                ) : (
                  <BadgeCheck aria-hidden className={`h-4 w-4 ${alert ? "" : "text-violet-bright"}`} />
                )}
                {certStateLabel[status.state]}
                {status.state === "expiring" && ` · ${status.days} ${status.days === 1 ? "day" : "days"} left`}
              </>
            )}
          </span>
          <a
            href={cert.verifyUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Verify ${cert.code} with ${cert.issuer}`}
            className="btn btn-outline btn-sm"
          >
            Verify <ExternalLink aria-hidden className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      <ValidityBar status={status} />
    </article>
  );
}

function Detail({ label, className = "", children }: { label: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={className}>
      <dt className="text-[10px] uppercase tracking-wider text-dim">{label}</dt>
      <dd className="mt-1 text-ink">{children}</dd>
    </div>
  );
}

/** Hairline along the card's bottom edge: the share of validity left. */
function ValidityBar({ status }: { status: CertStatus | null }) {
  const reduceMotion = useReducedMotion();
  if (status?.state === "expired") return null;
  const fill = !status ? 0 : status.state === "permanent" ? 1 : status.remaining;

  return (
    <div aria-hidden className="relative h-0.5 bg-line">
      {status && (
        <motion.div
          className={`h-full origin-left ${
            status.state === "expiring" ? "bg-crimson" : "bg-gradient-to-r from-crimson to-violet-bright"
          }`}
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: fill }}
          viewport={{ once: true }}
          transition={{ duration: reduceMotion ? 0 : 1.4, delay: reduceMotion ? 0 : 0.3, ease: [0.2, 0.7, 0.2, 1] }}
        />
      )}
    </div>
  );
}

function RecertifyingBanner() {
  return (
    <div className="relative mb-6 flex items-center gap-3 overflow-hidden rounded-lg border border-crimson/30 px-4 py-3">
      <div aria-hidden className="scan-stripes opacity-70" />
      <RefreshCw aria-hidden className="cert-icon-spin relative h-5 w-5 shrink-0 text-crimson-bright" />
      <div className="relative">
        <p className="font-mono text-xs font-semibold uppercase tracking-wider text-crimson-bright">Cert expired</p>
        <p className="mt-0.5 text-[13px] text-ink">In the process of being re-certified</p>
      </div>
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-0.5 bg-crimson/15">
        <div className="cert-progress h-full w-1/3 bg-gradient-to-r from-transparent via-crimson to-violet-bright" />
      </div>
    </div>
  );
}
