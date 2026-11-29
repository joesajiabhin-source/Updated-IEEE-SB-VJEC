import { Navbar } from "@/components/navbar";
import { Hero } from "@/components/hero";
import ChapterExplorer from "@/components/chapter-whirl/ChapterExplorer";
import { CHAPTERS, CHAPTER_TOTAL_MEMBERS, CHAPTER_ADVISORS } from "@/data/chapters";

export default function Home() {
  return (
    <div className="relative flex min-h-svh flex-col font-sans text-ink">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[80] focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-ink focus:shadow-lg"
      >
        Skip to content
      </a>

      <Navbar />

      <main id="main" className="flex-1">
        <Hero />

        {/* The continuation of the first page: the chapter orbit and the
            branch in numbers. The liquid-hover reveal lives in the Hero above
            — it stays exclusive to the first screen. */}
        <section id="chapters" className="reference-chapters" aria-labelledby="chapters-title">
          <div className="chapters-poster editorial-poster">
            <header className="section-head">
              <p className="section-eyebrow">01 / Student Chapters</p>
              <h2 id="chapters-title" className="section-title">
                Chapters
              </h2>
              <p className="section-desc">
                The academic societies of IEEE Student Branch VJEC — one card per
                chapter on a slowly turning orbit. Hover a chapter to bring it
                forward; click it to open the society and meet its committee.
              </p>
            </header>

            <ChapterExplorer />

            <section className="stats-band" aria-label="The branch in numbers">
              <dl>
                {[
                  { value: String(CHAPTERS.length).padStart(2, "0"), label: "Chapters" },
                  { value: String(CHAPTER_TOTAL_MEMBERS), label: "Executive Members" },
                  { value: String(CHAPTER_ADVISORS), label: "Advisors" },
                ].map((stat) => (
                  <div className="stat" key={stat.label}>
                    <dt>{stat.label}</dt>
                    <dd>
                      {stat.value}
                      <i>.</i>
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          </div>
        </section>
      </main>
    </div>
  );
}
