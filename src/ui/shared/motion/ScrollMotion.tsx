"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const REVEAL_SELECTOR = [
  "section",
  "article.card",
  ".product-layout > *",
  ".catalog-layout > *",
  ".checkout-grid > *",
  ".account-grid > *",
  ".auth-wrap",
  ".empty-state",
  "[data-reveal]",
].join(",");

const PARALLAX_SELECTOR = [
  "[data-parallax]",
  ".v3-hero-watermark",
  ".v3-index",
  ".ed-index",
  ".hero-visual",
  ".product-media",
].join(",");

const MIN_REVEAL_HEIGHT = 72;
const VIEWPORT_GATE = 0.82;
const STAGGER_MS = 45;

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function strengthFor(element: HTMLElement): number {
  const explicit = Number(element.dataset.parallax);
  if (Number.isFinite(explicit) && explicit > 0) return explicit;
  if (element.classList.contains("v3-hero-watermark")) return 46;
  if (element.classList.contains("v3-index") || element.classList.contains("ed-index")) return 7;
  if (element.classList.contains("hero-visual")) return 18;
  return 8;
}

export function ScrollMotion() {
  const pathname = usePathname();

  useEffect(() => {
    const main = document.querySelector<HTMLElement>("main");
    if (!main || prefersReducedMotion()) return;
    const root: HTMLElement = main;

    const tagged = new Set<HTMLElement>();
    const parallaxTargets = new Set<HTMLElement>();
    let frame = 0;
    let scanTimer = 0;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-revealed");
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.06 },
    );

    function update() {
      frame = 0;
      const viewport = window.innerHeight;
      const mid = viewport / 2;
      const writes: Array<[HTMLElement, number]> = [];

      for (const element of parallaxTargets) {
        if (!element.isConnected) {
          parallaxTargets.delete(element);
          continue;
        }
        const rect = element.getBoundingClientRect();
        if (rect.bottom < -160 || rect.top > viewport + 160) continue;
        const strength = Number(element.style.getPropertyValue("--motion-strength")) || 8;
        const center = rect.top + rect.height / 2;
        const offset = ((center - mid) / viewport) * strength;
        writes.push([element, Math.round(offset * 10) / 10]);
      }

      for (const [element, offset] of writes) {
        element.style.setProperty("--motion-parallax", `${offset}px`);
      }
    }

    function schedule() {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    }

    function registerReveal(element: HTMLElement) {
      if (tagged.has(element) || element.closest("[data-motion-skip]")) return;
      tagged.add(element);

      const rect = element.getBoundingClientRect();
      if (rect.height < MIN_REVEAL_HEIGHT) return;
      if (rect.top < window.innerHeight * VIEWPORT_GATE && rect.bottom > 0) return;

      const siblings = element.parentElement
        ? Array.from(element.parentElement.children)
        : [];
      const order = Math.max(0, siblings.indexOf(element)) % 5;
      element.style.setProperty("--motion-delay", `${order * STAGGER_MS}ms`);
      element.classList.add("motion-reveal");
      observer.observe(element);
    }

    function registerParallax(element: HTMLElement) {
      if (parallaxTargets.has(element) || element.closest("[data-motion-skip]")) return;
      element.classList.add("motion-parallax");
      element.style.setProperty("--motion-strength", String(strengthFor(element)));
      parallaxTargets.add(element);
    }

    function scan() {
      for (const element of Array.from(root.querySelectorAll<HTMLElement>(REVEAL_SELECTOR))) {
        registerReveal(element);
      }
      for (const element of Array.from(root.querySelectorAll<HTMLElement>(PARALLAX_SELECTOR))) {
        registerParallax(element);
      }
      for (const section of Array.from(root.querySelectorAll<HTMLElement>("section"))) {
        if (section.classList.contains("motion-defer")) continue;
        if (section.getBoundingClientRect().top > window.innerHeight * 1.8) {
          section.classList.add("motion-defer");
        }
      }
      schedule();
    }

    const mutation = new MutationObserver(() => {
      window.clearTimeout(scanTimer);
      scanTimer = window.setTimeout(scan, 120);
    });

    const onFocus = (event: FocusEvent) => {
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;
      const reveal = target.closest<HTMLElement>(".motion-reveal");
      if (!reveal) return;
      reveal.classList.add("is-revealed");
      observer.unobserve(reveal);
    };

    scan();
    mutation.observe(root, { childList: true, subtree: true });
    document.addEventListener("focusin", onFocus);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });

    return () => {
      observer.disconnect();
      mutation.disconnect();
      window.clearTimeout(scanTimer);
      if (frame) window.cancelAnimationFrame(frame);
      document.removeEventListener("focusin", onFocus);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);

      for (const element of tagged) {
        element.classList.remove("motion-reveal", "is-revealed");
        element.style.removeProperty("--motion-delay");
      }
      for (const element of parallaxTargets) {
        element.classList.remove("motion-parallax");
        element.style.removeProperty("--motion-parallax");
        element.style.removeProperty("--motion-strength");
      }
      for (const element of root.querySelectorAll<HTMLElement>(".motion-defer")) {
        element.classList.remove("motion-defer");
      }
    };
  }, [pathname]);

  return null;
}
