"use client";

import Link from "next/link";
import { useState } from "react";
import { Home, Code2, Menu, X } from "lucide-react";
import { projects } from "@/data/projects";

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const completedProjects = projects.filter((p) => p.status === "complete");

  return (
    <nav className="sticky top-0 z-50 bg-gradient-dark shadow-[0_2px_10px_rgba(0,0,0,0.3)]">
      <div className="container mx-auto px-4 flex items-center justify-between h-16">
        <Link href="/" className="text-white font-bold text-lg hover:text-white/80 transition-colors">
          Jake Morales
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-1">
          <Link
            href="/"
            className="flex items-center gap-1.5 text-white/90 hover:text-white hover:bg-white/10 px-3 py-2 rounded transition-colors text-sm"
          >
            <Home size={16} />
            Home
          </Link>

          {/* Projects dropdown */}
          <div className="relative group">
            <button className="flex items-center gap-1.5 text-white/90 hover:text-white hover:bg-white/10 px-3 py-2 rounded transition-colors text-sm">
              <Code2 size={16} />
              Projects
            </button>
            <div className="absolute right-0 top-full mt-1 w-56 bg-white rounded-lg shadow-lg border border-gray-100 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
              {completedProjects.map((p) => (
                <Link
                  key={p.slug}
                  href={`/${p.slug}`}
                  className="block px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 hover:text-purple-700 first:rounded-t-lg last:rounded-b-lg transition-colors"
                >
                  {p.title}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Mobile hamburger */}
        <button
          className="md:hidden text-white p-1"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-white/10 px-4 pb-4 pt-2 bg-gradient-dark">
          <Link
            href="/"
            className="flex items-center gap-2 text-white py-2.5 text-sm"
            onClick={() => setMobileOpen(false)}
          >
            <Home size={16} /> Home
          </Link>
          <div className="text-white/50 text-xs uppercase tracking-wider mt-2 mb-1 px-0">Projects</div>
          {projects.map((p) => (
            <Link
              key={p.slug}
              href={`/${p.slug}`}
              className="flex items-center gap-2 text-white/80 py-2 pl-3 text-sm"
              onClick={() => setMobileOpen(false)}
            >
              {p.title}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
}
