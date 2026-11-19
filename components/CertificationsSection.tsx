import { Award, ExternalLink } from "lucide-react";
import ScrollFadeIn from "./ScrollFadeIn";
import { certifications } from "@/data/certifications";

export default function CertificationsSection() {
  return (
    <section id="certifications" className="bg-gray-50 py-16">
      <div className="container mx-auto max-w-4xl px-4">
        <h2 className="section-heading mb-8 text-2xl font-bold text-gray-900">
          Certifications
        </h2>
        <div className="space-y-6">
          {certifications.map((entry, i) => (
            <ScrollFadeIn key={entry.name} delay={i * 100}>
              <div className="rounded-lg border-l-4 border-[#764ba2] bg-white p-6 shadow-[var(--shadow-box)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[var(--shadow-box-hover)]">
                <div className="flex items-start gap-3">
                  <Award size={18} className="mt-0.5 shrink-0 text-[#764ba2]" />
                  <div>
                    <h3 className="font-semibold text-gray-900">{entry.name}</h3>
                    <p className="text-sm text-gray-500">
                      {entry.issuer} &mdash; Earned {entry.earnedDate}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-gray-700">
                      {entry.description}
                    </p>
                    <a
                      href={entry.badgeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-[#764ba2] underline-offset-4 hover:underline focus-visible:underline"
                    >
                      View badge <ExternalLink size={14} aria-hidden="true" />
                    </a>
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
