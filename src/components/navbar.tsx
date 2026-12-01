"use client";

import { useEffect, useRef } from "react";
import { useToast } from "@/hooks/use-toast";
import { ThemeToggle } from "@/components/theme-toggle";

export function Navbar() {
  const host = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  useEffect(() => {
    let cancelled = false;
    let dispose: (() => void) | undefined;
    const modulePath = "/hero/glass-navigation.js?v=8";
    import(/* webpackIgnore: true */ modulePath).then(({ mountLiquidNavigation }) => {
      if (cancelled || !host.current) return;
      dispose = mountLiquidNavigation(host.current, (label: string) => {
        if (label === "Home") {
          document.getElementById("home")?.scrollIntoView({ behavior: "instant" });
        } else if (label === "Chapters") {
          document.getElementById("chapters")?.scrollIntoView({ behavior: "smooth" });
        } else if (label === "Team" || label === "Achievements") {
          document.getElementById(label.toLowerCase())?.scrollIntoView({ behavior: "smooth" });
        } else if (label === "Events") {
          document.getElementById("events")?.scrollIntoView({ behavior: "smooth" });
        } else if (label === "Contact") {
          document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
        } else {
          toast({ title: label, description: "Coming soon." });
        }
      });
    });
    return () => { cancelled = true; dispose?.(); };
  }, [toast]);

  useEffect(() => {
    const header = host.current?.closest("header");
    if (!header) return;
    let frame = 0;
    let showTimer: ReturnType<typeof setTimeout> | undefined;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const headings = document.querySelectorAll<HTMLElement>("#chapters-title, #team-title, #achievements-title, #events-title, #contact-title");
        const overlapsHeading = Array.from(headings).some((heading) => {
          const bounds = heading.getBoundingClientRect();
          return bounds.bottom > 20 && bounds.top < 115;
        });
        if (overlapsHeading) {
          if (showTimer) clearTimeout(showTimer);
          showTimer = undefined;
          header.classList.add("nav-scroll-hidden");
        } else if (header.classList.contains("nav-scroll-hidden") && !showTimer) {
          // Keep the bar tucked away while headings pass quickly underneath it.
          showTimer = setTimeout(() => {
            header.classList.remove("nav-scroll-hidden");
            showTimer = undefined;
          }, 140);
        }
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
      if (showTimer) clearTimeout(showTimer);
    };
  }, []);

  return (
    <>
      <header className="liquid-nav-header">
        <nav aria-label="Primary">
          <div ref={host} className="liquid-nav-host">
            <div className="liquid-nav-loading" aria-label="Loading navigation">
              Home <span>Chapters</span><span>Team</span><span>Achievements</span><span>Events</span><span>Contact</span>
            </div>
          </div>
        </nav>
      </header>
      <ThemeToggle />
    </>
  );
}
