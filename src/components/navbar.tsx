"use client";

import { useEffect, useRef } from "react";
import { useToast } from "@/hooks/use-toast";

export function Navbar() {
  const host = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  useEffect(() => {
    let cancelled = false;
    let dispose: (() => void) | undefined;
    const modulePath = "/hero/glass-navigation.js?v=5";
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
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const headings = document.querySelectorAll<HTMLElement>("#chapters-title, #team-title, #achievements-title, #events-title, #contact-title");
        const overlapsHeading = Array.from(headings).some((heading) => {
          const bounds = heading.getBoundingClientRect();
          return bounds.bottom > 20 && bounds.top < 115;
        });
        header.classList.toggle("nav-scroll-hidden", overlapsHeading);
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(frame); };
  }, []);

  return (
    <header className="liquid-nav-header">
      <nav aria-label="Primary">
        <div ref={host} className="liquid-nav-host">
          <div className="liquid-nav-loading" aria-label="Loading navigation">
            Home <span>Chapters</span><span>Team</span><span>Achievements</span><span>Events</span><span>Contact</span>
          </div>
        </div>
      </nav>
    </header>
  );
}
