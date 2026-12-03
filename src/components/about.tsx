import { LiquidLogo } from "@/components/liquid-logo";

/**
 * The About section — one continuous poster card: "Who We Are" opens it
 * (copy + the interactive liquid emblem), and Our Vision and Our Mission
 * follow inside the same card as inset panels, so the reader meets the
 * branch, its purpose and its direction as one uninterrupted narrative.
 * The site's poster language carries through: light card on the page body,
 * eyebrow + oversized heading, blue #185ee3 accents, bordered inset panels.
 */
export function About() {
  return (
    <section id="about" className="about-hero" aria-labelledby="about-title">
      <div className="about-copy reveal">
        <p className="about-eyebrow">
          IEEE Student Branch · Vimal Jyothi Engineering College
        </p>
        <h2 id="about-title" className="about-title">
          Who <span>We Are</span>
        </h2>
        <p className="about-lead">
          IEEE SB VJEC (IEEE Student Branch VJEC) is the official IEEE
          community of Vimal Jyothi Engineering College (VJEC).
        </p>
        <p>
          We are a dynamic technical community focused on bridging the gap
          between academic learning and industry excellence. As a student
          branch under the world&rsquo;s largest technical professional
          organization, we provide our members with a platform to explore,
          innovate, and lead.
        </p>
        <p>
          From organizing high-impact technical workshops and international
          conferences to fostering collaborative research projects, we
          empower students to transform their ideas into reality. Our
          community is built on the values of innovation, leadership, and
          technical advancement for the benefit of humanity.
        </p>
        <div className="about-stats" aria-label="Student branch in numbers">
          <div>
            <b>338+</b> Members
          </div>
          <div>
            <b>9+</b> Societies
          </div>
          <div>
            <b>50+</b> Events
          </div>
        </div>
      </div>
      <div className="about-emblem">
        <LiquidLogo
          src="/ieee-sb-vjec-logo.webp"
          className="about-liquid"
          label="IEEE Student Branch VJEC emblem — the blue i, the curved e's and the vertical VJEC, rendered as an interactive liquid"
        />
        <p className="about-emblem-hint">
          <span className="hint-cursor">Run your cursor through the emblem</span>
          <span className="hint-touch">Drag your finger through the emblem</span>
        </p>
      </div>

      <div className="about-values" aria-label="Our vision and mission">
        <article
          className="about-card about-card-vision reveal"
          aria-labelledby="vision-title"
        >
          <span className="about-card-icon" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="9" r="4" />
              <path d="M12 2v1.5M5 5l1.2 1M19 5l-1.2 1" />
              <path d="M9.6 21h4.8l-.8-6.5h-3.2L9.6 21Z" />
            </svg>
          </span>
          <p className="about-kicker">Our Vision</p>
          <h3 id="vision-title" className="about-statement">
            To be a <span>lighthouse of technical brilliance</span>,
            illuminating the path for students to become global leaders who
            leverage technology for the betterment of humanity.
          </h3>
        </article>

        <article
          className="about-card about-card-mission reveal"
          aria-labelledby="mission-title"
        >
          <span className="about-card-icon" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="9" />
              <circle cx="12" cy="12" r="5" />
              <circle cx="12" cy="12" r="1" />
            </svg>
          </span>
          <p className="about-kicker">Our Mission</p>
          <h3 id="mission-title" className="about-statement">
            To cultivate an <span>ecosystem of continuous learning</span> and
            groundbreaking innovation, providing every student with the tools,
            mentorship, and network to excel in the digital age.
          </h3>
        </article>
      </div>
    </section>
  );
}
