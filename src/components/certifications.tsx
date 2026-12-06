import { BadgeCheck, ExternalLink } from "lucide-react";
import { SectionHeading } from "./section-heading";
import { Reveal } from "./reveal";
import { certifications } from "@/lib/data";

export function Certifications() {
  return (
    <section id="certifications" className="mx-auto max-w-6xl scroll-mt-20 px-6 py-24">
      <SectionHeading num="05" label="Credentials" title="Certifications" />
      <div className="grid gap-6 sm:grid-cols-2">
        {certifications.map((c, i) => {
          const accent = c.accent === "crimson" ? "text-crimson-bright" : "text-violet-bright";
          const hoverBorder = c.accent === "crimson" ? "hover:border-crimson" : "hover:border-violet-bright";
          return (
            <Reveal key={c.code} delay={i * 0.08}>
              <article
                className={`group flex h-full flex-col rounded-xl border border-line2 bg-surface p-6 transition-colors ${hoverBorder}`}
              >
                <div className="flex items-start justify-between gap-4">
                  <span className={`grid h-11 w-11 place-items-center rounded-lg border border-line2 bg-bg ${accent}`}>
                    <BadgeCheck className="h-5 w-5" />
                  </span>
                  <span className={`font-mono text-sm font-semibold tracking-wider ${accent}`}>{c.code}</span>
                </div>

                <h3 className="mt-5 font-display text-xl font-semibold leading-snug tracking-tight">{c.name}</h3>
                <p className="mt-1 font-mono text-[11px] uppercase tracking-[.16em] text-dim">
                  {c.issuer} · {c.level}
                </p>

                <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-line pt-5 font-mono text-[12px]">
                  <div>
                    <dt className="uppercase tracking-wider text-dim">Earned</dt>
                    <dd className="mt-1 text-muted">
                      <time dateTime={c.earnedISO}>{c.earned}</time>
                    </dd>
                  </div>
                  <div>
                    <dt className="uppercase tracking-wider text-dim">Credential ID</dt>
                    <dd className="mt-1 break-all text-muted">{c.credentialId}</dd>
                  </div>
                </dl>

                <a
                  href={c.verifyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 inline-flex items-center gap-1.5 self-start font-mono text-xs uppercase tracking-wider text-muted transition-colors hover:text-ink"
                >
                  Verify on Microsoft Learn <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </article>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
