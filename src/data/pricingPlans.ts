import type { CoinPlan } from "@/components/ui/coin-plan-picker";

/**
 * Illustrative starting prices for the AM DEVS website.
 * Confirm these amounts and deliverables before publishing them as live offers.
 */
export const pricingPlans: CoinPlan[] = [
  {
    id: "starter",
    name: "Starter",
    price: 2000,
    metal: "bronze",
    description: "A clean, credible online presence for a new or growing business.",
    emblem: "M13.6 1.5 4 13.6h6.1L9 22.5l10.2-12.6h-6.4L13.6 1.5Z",
    cta: "Start with Starter",
    features: [
      "Up to 4 responsive pages",
      "Custom layout and visual styling",
      "Contact form and social links",
      "Basic on-page SEO setup",
      "Launch support and handover",
      "3-month support",
    ],
  },
  {
    id: "growth",
    name: "Growth",
    price: 3500,
    metal: "silver",
    badge: "Most popular",
    description: "A richer website designed to explain your offer and generate enquiries.",
    emblem: "M2 7.5l5.2 4.2L12 4l4.8 7.7L22 7.5l-2.3 12H4.3L2 7.5Z",
    cta: "Choose Growth",
    features: [
      "Up to 8 responsive pages",
      "Enquiry form and WhatsApp link",
      "SEO foundations and analytics setup",
      "Motion details and performance pass",
      "Two feedback rounds",
      "6-month support and Bug Fixes",
      "Basic Backend integration",
    ],
  },
  {
    id: "signature",
    name: "Signature",
    price: 7500,
    metal: "gold",
    description: "A more tailored digital experience for ambitious projects.",
    emblem: "M12 1.5c.7 5.8 4.7 9.8 10.5 10.5C16.7 12.7 12.7 16.7 12 22.5 11.3 16.7 7.3 12.7 1.5 12 7.3 11.3 11.3 7.3 12 1.5Z",
    cta: "Discuss Signature",
    features: [
      "Custom page count and structure",
      "Complete Backend integration and CMS setup",
      "Selected API or CMS integrations",
      "Advanced performance and SEO review",
      "Priority project communication",
      "Launch support and handover session",
      "12-month support and Bug Fixes",
    ],
  },
];
