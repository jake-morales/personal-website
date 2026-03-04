import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/data/projects";

export default function ProjectCard({ project }: { project: Project }) {
  return (
    <Card className="overflow-hidden shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-card-hover)] hover:-translate-y-1.5 transition-all duration-300 group flex flex-col">
      <div className="overflow-hidden aspect-video bg-gray-100">
        <Image
          src={project.image}
          alt={project.title}
          width={600}
          height={338}
          className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-400"
        />
      </div>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">{project.title}</CardTitle>
        <p className="text-sm text-muted-foreground">{project.subtitle}</p>
      </CardHeader>
      <CardContent className="flex-1">
        <p className="text-sm text-gray-600">{project.description}</p>
      </CardContent>
      <CardFooter>
        <Button
          asChild
          variant="ghost"
          size="sm"
          className="hover:bg-[#764ba2] hover:text-white transition-colors"
        >
          <Link href={`/${project.slug}`}>
            <ArrowRight size={16} className="mr-1" />
            Read More
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
