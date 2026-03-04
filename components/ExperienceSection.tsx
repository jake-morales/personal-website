import { Building2 } from "lucide-react";
import ScrollFadeIn from "./ScrollFadeIn";
import { experience } from "@/data/experience";

export default function ExperienceSection() {
  return (
    <section id="experience" className="py-16 bg-gray-50">
      <div className="container mx-auto px-4 max-w-4xl">
        <h2 className="text-2xl font-bold text-gray-900 section-heading mb-8">
          Work Experience
        </h2>
        <div className="space-y-6">
          {experience.map((entry, i) => (
            <ScrollFadeIn key={entry.company + entry.period} delay={i * 100}>
              <div className="bg-white rounded-lg p-6 border-l-4 border-[#764ba2] shadow-[var(--shadow-box)] hover:shadow-[var(--shadow-box-hover)] hover:-translate-y-0.5 transition-all duration-300">
                <div className="flex items-start gap-3 mb-1">
                  <Building2
                    size={18}
                    className="text-[#764ba2] mt-0.5 shrink-0"
                  />
                  <div>
                    <h3 className="font-semibold text-gray-900">{entry.title}</h3>
                    <p className="text-sm text-gray-500">
                      {entry.company} &mdash; {entry.period}
                    </p>
                  </div>
                </div>
                <ul className="mt-3 space-y-1.5 pl-7">
                  {entry.bullets.map((b) => (
                    <li
                      key={b}
                      className="text-sm text-gray-700 list-disc marker:text-[#764ba2]"
                    >
                      {b}
                    </li>
                  ))}
                </ul>
              </div>
            </ScrollFadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
