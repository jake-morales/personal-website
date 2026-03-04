export interface ExperienceEntry {
  title: string;
  company: string;
  period: string;
  bullets: string[];
}

export const experience: ExperienceEntry[] = [
  {
    title: "Mid-level Software Engineer",
    company: "Coinbase Inc.",
    period: "Jan 2022 – Present",
    bullets: [
      "Extracted 6 critical endpoints from a Rails monolith to Golang microservices and migrated 3 backend services from EC2 to Kubernetes, reducing infrastructure costs by 70%",
      "Developed an LLM-based document validation system for business onboarding, achieving 76% validation accuracy through iterative prompt optimization",
      "Eliminated a critical trading latency bottleneck by implementing write-through cache, reducing P99 latency from 150ms to 20ms",
    ],
  },
  {
    title: "Junior Software Engineer",
    company: "Coinbase Inc.",
    period: "Aug 2020 – Dec 2021",
    bullets: [
      "Led a 3-engineer team to collect identity verification data from 1.5 million German customers, ensuring regulatory compliance and uninterrupted trading",
      "Established service observability by building Datadog dashboards and monitors tracking latency, error rates, and resource utilization",
      "Maintained operational excellence through on-call rotations, incident triage, and post-mortem documentation",
    ],
  },
  {
    title: "Full Stack Developer",
    company: "Ruckbau",
    period: "Mar 2020 – Aug 2020",
    bullets: [
      "Built Amazon QuickSight Business Intelligence dashboards for wine distributor clients",
      "Developed a complete web application for locating nearby wine vendors",
    ],
  },
];
