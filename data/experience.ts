export interface ExperienceEntry {
  title?: string;
  company: string;
  period?: string;
  bullets?: string[];
}

export const workplaceLogos: Record<string, string> = {
  "Coinbase Inc.": "/images/coinbase_logo.jpeg",
  "Beltic": "/images/beltic_logo.jpeg",
  "University of Southern California": "/images/usc_logo.jpeg",
};

export const experience: ExperienceEntry[] = [
  {
    title: "Senior Full-Stack Engineer",
    company: "Beltic",
    period: "Sep 2026 - Oct 2026",
    bullets: [
      "Prototyped a developer platform and SDK giving AI agents governed access to e-commerce MCP servers",
      "Partnered with stakeholders to translate ambiguous ideas into clear, actionable product requirements",
    ],
  },
  {
    title: "Senior Full-Stack Engineer",
    company: "University of Southern California",
    period: "Jul 2026 - Sep 2026",
    bullets: [
      "Led a team of 2 engineers in development of a full-stack web application, owning all architecture decisions",
      "Designed PostgreSQL schemas, built backend APIs, and developed frontend using React and TypeScript",
      "Provisioned GCP infrastructure (Cloud Run, Cloud SQL, Cloud Storage, Cloud DNS)",
    ],
  },
  {
    title: "Mid-level Software Engineer",
    company: "Coinbase Inc.",
    period: "Jan 2022 - Feb 2026",
    bullets: [
      "Developed LLM-based document validation system for business onboarding; designed and optimized prompt and model configuration, achieving 94% validation accuracy through iterative offline analysis",
      "Maintained high-throughput Go services supporting millions of concurrent customers and handling approximately 60,000 requests per minute",
      "Standardized cloud infrastructure utilizing Terraform to ensure consistent and reproducible cloud environments",
      "Economized AWS infrastructure by 70% through the migration of three core services from standalone EC2 instances to a high-density Kubernetes environment",
      "Re-architected an internal Customer Risk Scoring engine using an event-driven Kafka architecture, accelerating high-risk user detection from 4 hours to 2 seconds",
    ],
  },
  {
    title: "Junior Software Engineer",
    company: "Coinbase Inc.",
    period: "Aug 2020 - Dec 2021",
    bullets: [
      "Assembled BI dashboards for stakeholders by designing ETL pipelines, configuring Airflow DAGs, and crafting complex SQL queries in Snowflake",
      "Improved P99 latency of a high-traffic endpoint from 150ms to 20ms using a write-through cache with Redis",
      "Applied observability best practices by tracking latency, errors and resource utilization in Datadog dashboards",
    ],
  },
];
