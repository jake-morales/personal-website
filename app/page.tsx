import { Terminal, FolderOpen, Briefcase } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import ExperienceSection from "@/components/ExperienceSection";
import EducationSection from "@/components/EducationSection";
import ProjectsSection from "@/components/ProjectsSection";

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section
        className="bg-gradient-primary py-24 px-4"
        style={{ animation: "fadeInUp 0.8s ease-out" }}
      >
        <div className="container mx-auto max-w-4xl">
          <h1 className="text-5xl font-bold text-white mb-3 flex items-center gap-3 [text-shadow:0_2px_4px_rgba(0,0,0,0.2)]">
            <Terminal size={48} />
            Jake Morales
          </h1>
          <p className="text-2xl text-white/90 mb-4 font-medium">
            Software Engineer
          </p>
          <p className="text-white/80 mb-8 max-w-xl text-lg leading-relaxed">
            Building things for the web. Passionate about clean code and great
            user experiences.
          </p>
          <div className="flex gap-3 flex-wrap">
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-white text-white bg-transparent hover:bg-white hover:text-[#764ba2] transition-all hover:-translate-y-0.5"
            >
              <Link href="#projects">
                <FolderOpen size={18} className="mr-2" />
                View Projects
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              className="bg-white/20 text-white border border-white/30 hover:bg-white/30 transition-all hover:-translate-y-0.5 shadow-none"
            >
              <Link href="#experience">
                <Briefcase size={18} className="mr-2" />
                Experience
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <ExperienceSection />
      <EducationSection />
      <ProjectsSection />
    </>
  );
}
