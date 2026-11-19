import { Building2 } from "lucide-react";
import Image from "next/image";
import ScrollFadeIn from "./ScrollFadeIn";
import { experience, workplaceLogos } from "@/data/experience";

export default function ExperienceSection() {
  return (
    <section id="experience" className="py-16 bg-gray-50">
      <div className="container mx-auto px-4 max-w-4xl">
        <h2 className="text-2xl font-bold text-gray-900 section-heading mb-8">
          Work Experience
        </h2>
        <div className="space-y-6">
          {experience.map((entry, i) => (
            <ScrollFadeIn key={entry.company + (entry.period ?? "")} delay={i * 100}>
              <div className="bg-white rounded-lg p-6 border-l-4 border-[#764ba2] shadow-[var(--shadow-box)] hover:shadow-[var(--shadow-box-hover)] hover:-translate-y-0.5 transition-all duration-300">
                <div className="grid grid-cols-[2.5rem_minmax(0,1fr)] items-start gap-x-4">
                  {workplaceLogos[entry.company] ? (
                    <Image
                      src={workplaceLogos[entry.company]}
                      alt={`${entry.company} logo`}
                      width={40}
                      height={40}
                      className="size-10 shrink-0 rounded-md object-cover"
                    />
                  ) : (
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-gray-50">
                      <Building2 size={18} className="text-[#764ba2]" />
                    </span>
                  )}
                  <div className="min-w-0">
                    <h3 className="font-semibold text-gray-900">{entry.company}</h3>
                    {(entry.title || entry.period) && (
                      <p className="text-sm text-gray-500">
                        {entry.title}
                        {entry.title && entry.period && <> &mdash; </>}
                        {entry.period}
                      </p>
                    )}
                  </div>
                  {entry.bullets && (
                    <ul className="col-span-2 mt-4 space-y-2 pl-5 sm:col-span-1 sm:col-start-2 sm:pl-0">
                      {entry.bullets.map((b) => (
                        <li
                          key={b}
                          className="list-disc text-sm leading-relaxed text-gray-700 marker:text-[#764ba2]"
                        >
                          {b}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </ScrollFadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
