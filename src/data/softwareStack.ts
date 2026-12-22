import {
  Box,
  Braces,
  Code2,
  Database,
  GitBranch,
  Layers,
  Monitor,
  Palette,
  Rocket,
  ShoppingCart,
  Smartphone,
  Sparkles,
  Terminal,
  type LucideIcon,
} from "lucide-react";

export interface SoftwareTool {
  id: string;
  name: string;
  category: string;
  description: string;
  tag: string;
  icon: LucideIcon;
  accent: "blue" | "violet" | "cyan" | "orange" | "green";
}

export interface SoftwareProject {
  id: string;
  label: string;
  number: string;
  name: string;
  headline: string;
  description: string;
  toolIds: string[];
  deliverable: string;
}

export const softwareTools: SoftwareTool[] = [
  {
    id: "react",
    name: "React",
    category: "Frontend",
    description: "Component-driven interfaces that feel fast and intuitive.",
    tag: "UI library",
    icon: Code2,
    accent: "cyan",
  },
  {
    id: "typescript",
    name: "TypeScript",
    category: "Frontend",
    description: "Reliable, maintainable code with clear types.",
    tag: "Language",
    icon: Braces,
    accent: "blue",
  },
  {
    id: "tailwind",
    name: "Tailwind CSS",
    category: "Frontend",
    description: "Responsive visual systems built with utility-first styling.",
    tag: "Styling",
    icon: Palette,
    accent: "cyan",
  },
  {
    id: "motion",
    name: "Motion",
    category: "Experience",
    description: "Purposeful transitions and micro-interactions.",
    tag: "Animation",
    icon: Sparkles,
    accent: "violet",
  },
  {
    id: "three",
    name: "Three.js",
    category: "Experience",
    description: "Immersive 3D scenes and WebGL-powered visuals.",
    tag: "3D engine",
    icon: Box,
    accent: "orange",
  },
  {
    id: "r3f",
    name: "React Three Fiber",
    category: "Experience",
    description: "A declarative React workflow for 3D experiences.",
    tag: "3D framework",
    icon: Layers,
    accent: "violet",
  },
  {
    id: "figma",
    name: "Figma",
    category: "Design",
    description: "From early concepts to polished interface systems.",
    tag: "Interface design",
    icon: Palette,
    accent: "orange",
  },
  {
    id: "node",
    name: "Node.js",
    category: "Backend",
    description: "Server-side logic and APIs when your product needs them.",
    tag: "Runtime",
    icon: Terminal,
    accent: "green",
  },
  {
    id: "database",
    name: "Database",
    category: "Backend",
    description: "Structured data storage and application workflows.",
    tag: "Data layer",
    icon: Database,
    accent: "blue",
  },
  {
    id: "git",
    name: "Git",
    category: "Workflow",
    description: "Version control that keeps development organized.",
    tag: "Collaboration",
    icon: GitBranch,
    accent: "orange",
  },
  {
    id: "vite",
    name: "Vite",
    category: "Workflow",
    description: "A fast development environment and optimized builds.",
    tag: "Build tool",
    icon: Rocket,
    accent: "violet",
  },
  {
    id: "mobile",
    name: "Mobile UI",
    category: "Interface",
    description: "Thoughtful layouts for small screens and touch input.",
    tag: "Responsive design",
    icon: Smartphone,
    accent: "cyan",
  },
  {
    id: "commerce",
    name: "Commerce UX",
    category: "Interface",
    description: "Clear product discovery, carts and conversion flows.",
    tag: "E-commerce",
    icon: ShoppingCart,
    accent: "green",
  },
  {
    id: "web",
    name: "Web platforms",
    category: "Interface",
    description: "Flexible page systems for growing businesses.",
    tag: "Web development",
    icon: Monitor,
    accent: "blue",
  },
];

export const softwareProjects: SoftwareProject[] = [
  {
    id: "all",
    label: "All technologies",
    number: "00",
    name: "Complete toolkit",
    headline: "The right tools. For the right build.",
    description:
      "Explore the technologies and creative tools we combine to build distinctive digital products.",
    toolIds: softwareTools.map((tool) => tool.id),
    deliverable: "A considered digital foundation",
  },
  {
    id: "business",
    label: "Business website",
    number: "01",
    name: "Business website",
    headline: "Turn your first impression into your best one.",
    description:
      "A focused, responsive website that explains what you do, builds trust and makes it easy for customers to take the next step.",
    toolIds: ["react", "typescript", "tailwind", "motion", "figma", "vite", "web", "mobile"],
    deliverable: "A polished, responsive business website",
  },
  {
    id: "ecommerce",
    label: "E-commerce",
    number: "02",
    name: "E-commerce experience",
    headline: "Make every product interaction count.",
    description:
      "A clear shopping journey with engaging product pages, intuitive navigation and a responsive storefront.",
    toolIds: ["react", "typescript", "tailwind", "motion", "node", "database", "commerce", "mobile"],
    deliverable: "A conversion-minded online storefront",
  },
  {
    id: "portfolio",
    label: "Portfolio",
    number: "03",
    name: "Personal portfolio",
    headline: "Give your work a place to stand out.",
    description:
      "A memorable portfolio that presents your story, projects and capabilities with a consistent visual identity.",
    toolIds: ["react", "typescript", "tailwind", "motion", "figma", "vite", "web"],
    deliverable: "A distinctive personal portfolio",
  },
  {
    id: "3d",
    label: "3D experience",
    number: "04",
    name: "Immersive 3D experience",
    headline: "Bring your digital world to life.",
    description:
      "Interactive motion and real-time 3D visuals designed to make a brand or product feel unforgettable.",
    toolIds: ["react", "typescript", "three", "r3f", "motion", "tailwind", "vite"],
    deliverable: "An immersive, interactive web experience",
  },
  {
    id: "landing",
    label: "Landing page",
    number: "05",
    name: "Campaign landing page",
    headline: "One clear message. One compelling action.",
    description:
      "A fast, focused landing page that communicates value quickly and guides visitors toward a single goal.",
    toolIds: ["react", "typescript", "tailwind", "motion", "figma", "vite", "web"],
    deliverable: "A high-impact campaign landing page",
  },
  {
    id: "mobile",
    label: "Mobile UI",
    number: "06",
    name: "Mobile-first interface",
    headline: "A better experience in every hand.",
    description:
      "A mobile-first interface with clear hierarchy, accessible controls and layouts that adapt naturally to every screen.",
    toolIds: ["react", "typescript", "tailwind", "figma", "mobile", "motion"],
    deliverable: "A responsive mobile-first interface",
  },
];
