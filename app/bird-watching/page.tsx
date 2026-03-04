import { Bird, HardHat, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Bird Watching Mobile App | Jake Morales",
};

export default function BirdWatchingPage() {
  return (
    <>
      <section className="bg-gradient-primary py-14 px-4">
        <div className="container mx-auto max-w-4xl">
          <h1 className="text-3xl font-bold text-white flex items-center gap-2 [text-shadow:0_2px_4px_rgba(0,0,0,0.2)]">
            <Bird size={32} />
            Bird Watching Mobile App
          </h1>
          <p className="text-white/80 mt-2">
            A personal app for logging and identifying bird sightings
          </p>
        </div>
      </section>

      <section className="container mx-auto px-4 max-w-4xl py-20 text-center">
        <HardHat size={48} className="text-gray-400 mx-auto mb-4" />
        <h2 className="text-2xl font-semibold text-gray-700 mb-2">
          Coming Soon
        </h2>
        <p className="text-gray-500">
          This project is currently under development. Check back soon for
          updates!
        </p>
      </section>

      <section className="container mx-auto px-4 max-w-4xl pb-14 flex justify-center">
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
