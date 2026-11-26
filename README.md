# IEEE SB VJEC

Responsive landing page for the IEEE Student Branch at Vimal Jyothi Engineering College.

## Run locally

Use Node.js 20.9 or newer.

```sh
npm install
npm run dev
```

Open http://localhost:3000. The landing page needs no database. If working on the optional Prisma models, copy `.env.example` to `.env` and run `npm run db:generate`.

## Build and run

```sh
npm run build
npm start
```

The build prepares Next.js standalone output and copies its static assets with a portable Node script. The commands work on Windows, macOS and Linux.

## Features

- Floating navbar (shadcn + Aceternity, `motion`): icon-on-mobile / label-on-desktop items, a Book a Call CTA, hide-on-scroll-down / show-on-scroll-up.
- Liquid-metal hover on the VJEC lettering: moving the pointer across the letters opens a fluid-shaped window (GPU fluid simulation, WebGL2) in which the same glyphs appear as procedural chrome; keyboard selection triggers it too.
- Elastic spring deformation applied only to VJEC lettering.
- Uploaded VJEC logo, 338+ members, 9+ societies and 50+ events.
- Responsive desktop, tablet and phone layouts, keyboard navigation and reduced-motion support.

Chapters, Events, Societies and Contact retain the original site's “Coming soon” feedback; separate content pages have not been added.

## Validation

Browser checks passed at 1600×900, 1024×768, 768×1024, 390×844, 320×568 and 844×390, with no horizontal overflow and menu targets at least 44×44 CSS pixels. Menu transitions, palettes, wrap, keyboard controls and reduced-motion behavior were verified in the Next.js app. The VJEC letterforms were also checked at desktop, tablet and phone sizes for stray overlay fragments. The changed React files passed ESLint.

The inherited project configuration skips build-time TypeScript errors. Project-wide strict checking still reports existing issues in unused legacy liquid-logo/hidden-discoveries components and Prisma client setup; these are outside this landing-page update. A full production build (`npm run build`) passes.

## Sources

Artwork and logo were supplied with the website. Elastic physics originate from the supplied elastic-lettering package, preserved with its notices in `vendor-elastic`. The navigation uses the Aceternity Floating Navbar via the shadcn registry (`@aceternity/floating-navbar`), customized for the branch pages. The liquid-metal hover (`public/hero/animation.js`) uses a GPU stable-fluids solver of the same design as Pavel Dobryakov's WebGL-Fluid-Simulation (MIT) with a procedural chrome shader; it has no runtime dependencies and needs WebGL2 (falls back to plain lettering).

![Desktop preview](docs/desktop.png)

[Mobile preview](docs/mobile.png)
