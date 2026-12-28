export type Certification = {
  code: string;
  name: string;
  issuer: string;
  level: string;
  /** Picks the emblem icon. */
  domain: "security-operations" | "information-protection" | "cloud" | "ai";
  /** Date printed on the certificate, YYYY-MM-DD. */
  earned: string;
  /** Leave out for certifications that never expire. After a renewal, just update this date. */
  expires?: string;
  credentialId: string;
  verifyUrl: string;
  /** Based on the skills the issuer lists on the credential page. */
  skills: string[];
};

// Ordered by relevance to security roles, strongest first (not by date).
export const certifications: Certification[] = [
  {
    code: "SC-200",
    name: "Security Operations Analyst Associate",
    issuer: "Microsoft",
    level: "Associate",
    domain: "security-operations",
    earned: "2026-12-10",
    expires: "2027-12-11",
    credentialId: "501B883443328B06",
    verifyUrl: "https://learn.microsoft.com/en-us/users/omswarooptm-7969/credentials/501b883443328b06",
    skills: [
      "Manage a security operations environment",
      "Respond to security incidents",
      "Perform threat hunting",
    ],
  },
  {
    code: "SC-401",
    name: "Information Security Administrator Associate",
    issuer: "Microsoft",
    level: "Associate",
    domain: "information-protection",
    earned: "2026-12-21",
    expires: "2027-12-22",
    credentialId: "EB6D72BEBF84E501",
    verifyUrl: "https://learn.microsoft.com/en-us/users/omswarooptm-7969/credentials/eb6d72bebf84e501",
    skills: [
      "Implement information protection",
      "Implement data loss prevention and retention",
      "Manage risks, alerts, and activities",
    ],
  },
  {
    code: "AZ-900",
    name: "Azure Fundamentals",
    issuer: "Microsoft",
    level: "Fundamentals",
    domain: "cloud",
    earned: "2026-11-26",
    credentialId: "B361F98D47BBF05C",
    verifyUrl: "https://learn.microsoft.com/en-us/users/omswarooptm-7969/credentials/b361f98d47bbf05c",
    skills: [
      "Describe cloud concepts",
      "Describe Azure architecture and services",
      "Describe Azure management and governance",
    ],
  },
  {
    code: "AI-901",
    name: "Azure AI Fundamentals",
    issuer: "Microsoft",
    level: "Fundamentals",
    domain: "ai",
    earned: "2026-11-19",
    credentialId: "32537EE5B398782E",
    verifyUrl: "https://learn.microsoft.com/en-us/users/omswarooptm-7969/credentials/32537ee5b398782e",
    skills: [
      "Identify AI concepts and capabilities",
      "Describe AI solutions with Microsoft Foundry",
    ],
  },
];

/** Anchor of a certification on /certifications: "SC-200" → "sc-200". */
export const certSlug = (cert: Certification) => cert.code.toLowerCase();

const DAY = 86_400_000;
/** Below this many days left, a card switches to "Renewal due". */
const EXPIRING_SOON_DAYS = 60;

export type CertStatus =
  | { state: "permanent" }
  | { state: "expired" }
  | {
      state: "active" | "expiring";
      /** Share of the validity period still left, 0 to 1. */
      remaining: number;
      days: number;
    };

export const certStateLabel: Record<CertStatus["state"], string> = {
  permanent: "Active",
  active: "Active",
  expiring: "Renewal due",
  expired: "Expired",
};

/** A certification counts as valid through the end (UTC) of its expiry date. */
export function getCertStatus(cert: Certification, now: number): CertStatus {
  if (!cert.expires) return { state: "permanent" };

  const end = Date.parse(cert.expires) + DAY;
  const left = end - now;
  if (left <= 0) return { state: "expired" };

  const days = Math.floor(left / DAY);

  return {
    state: days < EXPIRING_SOON_DAYS ? "expiring" : "active",
    remaining: Math.min(1, left / (end - Date.parse(cert.earned))),
    days,
  };
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2027-12-11" → "11 Dec 2027" (no Date object, so no timezone shift). */
export function formatCertDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}
