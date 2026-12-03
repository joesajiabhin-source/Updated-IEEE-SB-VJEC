import { Navbar } from "@/components/navbar";
import { Hero } from "@/components/hero";
import { About } from "@/components/about";
import { Chapters } from "@/components/chapters";
import { Team } from "@/components/team";
import { Achievements } from "@/components/achievements";
import { Events } from "@/components/events";
import { Contact } from "@/components/contact";
import { SectionReveals } from "@/components/section-reveals";
import { IntroPreloader } from "@/components/intro-preloader";
import { ThemeToggle } from "@/components/theme-toggle";

export default function Home() {
  return (
    <div className="relative flex min-h-svh flex-col font-sans text-ink">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[80] focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-ink focus:shadow-lg"
      >
        Skip to content
      </a>

      <IntroPreloader />
      <Navbar />
      <ThemeToggle />

      <main id="main" className="flex-1">
        <Hero />
        <About />
        <Chapters />
        <Team />
        <Achievements />
        <Events />
        <Contact />
        <SectionReveals />
      </main>
    </div>
  );
}
