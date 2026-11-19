import { GraduationCap } from "lucide-react";
import ScrollFadeIn from "./ScrollFadeIn";
import { education } from "@/data/education";

export default function EducationSection() {
  return (
    <section id="education" className="py-16 bg-white">
      <div className="container mx-auto px-4 max-w-4xl">
        <h2 className="text-2xl font-bold text-gray-900 section-heading mb-8">
          Education
        </h2>
        <div className="space-y-6">
          {education.map((entry, i) => (
            <ScrollFadeIn key={entry.school} delay={i * 100}>
              <div className="bg-gray-50 rounded-lg p-6 border-l-4 border-[#764ba2] shadow-[var(--shadow-box)] hover:shadow-[var(--shadow-box-hover)] hover:-translate-y-0.5 transition-all duration-300">
                <div className="flex items-start gap-3">
                  <GraduationCap
                    size={18}
                    className="text-[#764ba2] mt-0.5 shrink-0"
                  />
                  <div>
                    <h3 className="font-semibold text-gray-900">{entry.degree}</h3>
                    <p className="text-sm text-gray-500">
                      {entry.school} &mdash; Graduated {entry.graduationDate}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm text-gray-700">
                      <p><span className="font-semibold">GPA:</span> {entry.gpa}</p>
                      <p><span className="font-semibold">Honors:</span> {entry.honors}</p>
                    </div>
                  </div>
                </div>
              </div>
            </ScrollFadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
