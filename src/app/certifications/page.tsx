import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { CertificationList } from "@/components/certification-list";
import { Reveal } from "@/components/reveal";

export const metadata: Metadata = {
  title: "Certifications",
  description:
    "Cybersecurity, cloud and AI certifications held by Omswaroop T M — skills assessed, validity and verification links.",
  alternates: { canonical: "/certifications" },
  openGraph: {
    title: "Certifications — Omswaroop T M",
    description: "Cybersecurity, cloud and AI certifications, each verifiable online.",
    url: "/certifications",
  },
};

export default function CertificationsIndex() {
  return (
    <div className="mx-auto max-w-6xl px-6 pb-24 pt-32">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-muted transition-colors hover:text-ink mb-8"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
      </Link>
      <Reveal>
        <div className="mb-12">
          <div className="font-mono text-[11px] uppercase tracking-[.2em] text-dim">Credentials</div>
          <h1 className="mt-2 font-display text-4xl font-bold tracking-tight sm:text-5xl">Certifications</h1>
          <p className="mt-4 max-w-2xl text-muted">
            Industry certifications across cybersecurity, cloud and AI — each with the skills it assesses and a
            link to verify it.
          </p>
        </div>
      </Reveal>
      <CertificationList />
    </div>
  );
}
