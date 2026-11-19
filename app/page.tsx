import type { CSSProperties } from "react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import ExperienceSection from "@/components/ExperienceSection";
import EducationSection from "@/components/EducationSection";
import CertificationsSection from "@/components/CertificationsSection";
import ProjectsSection from "@/components/ProjectsSection";
import HeroNetwork from "@/components/HeroNetwork";

const delay = (ms: number) => ({ "--hero-delay": `${ms}ms` }) as CSSProperties;

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="hero relative isolate flex min-h-[calc(100svh-4rem)] items-end overflow-hidden">
        <HeroNetwork className="absolute inset-0 -z-10 h-full w-full" />
        <div className="hero-scrim pointer-events-none absolute inset-0 -z-10" />

        <div className="container mx-auto px-5 pt-16 pb-12 sm:px-8 md:pb-16">
          <h1 className="hero-name text-white">
            <span className="hero-name-line">
              <span>Jake</span>
            </span>
            <span className="hero-name-line">
              <span style={delay(90)}>Morales</span>
            </span>
          </h1>

          <p
            className="hero-rise mt-6 font-display text-2xl font-medium text-white sm:text-3xl"
            style={delay(350)}
          >
            Full stack software engineer
          </p>
          <p
            className="hero-rise mt-3 max-w-xl text-base leading-relaxed text-white/70 sm:text-lg"
            style={delay(450)}
          >
            At Coinbase I&apos;ve moved Rails endpoints into Go services, taken
            P99 trading latency from 150ms to 20ms, and built LLM-backed
            onboarding tools.
          </p>

          <div className="hero-rise mt-8 flex flex-wrap gap-3" style={delay(550)}>
            <Button
              asChild
              size="lg"
              className="rounded-full bg-white px-6 text-[#0d0b21] hover:bg-white/85"
            >
              <Link href="#projects">View projects</Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="rounded-full border-white/30 bg-white/5 px-6 text-white backdrop-blur-sm hover:bg-white/15 hover:text-white"
            >
              <Link href="#experience">Experience</Link>
            </Button>
          </div>

          <p
            className="hero-hint hero-rise mt-8 text-sm text-white/45"
            style={delay(900)}
          >
            <span className="hero-hint-mouse">
              Move your cursor to join the network. Click to send a pulse.
            </span>
            <span className="hero-hint-touch">Tap anywhere to send a pulse.</span>
          </p>
        </div>
      </section>

      <ExperienceSection />
      <EducationSection />
      <CertificationsSection />
      <ProjectsSection />
    </>
  );
}
