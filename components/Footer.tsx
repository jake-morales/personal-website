import { Github, Linkedin } from "lucide-react";
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-gradient-dark text-gray-300 py-12 text-center">
      <div className="flex justify-center gap-6 mb-4">
        <Link
          href="https://github.com/jake-morales"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="GitHub"
          className="text-gray-300 hover:text-white hover:-translate-y-1 transition-all duration-200"
        >
          <Github size={24} />
        </Link>
        <Link
          href="https://linkedin.com/in/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="LinkedIn"
          className="text-gray-300 hover:text-white hover:-translate-y-1 transition-all duration-200"
        >
          <Linkedin size={24} />
        </Link>
      </div>
      <p className="text-sm text-gray-400">&copy; 2026 Jake Morales. All rights reserved.</p>
    </footer>
  );
}
