import { useEffect, useLayoutEffect } from "react";

type RevealStyle = "up" | "left" | "right" | "scale";

/** [selector, animation style, stagger between siblings in ms]. Parents come before children. */
const TARGETS: Array<[string, RevealStyle, number]> = [
  // Intro
  [".sw-intro-section .sw-section-label", "left", 0],
  [".sw-intro-content", "up", 0],
  [".sw-capability-row > div", "up", 120],

  // Workbench
  [".sw-section-heading", "up", 0],
  [".sw-project-picker", "up", 0],
  [".sw-project-summary", "up", 0],
  [".sw-tools-header", "up", 0],
  [".sw-tech-dock-panel", "scale", 0],
  [".sw-workbench-footnote", "up", 0],

  // Pricing
  [".sw-pricing-section > .sw-section-label", "left", 0],
  [".sw-pricing-copy", "left", 0],
  [".sw-pricing-picker", "right", 0],

  // FAQ
  [".sw-faq-section > .sw-section-label", "left", 0],
  [".sw-faq-heading", "left", 0],
  [".sw-faq-accordion", "right", 0],

  // Contact + footer
  [".sw-contact-section > .sw-section-label", "left", 0],
  [".sw-contact-card", "scale", 0],
  [".sw-footer", "up", 0],
];

/**
 * Fades and slides page sections in as they scroll into view.
 * Uses data attributes (not classes) so React re-renders never wipe the state.
 */
export function useScrollReveal() {
  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const marked: HTMLElement[] = [];

    for (const [selector, style, stagger] of TARGETS) {
      const counters = new Map<Element, number>();

      document.querySelectorAll<HTMLElement>(selector).forEach((element) => {
        // Skip anything already inside an animating parent.
        if (element.parentElement?.closest("[data-reveal]")) return;

        const parent = element.parentElement as Element;
        const index = counters.get(parent) ?? 0;
        counters.set(parent, index + 1);

        element.dataset.reveal = style;
        element.style.setProperty("--reveal-delay", `${index * stagger}ms`);
        marked.push(element);
      });
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          (entry.target as HTMLElement).dataset.revealed = "true";
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    );

    marked.forEach((element) => observer.observe(element));

    return () => {
      observer.disconnect();
      marked.forEach((element) => {
        delete element.dataset.reveal;
        delete element.dataset.revealed;
        element.style.removeProperty("--reveal-delay");
      });
    };
  }, []);

  // Safety net: never leave content hidden if the observer is unavailable.
  useEffect(() => {
    if (typeof IntersectionObserver !== "undefined") return;
    document.querySelectorAll<HTMLElement>("[data-reveal]").forEach((element) => {
      element.dataset.revealed = "true";
    });
  }, []);
}