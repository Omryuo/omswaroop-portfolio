import { certifications } from "./certifications";

export const site = {
  name: "Omswaroop T M",
  short: "Om",
  role: "Cyber MDR Analyst @ KPMG",
  // TODO: change to your real hosted URL (e.g. https://omswaroop.dev)
  url: "https://omswaroop.vercel.app",
  description:
    "SOC & Detection Engineering meets AI/ML security research. Cyber MDR Analyst in Advisory at KPMG Global Services, B.Tech CSE graduate, IEEE-published author.",
  email: "omryuo414@gmail.com",
  phone: "+91 9141017664",
  location: "Bengaluru, India",
  github: "https://github.com/Omryuo",
  linkedin: "https://www.linkedin.com/in/omee-414-/",
  resume: "/Omswaroop_TM_Resume.pdf",
  // Contact form ID from formspree.io (public, not a secret). The env var overrides it.
  formspreeId: process.env.NEXT_PUBLIC_FORMSPREE_ID || "myejojeq",
} as const;

export const keywords = [
  "Omswaroop T M",
  "cybersecurity",
  "SOC",
  "MDR",
  "detection engineering",
  "SIEM",
  "Splunk",
  "Wazuh",
  "AI security",
  "machine learning",
  "vision transformers",
  "knowledge distillation",
  "IEEE",
  "Bengaluru",
  "portfolio",
];

export const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  alternateName: site.short,
  jobTitle: "Cyber MDR Analyst",
  worksFor: { "@type": "Organization", name: "KPMG Global Services" },
  url: site.url,
  email: `mailto:${site.email}`,
  telephone: site.phone.replace(/\s/g, ""),
  address: {
    "@type": "PostalAddress",
    addressLocality: "Bengaluru",
    addressCountry: "IN",
  },
  alumniOf: {
    "@type": "CollegeOrUniversity",
    name: "Jain University, Bengaluru",
  },
  knowsAbout: [
    "Security Operations",
    "Detection Engineering",
    "SIEM",
    "Machine Learning",
    "Vision Transformers",
    "Knowledge Distillation",
  ],
  hasCredential: certifications.map((c) => ({
    "@type": "EducationalOccupationalCredential",
    name: `${c.issuer} Certified: ${c.name}`,
    credentialCategory: "certification",
    recognizedBy: { "@type": "Organization", name: c.issuer },
    dateCreated: c.earned,
    ...(c.expires && { expires: c.expires }),
    url: c.verifyUrl,
  })),
  sameAs: [site.github, site.linkedin],
};
