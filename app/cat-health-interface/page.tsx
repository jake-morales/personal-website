import { ArrowLeft, Github, Smartphone, Server, Cloud } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Cat Health Interface | Jake Morales",
};

const repoUrl = "https://github.com/jake-morales/cat-health-interface";

const techStack = [
  "React Native",
  "Expo",
  "React Router",
  "TypeScript",
  "Python",
  "FastAPI",
  "PostgreSQL",
  "AWS EC2",
  "AWS RDS",
  "AWS CodeDeploy",
];

export default function CatHealthInterfacePage() {
  return (
    <>
      {/* Hero */}
      <section className="bg-gradient-dark py-14 px-4">
        <div className="container mx-auto max-w-4xl">
          <h1 className="font-display text-4xl font-bold tracking-tight text-white">
            Cat Health Interface
          </h1>
          <p className="text-white/70 mt-2">
            A full stack app for tracking a cat&apos;s care
          </p>
          <Button
            asChild
            size="sm"
            className="mt-6 rounded-full bg-white text-[#0d0b21] hover:bg-white/85"
          >
            <Link href={repoUrl} target="_blank" rel="noopener noreferrer">
              <Github size={16} className="mr-1.5" />
              View on GitHub
            </Link>
          </Button>
        </div>
      </section>

      {/* Architecture */}
      <section className="container mx-auto px-4 max-w-4xl pt-10">
        <div className="rounded-lg overflow-hidden shadow-[var(--shadow-card)]">
          <Image
            src="/images/cat-health-interface.svg"
            alt="Architecture: mobile and web clients call a FastAPI service on AWS, which stores data in PostgreSQL"
            width={1200}
            height={675}
            className="w-full"
          />
        </div>
      </section>

      {/* Overview */}
      <section className="container mx-auto px-4 max-w-4xl py-10">
        <h2 className="text-xl font-semibold text-gray-900 section-heading mb-5">
          Overview
        </h2>
        <p className="text-gray-700 leading-relaxed mb-4">
          Cat Health Interface (CHI) helps owners stay on top of their
          cat&apos;s care. Owners log day-to-day habits such as feedings,
          weight and litter box data, so changes are easy to spot.
        </p>
        <p className="text-gray-700 leading-relaxed">
          The app has two clients, a React Native mobile app and a React web
          app, both talking to one Python API. I built every layer, from the UI
          to the database and the AWS deployment pipeline.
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
            How it&apos;s built
          </h3>
          <ul className="space-y-3">
            <li className="flex gap-2.5 text-sm text-gray-700">
              <Smartphone
                size={18}
                className="text-[#667eea] shrink-0 mt-0.5"
              />
              Mobile app in React Native with Expo Router, plus a web client
              built with React Router 7 and Tailwind CSS
            </li>
            <li className="flex gap-2.5 text-sm text-gray-700">
              <Server size={18} className="text-[#764ba2] shrink-0 mt-0.5" />
              FastAPI backend with JWT authentication, storing data in
              PostgreSQL
            </li>
            <li className="flex gap-2.5 text-sm text-gray-700">
              <Cloud size={18} className="text-[#f5576c] shrink-0 mt-0.5" />
              Backend deployed to AWS EC2 through CodeDeploy, with config loaded
              from Parameter Store and the database on RDS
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
