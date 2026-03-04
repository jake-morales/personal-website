import { GraduationCap, Cloud, TrendingUp, ArrowLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "USC Volunteer Technical Staff | Jake Morales",
};

const techStack = ["Metabase", "PostgreSQL", "RStudio Server", "AWS EC2"];

export default function UscVolunteerPage() {
  return (
    <>
      {/* Hero */}
      <section className="bg-gradient-primary py-14 px-4">
        <div className="container mx-auto max-w-4xl">
          <h1 className="text-3xl font-bold text-white flex items-center gap-2 [text-shadow:0_2px_4px_rgba(0,0,0,0.2)]">
            <GraduationCap size={32} />
            USC Volunteer Technical Staff
          </h1>
          <p className="text-white/80 mt-2">
            USC Dornsife Mind &amp; Society Center &mdash; Sep 2024 – Feb 2025
          </p>
        </div>
      </section>

      {/* Screenshot */}
      <section className="container mx-auto px-4 max-w-4xl pt-10">
        <div className="rounded-lg overflow-hidden shadow-[var(--shadow-card)] bg-gray-100">
          <Image
            src="/images/usc_fountain.jpg"
            alt="USC campus fountain"
            width={1200}
            height={600}
            className="w-full object-cover"
          />
        </div>
      </section>

      {/* Overview */}
      <section className="container mx-auto px-4 max-w-4xl py-10">
        <h2 className="text-xl font-semibold text-gray-900 section-heading mb-5">
          Overview
        </h2>
        <p className="text-gray-700 leading-relaxed mb-4">
          Volunteered as technical staff for the{" "}
          <Link
            href="https://dornsife.usc.edu/mindandsociety/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#764ba2] underline underline-offset-2 hover:text-[#667eea] transition-colors"
          >
            USC Dornsife Mind &amp; Society Center
          </Link>
          , a research center focused on social and behavioral science. Provided
          infrastructure support to graduate students whose data analysis
          workflows were constrained by the limits of personal hardware.
        </p>
        <p className="text-gray-700 leading-relaxed">
          Set up self-hosted data tools and cloud compute resources to unblock
          research work that would otherwise have been impossible or impractical
          on standard laptops.
        </p>
      </section>

      {/* Details grid */}
      <section className="container mx-auto px-4 max-w-4xl pb-10 grid md:grid-cols-2 gap-10">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-3">
            Tech Stack
          </h3>
          <div className="flex flex-wrap gap-2">
            {techStack.map((t) => (
              <Badge
                key={t}
                className="bg-gradient-primary text-white border-0 font-medium"
              >
                {t}
              </Badge>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-3">
            Key Contributions
          </h3>
          <ul className="space-y-3">
            <li className="flex gap-2.5 text-sm text-gray-700">
              <TrendingUp
                size={18}
                className="text-blue-500 shrink-0 mt-0.5"
              />
              Enabled graduate students to perform data analysis and
              visualization by setting up Metabase connected to their Postgres
              database
            </li>
            <li className="flex gap-2.5 text-sm text-gray-700">
              <Cloud size={18} className="text-yellow-500 shrink-0 mt-0.5" />
              Deployed RStudio Server on a high-memory AWS EC2 instance,
              resolving memory constraints from resource-intensive R analyses
            </li>
          </ul>
        </div>
      </section>

      <section className="container mx-auto px-4 max-w-4xl pb-14">
        <Button asChild variant="secondary">
          <Link href="/">
            <ArrowLeft size={16} className="mr-2" />
            Back to Home
          </Link>
        </Button>
      </section>
    </>
  );
}
