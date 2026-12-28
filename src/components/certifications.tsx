"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CertShield } from "./cert-shield";
import { SectionHeading } from "./section-heading";
import { Reveal } from "./reveal";
import { certifications, certSlug, certStateLabel, getCertStatus } from "@/lib/certifications";
import { useNow } from "@/lib/use-now";

/** Home page preview: one tile per certification, each opening its card on /certifications. */
export function Certifications() {
  const now = useNow();

  return (
    <section id="certifications" className="mx-auto max-w-6xl scroll-mt-20 px-6 py-24">
      <SectionHeading num="05" label="Credentials" title="Certifications" />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {certifications.map((cert, i) => {
          const state = now === null ? null : getCertStatus(cert, now).state;
          const alert = state === "expired" || state === "expiring";
          return (
            <li key={cert.code}>
              <Reveal delay={i * 0.06} className="h-full">
                <Link
                  href={`/certifications#${certSlug(cert)}`}
                  className={`group flex h-full items-center gap-4 rounded-2xl border bg-surface/50 p-5 transition-all hover:-translate-y-1 active:translate-y-0 active:scale-[.98] lg:flex-col lg:items-start lg:gap-5 lg:p-6 ${
                    alert ? "border-crimson/30 hover:border-crimson/60" : "border-line hover:border-violet/50"
                  }`}
                >
                  <span className="flex items-start justify-between lg:w-full">
                    <CertShield cert={cert} expired={state === "expired"} className="h-[63px] w-14" />
                    <ArrowRight
                      aria-hidden
                      className="hidden h-4 w-4 text-dim transition-all group-hover:translate-x-1 group-hover:text-violet-bright lg:block"
                    />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-display text-xl font-bold tracking-tight text-ink">{cert.code}</span>
                    <span className="mt-1 block text-sm leading-snug text-muted">
                      {cert.name.replace(/ Associate$/, "")}
                    </span>
                    <span className="mt-3 block font-mono text-[11px] text-dim">
                      {cert.issuer} · {cert.level}
                    </span>
                    {alert && (
                      <span className="mt-1.5 block font-mono text-[11px] text-crimson-bright">
                        {certStateLabel[state]}
                      </span>
                    )}
                  </span>
                </Link>
              </Reveal>
            </li>
          );
        })}
      </ul>
      <Reveal>
        <Link
          href="/certifications"
          className="mt-10 inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-violet-bright transition-colors hover:text-crimson-bright"
        >
          View all certifications <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </Reveal>
    </section>
  );
}
