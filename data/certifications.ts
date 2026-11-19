export interface CertificationEntry {
  name: string;
  issuer: string;
  earnedDate: string;
  description: string;
  badgeUrl: string;
}

export const certifications: CertificationEntry[] = [
  {
    name: "AWS Certified Developer - Associate",
    issuer: "Amazon Web Services",
    earnedDate: "Jun 2026",
    description:
      "Demonstrated proficiency in developing, testing, deploying, and debugging AWS cloud-based applications.",
    badgeUrl:
      "https://www.credly.com/badges/69aa371b-cba8-4904-8ecf-fc33dc1e48aa",
  },
];
