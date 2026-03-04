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
    slug: "usc-volunteer",
    title: "USC Volunteer Technical Staff",
    subtitle: "USC Dornsife Mind & Society Center",
    description:
      "Set up data infrastructure for graduate researchers, including Metabase dashboards and a cloud-hosted RStudio Server on AWS.",
    image: "/images/usc_msc.jpg",
    status: "complete",
  },
  {
    slug: "matcha-guide",
    title: "Matcha Interactive Guide",
    subtitle: "An interactive guide to the world of matcha",
    description: "Currently under development.",
    image: "https://placehold.co/600x338/667eea/ffffff?text=Matcha+Guide",
    status: "coming-soon",
  },
  {
    slug: "bird-watching",
    title: "Bird Watching Mobile App",
    subtitle: "A personal app for logging and identifying bird sightings",
    description: "Currently under development.",
    image: "https://placehold.co/600x338/764ba2/ffffff?text=Bird+Watching+App",
    status: "coming-soon",
  },
];
