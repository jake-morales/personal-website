export interface Project {
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  status: "complete" | "coming-soon";
}

export const projects: Project[] = [
  {
    slug: "cat-health-interface",
    title: "Cat Health Interface",
    subtitle: "Full stack app for tracking a cat's care",
    description:
      "Log feedings, weight and litter box data from a React Native app or a React web app, backed by a FastAPI service and PostgreSQL on AWS.",
    image: "/images/cat-health-interface.svg",
    status: "complete",
  },
];
