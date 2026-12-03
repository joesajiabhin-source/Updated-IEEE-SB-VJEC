export function mountContact(host, imagePath = '/contact/community.webp') {
  host.innerHTML = `<section class="contact-section" aria-labelledby="contact-title">
    <svg class="footer-path-animation" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true"><defs><path id="footer-path" d="M-100 470 C70 560 100 260 280 270 C480 275 590 470 435 650 C320 800 500 940 790 850 C880 790 850 500 1280 490 C1450 480 1530 560 1710 630"/></defs><use href="#footer-path" fill="none" stroke="#a7ee48" stroke-width="34" stroke-linecap="round"/><text fill="#10209e" font-size="21" font-weight="800" letter-spacing="1.3"><textPath href="#footer-path">INNOVATION &#10022; CURIOSITY &#10022; COMMUNITY &#10022; INNOVATION &#10022; CURIOSITY &#10022; COMMUNITY &#10022; INNOVATION &#10022; CURIOSITY &#10022; COMMUNITY &#10022; INNOVATION &#10022; CURIOSITY &#10022; COMMUNITY &#10022; INNOVATION &#10022; CURIOSITY &#10022; COMMUNITY &#10022; INNOVATION &#10022; CURIOSITY &#10022; COMMUNITY &#10022; INNOVATION &#10022; CURIOSITY &#10022; COMMUNITY &#10022; INNOVATION &#10022; CURIOSITY &#10022; COMMUNITY &#10022;<animate attributeName="startOffset" from="0%" to="-100%" dur="24s" repeatCount="indefinite"/></textPath></text></svg>
    <div class="contact-copy reveal"><p class="contact-eyebrow">IEEE SB VJEC / GET IN TOUCH</p><h2 id="contact-title">Let&rsquo;s make<br><span>something happen.</span></h2><p>Have a question, an idea, or want to join our community? Drop us a note.</p><div class="contact-links"><a class="contact-email" href="mailto:ieee.vjecsb@gmail.com">ieee.vjecsb@gmail.com &#8599;</a><div class="contact-socials" aria-label="Social media"><a href="https://instagram.com/ieeesbvjec" target="_blank" rel="noopener noreferrer" aria-label="Instagram" title="Instagram"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle class="icon-dot" cx="17.5" cy="6.5" r="1"/></svg></a><a href="https://www.linkedin.com/company/ieee-sb-vjec/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" title="LinkedIn"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9H2.5v12H5zM3.75 3a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3ZM9 9h2.5v1.65A4 4 0 0 1 15 8.7c3.3 0 4 2.2 4 5V21h-2.7v-6.45c0-1.55-.25-3.15-2.1-3.15S11.5 12.8 11.5 14.4V21H9z"/></svg></a><a href="https://youtube.com/@ieeesbvjec" target="_blank" rel="noopener noreferrer" aria-label="YouTube" title="YouTube"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 7.1a2.8 2.8 0 0 0-2-2C18.2 4.6 12 4.6 12 4.6s-6.2 0-8 .5a2.8 2.8 0 0 0-2 2A29 29 0 0 0 1.5 12 29 29 0 0 0 2 16.9a2.8 2.8 0 0 0 2 2c1.8.5 8 .5 8 .5s6.2 0 8-.5a2.8 2.8 0 0 0 2-2 29 29 0 0 0 .5-4.9 29 29 0 0 0-.5-4.9ZM10 15.5v-7l6 3.5z"/></svg></a></div></div></div>
    <div class="contact-stage"><div class="contact-paper"><div class="paper-top"><span>TO / IEEE SB VJEC</span><span>&#10022;</span></div><h3>A note for us.</h3><p>We&rsquo;d love to hear from you.</p><form class="contact-form"><label>Your name<input name="name" autocomplete="name" required placeholder="Your name"></label><label>Email address<input name="email" type="email" autocomplete="email" required placeholder="you@example.com"></label><label>Your message<textarea name="message" required rows="4" placeholder="Tell us what&rsquo;s on your mind..."></textarea></label><button type="submit">Continue in your email app <span aria-hidden="true">&#8599;</span></button><p class="contact-form-note">Your email app will open with your message ready to send.</p></form></div><svg class="paper-origami" viewBox="0 0 680 460" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><filter id="origami-fiber" x="-3%" y="-3%" width="106%" height="106%"><feTurbulence type="fractalNoise" baseFrequency=".62" numOctaves="4" seed="28" result="noise"/><feColorMatrix in="noise" type="saturate" values="0" result="grey"/><feComponentTransfer in="grey" result="soft"><feFuncA type="linear" slope=".15"/></feComponentTransfer><feComposite in="soft" in2="SourceAlpha" operator="in" result="grain"/><feBlend in="SourceGraphic" in2="grain" mode="multiply"/></filter><filter id="origami-shadow"><feGaussianBlur stdDeviation="12"/></filter></defs><ellipse class="origami-shadow" cx="340" cy="393" rx="123" ry="11" fill="#000" opacity=".2" filter="url(#origami-shadow)"/><g class="origami-faces" filter="url(#origami-fiber)"></g></svg><p class="contact-status" role="status" aria-live="polite"></p></div>
    <div class="community-visual"><img alt="People collaborating around a table" loading="lazy"></div>
    <footer class="contact-footer">
      <div class="contact-footer-brand"><span class="contact-footer-name">IEEE STUDENT BRANCH VJEC</span><div class="contact-footer-socials" aria-label="Social media"><a href="https://instagram.com/ieeesbvjec" target="_blank" rel="noopener noreferrer" aria-label="Instagram" title="Instagram"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/></svg></a><a href="https://www.linkedin.com/company/ieee-sb-vjec/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" title="LinkedIn"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9H2.5v12H5zM3.75 3a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3ZM9 9h2.5v1.65A4 4 0 0 1 15 8.7c3.3 0 4 2.2 4 5V21h-2.7v-6.45c0-1.55-.25-3.15-2.1-3.15S11.5 12.8 11.5 14.4V21H9z"/></svg></a><a href="https://youtube.com/@ieeesbvjec" target="_blank" rel="noopener noreferrer" aria-label="YouTube" title="YouTube"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 7.1a2.8 2.8 0 0 0-2-2C18.2 4.6 12 4.6 12 4.6s-6.2 0-8 .5a2.8 2.8 0 0 0-2 2A29 29 0 0 0 1.5 12 29 29 0 0 0 2 16.9a2.8 2.8 0 0 0 2 2c1.8.5 8 .5 8 .5s6.2 0 8-.5a2.8 2.8 0 0 0 2-2 29 29 0 0 0 .5-4.9 29 29 0 0 0-.5-4.9ZM10 15.5v-7l6 3.5z"/></svg></a><a href="mailto:ieee.vjecsb@gmail.com" aria-label="Email" title="Email"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm9 8L3 7v10h18V7l-9 6Z"/></svg></a></div></div>
      <nav class="contact-footer-nav" aria-label="Quick links"><h3>Quick Links</h3><a href="#home">Home</a><a href="#chapters">Chapters</a><a href="#team">The Team</a><a href="#achievements">Achievements</a><a href="#events">Events</a><a href="#contact">Contact Us</a><a href="https://vjec.ac.in/" target="_blank" rel="noopener noreferrer">College Website</a></nav>
      <div class="contact-footer-info"><h3>Contact Info</h3><p><span aria-hidden="true">⌖</span><span>Vimal Jyothi Engineering College,<br>Chemperi, Kannur</span></p><a href="mailto:ieee.vjecsb@gmail.com"><span aria-hidden="true">✉</span>ieee.vjecsb@gmail.com</a><a href="tel:+919562183174"><span aria-hidden="true">☎</span><span><small>SB Chair</small>+91 9562183174</span></a><a href="tel:+918289840179"><span aria-hidden="true">☎</span><span><small>SB Webmaster</small>+91 8289840179</span></a><a class="contact-footer-top" href="#home">Back to top ↑</a></div>
    </footer>
  </section>`;
  const contactLinks = host.querySelector('.contact-links');
  const footer = host.querySelector('.contact-footer');
  if (contactLinks && footer) {
    const quickLinks = footer.querySelector('.contact-footer-nav');
    const contactInfo = footer.querySelector('.contact-footer-info');
    const socialIcons = contactLinks.querySelector('.contact-socials');
    const icon = (paths) => `<svg viewBox="0 0 24 24" aria-hidden="true">${paths}</svg>`;
    const homeIcon = '<path d="m3 10 9-7 9 7M5 9v12h14V9M9 21v-8h6v8"/>';
    const peopleIcon = '<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6M17 14a5 5 0 0 1 4 5v1"/>';
    const calendarIcon = '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 11h18"/>';
    const awardIcon = '<circle cx="12" cy="8" r="5"/><path d="m8 12-2 9 6-3 6 3-2-9"/>';
    const mailIcon = '<rect x="3" y="5" width="18" height="14" rx="1"/><path d="m3 6 9 7 9-7"/>';
    const externalIcon = '<path d="M14 3h7v7M21 3 10 14M10 3H4a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-6"/>';
    const pinIcon = '<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2"/>';
    const phoneIcon = '<path d="m7 3 3 5-3 3a16 16 0 0 0 6 6l3-3 5 3-1 4C10 23 1 14 3 4Z"/>';
    const quickLinkMarks = [homeIcon, peopleIcon, peopleIcon, awardIcon, calendarIcon, mailIcon, externalIcon];
    quickLinks?.querySelectorAll('a').forEach((link, index) => {
      const mark = document.createElement('span');
      mark.className = 'contact-link-icon';
      mark.setAttribute('aria-hidden', 'true');
      mark.innerHTML = icon(quickLinkMarks[index] || externalIcon);
      link.prepend(mark);
    });
    contactLinks.querySelector('.contact-email')?.remove();
    contactInfo?.querySelector('.contact-footer-top')?.remove();
    if (contactInfo) {
      const infoIcons = contactInfo.querySelectorAll('p > span:first-child, a > span:first-child');
      [pinIcon, mailIcon, phoneIcon, phoneIcon].forEach((paths, index) => {
        if (infoIcons[index]) {
          infoIcons[index].className = 'contact-info-icon';
          infoIcons[index].innerHTML = icon(paths);
        }
      });
    }
    if (socialIcons && contactInfo) contactInfo.append(socialIcons);
    contactLinks.replaceChildren(...[quickLinks, contactInfo].filter(Boolean));
    footer.remove();
  }
  const ribbonText = host.querySelector('.footer-path-animation textPath');
  if (ribbonText?.firstChild) ribbonText.firstChild.nodeValue = Array(16).fill('INNOVATION  \u2726  CURIOSITY  \u2726  COMMUNITY  \u2726').join('  ');
  /* The ribbon: full-bleed on wide screens, but on phones/tables the old
     preserveAspectRatio="none" squashed the 1600×900 curve band into a tall
     ribbon — distorted lettering and a wobbly path. Narrow viewports switch to
     a uniform "slice" so the ribbon keeps its true curve and simply runs
     edge-to-edge behind the content. */
  let cleanRibbon = () => {};
  const ribbonSvg = host.querySelector('.footer-path-animation');
  if (ribbonSvg) {
    const narrowRibbon = matchMedia('(max-width:760px)');
    const fitRibbon = () => ribbonSvg.setAttribute('preserveAspectRatio', narrowRibbon.matches ? 'xMidYMid slice' : 'none');
    narrowRibbon.addEventListener('change', fitRibbon);
    fitRibbon();
    cleanRibbon = () => narrowRibbon.removeEventListener('change', fitRibbon);
  }
  const photo = host.querySelector('.community-visual');
  photo.querySelector('img').src = imagePath;
  const form = host.querySelector('.contact-form');
  const stage = host.querySelector('.contact-stage');
  const status = host.querySelector('.contact-status');
  /* A cancel affordance for the folding sequence: the reader can stop the
     paper before it flies and keep editing — and if the email app never
     takes over (blocked handler, no mail client), the status turns into a
     direct retry link instead of a silent dead end. */
  const cancelBtn = document.createElement('button');
  cancelBtn.type = 'button';
  cancelBtn.className = 'contact-cancel';
  cancelBtn.textContent = 'Cancel';
  cancelBtn.hidden = true;
  status.after(cancelBtn);
  const setCancel = (show) => { cancelBtn.hidden = !show; };
  const svg = stage.querySelector('.paper-origami');
  const faces = svg.querySelector('.origami-faces');
  const shadow = svg.querySelector('.origami-shadow');
  const ns = 'http://www.w3.org/2000/svg';
  const PI = Math.PI;
  const clamp = value => Math.max(0, Math.min(1, value));
  const ease = value => { value = clamp(value); return value * value * value * (value * (value * 6 - 15) + 10); };
  const step = (time, from, to) => ease((time - from) / (to - from));
  /* The sheet follows the form's live box. The SVG's viewBox is set to the
     paper element's own pixel size at fold time, and the sheet is modelled at
     the same aspect (186 units wide, height derived) — the origami starts
     exactly over the visible note: one seamless hand-off, no slicing, no
     scaling, and no desktop-only pixel constants anywhere. */
  let boxW = 0, boxH = 0, sheetH = 260, sheetScale = 1;
  let outline = [], base = null, first = null, second = null;
  let seed = 3269;
  const random = () => { seed = (1664525 * seed + 1013904223) >>> 0; return seed / 4294967296; };
  function edge(a, b, count, axis) {
    let drift = 0;
    for (let i = 0; i < count; i++) {
      const f = i / count;
      drift = drift * .62 + (random() - .5) * 3.6;
      const jitter = i === 0 ? 0 : drift + (random() - .5) * 1.4;
      outline.push([a[0] + (b[0] - a[0]) * f + (axis === 0 ? jitter : 0), a[1] + (b[1] - a[1]) * f + (axis === 1 ? jitter : 0), 0]);
    }
  }
  function cut(poly, fn, positive) {
    const result = [];
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length], u = fn(a), v = fn(b);
      const insideA = positive ? u >= 0 : u <= 0, insideB = positive ? v >= 0 : v <= 0;
      if (insideA) result.push(a);
      if (insideA !== insideB) { const q = u / (u - v); result.push(a.map((x, j) => x + (b[j] - x) * q)); }
    }
    return result;
  }
  function rotate(p, ax, ay, angle) {
    const length = Math.hypot(ax, ay), u = ax / length, v = ay / length, c = Math.cos(angle), s = Math.sin(angle), d = p[0] * u + p[1] * v;
    return [p[0] * c + v * p[2] * s + u * d * (1 - c), p[1] * c - u * p[2] * s + v * d * (1 - c), p[2] * c + (u * p[1] - v * p[0]) * s];
  }
  function fold(items, k, amount, maxLayer, flatten = false) {
    const result = [];
    for (const o of items) {
      const angle = typeof amount === 'function' ? amount(o.s) : amount, fn = p => o.s * p[0] - k * p[1];
      for (const moving of [false, true]) {
        let q = cut(o.p, fn, moving);
        if (q.length < 3) continue;
        const layer = moving ? maxLayer - o.layer : o.layer;
        if (flatten) {
          if (moving) q = q.map(p => { const v = rotate([p[0], p[1], 0], o.s * k, 1, -o.s * PI); return [v[0], v[1], 0]; });
          result.push({ s: o.s, p: q, layer });
        } else {
          q = q.map(p => {
            let v = [p[0], p[1], o.layer * .21];
            if (moving) { v = rotate(v, o.s * k, 1, -o.s * angle); v[2] += ((layer + o.layer) * .21) * Math.pow(Math.sin(angle / 2), 2); }
            return v;
          });
          result.push({ s: o.s, p: q, layer: moving ? layer : o.layer });
        }
      }
    }
    return result;
  }
  const foldK = Math.tan(PI / 8);
  function buildSheet() {
    seed = 3269;                                   // deterministic jitter for every sheet
    outline = [];
    edge([-93, 0], [93, 0], 105, 1);
    edge([93, 0], [93, sheetH], Math.max(90, Math.round(sheetH * .55)), 0);
    edge([93, sheetH], [-93, sheetH], 105, 1);
    edge([-93, sheetH], [-93, 0], Math.max(90, Math.round(sheetH * .55)), 0);
    base = [-1, 1].map(s => ({ s, p: cut(outline, p => s * p[0], true), layer: 0 }));
    first = fold(base, 1, PI, 1, true);
    second = fold(first, foldK, PI, 3, true);
  }
  function measureBox() {
    const paper = stage.querySelector('.contact-paper');
    if (!paper) return false;
    const r = paper.getBoundingClientRect();
    if (r.width < 40 || r.height < 60) return false;
    boxW = r.width; boxH = r.height;
    sheetScale = boxW / 186;
    sheetH = Math.max(186, boxH / sheetScale);
    svg.setAttribute('viewBox', `0 0 ${boxW.toFixed(1)} ${boxH.toFixed(1)}`);
    shadow.setAttribute('cx', (boxW / 2).toFixed(1));
    shadow.setAttribute('cy', (boxH * .92).toFixed(1));
    shadow.setAttribute('rx', (boxW * .34).toFixed(1));
    shadow.setAttribute('ry', (boxW * .05).toFixed(1));
    buildSheet();
    return true;
  }
  function geometry(t) {
    if (t < 1.85) { const a = PI * .48 * Math.sin(PI * step(t, .4, 1.85)); return base.map(o => ({ ...o, p: o.p.map(p => o.s === 1 ? rotate(p, 0, 1, -a) : p) })); }
    if (t < 3.65) return fold(base, 1, s => PI * step(t, 1.85 + (s === 1 ? .12 : 0), 3.65), 1);
    if (t < 5.25) return fold(first, foldK, s => PI * step(t, 3.65 + (s === 1 ? .11 : 0), 5.25), 3);
    const close = PI * .48 * step(t, 5.25, 6.65), wings = PI * .425 * step(t, 6.65, 8.25), result = [];
    for (const o of second) {
      const fn = p => o.s * p[0] - .105 * p[1];
      for (const outer of [false, true]) {
        const q = cut(o.p, fn, outer);
        if (q.length < 3) continue;
        const points = q.map(p => { let v = [p[0], p[1], o.layer * .21]; if (outer) v = rotate(v, o.s * .105, 1, o.s * wings); return rotate(v, 0, 1, -o.s * close); });
        result.push({ ...o, p: points });
      }
    }
    return result;
  }
  function normal(poly) {
    const n = [0, 0, 0];
    for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length]; n[0] += (a[1] - b[1]) * (a[2] + b[2]); n[1] += (a[2] - b[2]) * (a[0] + b[0]); n[2] += (a[0] - b[0]) * (a[1] + b[1]); }
    const length = Math.hypot(...n) || 1; return n.map(x => x / length);
  }
  const dot = (a, b) => a.reduce((sum, x, i) => sum + x * b[i], 0);
  const rgb = value => { value = Math.max(0, Math.min(255, Math.round(value))); return `rgb(${value},${Math.max(0, value - 2)},${Math.max(0, value - 6)})`; };
  function renderOrigami(t) {
    if (!base) return;
    const reveal = step(t, 5.4, 8.8), finish = step(t, 8.2, 9.6);
    const pitch = .32 + .19 * reveal, yaw = -.24 + .12 * Math.sin(t * .45), roll = -.06 + .93 * reveal;
    const cx = boxW / 2, cy = boxH / 2;
    function camera(p) {
      const x = p[0], y = p[1] - sheetH / 2, z = p[2] - 7 * reveal;
      const yy = y * Math.cos(pitch) - z * Math.sin(pitch), zz = y * Math.sin(pitch) + z * Math.cos(pitch);
      const xx = x * Math.cos(yaw) + zz * Math.sin(yaw), zzz = -x * Math.sin(yaw) + zz * Math.cos(yaw);
      return [xx * Math.cos(roll) - yy * Math.sin(roll), xx * Math.sin(roll) + yy * Math.cos(roll), zzz];
    }
    /* Two-pass projection. The first pass projects every sheet point at unit
       scale purely to measure the sheet's live extent; the fit derived from it
       guarantees the fold NEVER renders larger than the note's own box — the
       paper cannot expand past its original dimensions at any frame — while
       gently zooming in (capped at 1.3×) once the plane is small, so the fold
       stays readable without ever crossing the screen. */
    const items = geometry(t);
    const probe = items.map(o => o.p.map(camera));
    let minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9;
    for (const q of probe) for (const v of q) {
      /* Include the perspective factor in the measurement — the projection
         below magnifies near-camera points, and the fit must see that too or
         the fold can overshoot the note's box on the diagonal stages. */
      const f = 610 / (610 - v[2]), X = v[0] * f, Y = v[1] * f;
      if (X < minX) minX = X; if (X > maxX) maxX = X;
      if (Y < minY) minY = Y; if (Y > maxY) maxY = Y;
    }
    const extentW = Math.max(1e-3, maxX - minX), extentH = Math.max(1e-3, maxY - minY);
    const fit = Math.min(boxW / extentW, boxH / extentH) * .97;
    const scale = Math.min(fit, sheetScale * 1.3);
    /* Recentre on the projected extent: the perspective factor shifts the
       sheet's optical centre as it rotates, so the fold stays composed in the
       middle of the note's box instead of drifting toward one edge. */
    const midX = (minX + maxX) / 2, midY = (minY + maxY) / 2;
    function project(v) { const f = 610 / (610 - v[2]); return [cx + (v[0] * f - midX) * scale + boxW * .012 * finish, cy + (v[1] * f - midY) * scale - boxH * .016 * finish]; }
    const surfaces = items.map((o, i) => {
      const q = probe[i], n = normal(q), center = q.reduce((a, p) => a.map((x, j) => x + p[j] / q.length), [0, 0, 0]), view = [-center[0], -center[1], 610 - center[2]];
      if (dot(n, view) < 0) for (let j = 0; j < 3; j++) n[j] *= -1;
      const diffuse = Math.max(0, dot(n, [-.38, -.48, .79])), lit = 156 + 94 * diffuse, v = q.map(project), xs = v.map(p => p[0]), ys = v.map(p => p[1]);
      return { i, v, n, lit, z: center[2] + o.layer * .03, box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] };
    }).sort((a, b) => a.z - b.z);
    let defs = '', markup = '';
    for (const o of surfaces) {
      const [x1, y1, x2, y2] = o.box, d = o.v.map((v, i) => `${i ? 'L' : 'M'}${v[0].toFixed(2)} ${v[1].toFixed(2)}`).join(' ') + 'Z', id = `origami-surface-${o.i}`;
      const contrast = 3 + Math.abs(o.n[0]) * 13 + Math.abs(o.n[1]) * 7;
      defs += `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2 + .01}" y2="${y2 + .01}"><stop offset="0" stop-color="${rgb(o.lit + contrast)}"/><stop offset=".46" stop-color="${rgb(o.lit + 2)}"/><stop offset="1" stop-color="${rgb(o.lit - contrast)}"/></linearGradient>`;
      const thickness = .44 + .38 * reveal;
      markup += `<path d="${d}" fill="${rgb(o.lit - 32)}" stroke="${rgb(o.lit - 32)}" stroke-width="${thickness}" transform="translate(.32 .55)" stroke-linejoin="round"/><path d="${d}" fill="url(#${id})" stroke="${rgb(o.lit - 3)}" stroke-width=".25" stroke-linejoin="round"/>`;
    }
    svg.querySelectorAll('linearGradient').forEach(gradient => gradient.remove());
    svg.querySelector('defs').insertAdjacentHTML('beforeend', defs);
    faces.innerHTML = markup;
    shadow.setAttribute('rx', (boxW * (.34 - .12 * reveal)).toFixed(1));
    shadow.setAttribute('ry', (boxW * (.05 - .02 * reveal)).toFixed(1));
    shadow.setAttribute('cy', (boxH * (.92 + .012 * reveal)).toFixed(1));
  }
  let mailTimer, foldFrame, foldStarted = 0;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function stopFold() {
    clearTimeout(mailTimer);
    cancelAnimationFrame(foldFrame);
    foldStarted = 0;
    stage.classList.remove('is-folding');
    setCancel(false);
  }
  cancelBtn.addEventListener('click', () => {
    stopFold();
    status.textContent = 'Cancelled — your note is still here, ready when you are.';
  });
  function playFold(now) {
    if (!foldStarted) foldStarted = now;
    const elapsed = (now - foldStarted) / 1000;
    renderOrigami(Math.min(9.8, elapsed * 2.8));
    if (elapsed < 3.5) foldFrame = requestAnimationFrame(playFold);
  }
  /* Returning from the external mail app: the handoff already happened, so the
     note is restored right here — no dead empty stage waiting on a timer the
     background tab froze, and no false "didn't open" message when the app
     clearly did take over. */
  const onReturn = () => {
    if (document.visibilityState === 'visible' && stage.classList.contains('is-folding')) {
      stopFold();
      status.textContent = 'Your note was handed to your email app — send it from there.';
    }
  };
  document.addEventListener('visibilitychange', onReturn);
  function submit(event) {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const subject = `Message from ${data.get('name')}`;
    const body = `Name: ${data.get('name')}\nEmail: ${data.get('email')}\n\n${data.get('message')}`;
    const href = `mailto:ieee.vjecsb@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    stage.classList.remove('is-folding');
    cancelAnimationFrame(foldFrame); foldStarted = 0;
    if (reducedMotion || !measureBox()) {
      window.location.href = href;
      status.textContent = 'Your email app is ready. Send your message there.';
      return;
    }
    /* The reader may submit with the form half below the fold — bring the stage
     smoothly into view first (respecting the floating navbar) so the fold they
     asked for is actually on screen, never a blank stage. */
    const rect = stage.getBoundingClientRect();
    if (rect.top < 150 || rect.bottom > innerHeight - 60) stage.scrollIntoView({ behavior: 'smooth', block: 'center' });
    void stage.offsetWidth;
    stage.classList.add('is-folding');
    foldFrame = requestAnimationFrame(playFold);
    status.textContent = 'Your note is folding. Your email app will open when the plane is ready.';
    setCancel(true);
    clearTimeout(mailTimer);
    mailTimer = setTimeout(() => {
      window.location.href = href;
      /* Give the mail handler a moment to take the foreground; if the page is
         still the focused document it almost certainly didn't open, so the
         status becomes an actionable retry link instead of a false "ready".
         Either way the note itself comes back — the stage never stays empty. */
      setTimeout(() => {
        if (!stage.classList.contains('is-folding')) return;   // already restored (cancel or return)
        stopFold();
        if (document.hasFocus()) {
          status.replaceChildren();
          status.append('Your email app didn\u2019t open automatically \u2014 ');
          const retry = document.createElement('a');
          retry.href = href;
          retry.textContent = 'open your email app now';
          retry.addEventListener('click', () => { status.textContent = 'Your email app is ready. Send your message there.'; });
          status.append(retry, ' or edit your note and try again.');
        } else {
          status.textContent = 'Your email app is ready. Send your message there.';
        }
      }, 700);
    }, 4500);
  }
  form.addEventListener('submit', submit);
  return () => { clearTimeout(mailTimer); cancelAnimationFrame(foldFrame); document.removeEventListener('visibilitychange', onReturn); cancelBtn.remove(); cleanRibbon(); form.removeEventListener('submit', submit); host.replaceChildren(); };
}
