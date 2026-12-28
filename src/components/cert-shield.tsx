import { useId } from "react";
import { BrainCircuit, Cloud, FileLock2, Radar, type LucideIcon } from "lucide-react";
import type { Certification } from "@/lib/certifications";

const icons: Record<Certification["domain"], LucideIcon> = {
  "security-operations": Radar,
  "information-protection": FileLock2,
  cloud: Cloud,
  ai: BrainCircuit,
};

/** Line-drawn shield with an icon for the certification's field (not Microsoft's badge artwork). */
export function CertShield({
  cert,
  expired,
  className,
}: {
  cert: Certification;
  expired: boolean;
  className: string;
}) {
  const gradient = useId();
  const Icon = icons[cert.domain];

  return (
    <svg
      viewBox="0 0 48 54"
      fill="none"
      aria-hidden
      className={`shrink-0 ${className} ${expired ? "opacity-50 grayscale" : ""}`}
    >
      <defs>
        <linearGradient id={gradient} x1="4" y1="2" x2="44" y2="52" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--color-crimson-bright)" />
          <stop offset="1" stopColor="var(--color-violet-bright)" />
        </linearGradient>
      </defs>
      <path
        d="M24 2 44 8.5V26c0 12.5-8.5 21.5-20 26C12.5 47.5 4 38.5 4 26V8.5Z"
        fill="var(--color-surface2)"
        stroke={`url(#${gradient})`}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <Icon x={14} y={15} width={20} height={20} strokeWidth={1.6} className="text-ink" />
    </svg>
  );
}
