// The same refractive dome, organic contour, and lighting used by hover-reveal.js.
// The navigation supplies its rail and selected icon as the material behind the lens.
// On phones the island is dynamic: scrolling down folds the rail into a compact
// capsule (the lens carrying the active icon plus a menu control), scrolling up
// or tapping the capsule fans it back out into the full eight-slot rail. The
// desktop rail (>= 760px of host width) is untouched.
//
// Compact geometry: a 44px-tall rail spanning ~89% of the viewport width, a
// 100px capsule, and a 48px active indicator that rides slightly larger than
// the pill's height. One continuous object: the pill's edges, the icon fan and
// the menu dots are animated by a single `reveal` spring, so the rail never
// swaps components — it contracts. The detached active-section label is gone;
// the indicator itself names the section by carrying its icon.
export function mountLiquidNavigation(host, onSelect, externals = {}) {
  const names = ['Home', 'About', 'Chapters', 'Team', 'Achievements', 'Events', 'Contact'];
  const icons = [
    '',
    '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
    '<path d="m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5"/>',
    '<circle cx="12" cy="7" r="4"/><path d="M4 21v-3a8 8 0 0 1 16 0v3"/>',
    '<circle cx="12" cy="8" r="5"/><path d="m8 12-2 9 6-3 6 3-2-9"/>',
    '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4M17 3v4M3 10h18M7 15h3M14 15h3"/>',
    '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m3 7 9 7 9-7"/>',
  ];
  /* The moon / sun carried by the compact rail's theme slot — the same sun the
     side-mounted desktop toggle draws, as a stroke icon. */
  const themeIcon = () => darkMode()
    ? '<circle cx="12" cy="12" r="4.4"/><path d="M12 2.5V4.4M12 19.6V21.5M2.5 12H4.4M19.6 12H21.5M4.9 4.9 6.3 6.3M17.7 17.7 19.1 19.1M4.9 19.1 6.3 17.7M17.7 6.3 19.1 4.9"/>'
    : '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z"/>';
  host.innerHTML = `<svg id="ln-nav" aria-label="Primary navigation">
    <defs>
      <clipPath id="ln-home-logo"><path d="M12-3 27 12 12 27-3 12Z"/></clipPath>
      <linearGradient id="ln-glass" x2="0%" y2="100%"><stop stop-color="#fff" stop-opacity=".92"/><stop offset=".45" stop-color="#f4f5f7" stop-opacity=".85"/><stop offset="1" stop-color="#dce0e6" stop-opacity=".75"/></linearGradient>
      <linearGradient id="ln-rim" x2="0%" y2="100%"><stop stop-color="#fff"/><stop offset="1" stop-color="#bfc5ce"/></linearGradient>
      <filter id="ln-shadow" x="-20%" y="-50%" width="140%" height="200%"><feDropShadow dy="5" stdDeviation="5" flood-color="#929cae" flood-opacity=".2"/></filter>
      <linearGradient id="ln-glass-c" x2="0%" y2="100%"><stop stop-color="#ffffff" stop-opacity=".985"/><stop offset=".45" stop-color="#f7f8fb" stop-opacity=".975"/><stop offset="1" stop-color="#e6e9ef" stop-opacity=".965"/></linearGradient>
      <linearGradient id="ln-rim-c" x2="0%" y2="100%"><stop stop-color="#ffffff" stop-opacity=".85"/><stop offset="1" stop-color="#c8cedb" stop-opacity=".68"/></linearGradient>
      <filter id="ln-shadow-c" x="-20%" y="-60%" width="140%" height="220%"><feDropShadow dy="1" stdDeviation="2" flood-color="#4a5468" flood-opacity=".16"/><feDropShadow dy="3" stdDeviation="9" flood-color="#8a93a8" flood-opacity=".12"/></filter>
    </defs>
    <g id="ln-pill" fill="url(#ln-glass)" stroke="url(#ln-rim)" stroke-width="1.6" filter="url(#ln-shadow)">
      <path id="ln-left"/><path id="ln-right"/>
    </g>
    <path id="ln-sheen" fill="none" stroke-width="1"/>
    <path id="ln-sheen-b" fill="none" stroke-width="1"/>
    <g id="ln-items"></g>
  </svg><canvas id="ln-orb" class="nav-glass-bubble" aria-hidden="true"></canvas>`;
  const SVGNS = 'http://www.w3.org/2000/svg';
  const svg = host.querySelector('#ln-nav');
  const items = host.querySelector('#ln-items');
  const canvas = host.querySelector('canvas');
  const g = canvas.getContext('2d');
  const source = document.createElement('canvas');
  const k = source.getContext('2d', { willReadFrequently: true });
  if (!g || !k) return () => host.replaceChildren();
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const events = new AbortController();
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smooth = (a, b, v) => { const z = clamp((v-a)/(b-a), 0, 1); return z*z*(3-2*z); };
  const lerp = (a, b, z) => a + (b-a)*z;
  let width = 800, compact = false, selected = 0, xs = [], x = 100, velocity = 0;
  // Keep the refractive pass small enough to stay cheap: it is only a decorative
  // lens, repainted while the selection spring moves. But render it at (capped)
  // device resolution — the previous 0.8x backing store was upscaled to 120 CSS px,
  // which read as a smudged, water-clouded logo. Now the icon behind the glass
  // stays crisp ("liquid clear"), and the refraction itself stays subtle.
  let radius = 40, size = 96, center = 48, pixelRatio = 1;
  let frameId = 0, last = 0, time = 0, stretch = 0, visible = true, disposed = false;
  /* Dynamic island state (compact rail only): `reveal` springs between 1 (full
     rail) and 0 (capsule) and choreographs every fold — the pill's side edges,
     the icon fan, the menu dots. The lens keeps its own spring so it visibly
     leads the collapse. `pillTop/pillBot` hold the pill's y-extent: the desktop
     rail keeps its original 56px band; the compact rail is a 44px band whose
     48px indicator rides slightly larger than the pill. */
  let minimized = false, reveal = 1, revealV = 0, vbTop = 40;
  let pillTop = 72, pillBot = 128;
  let lo = 8, hi = 0, slotW = 0, builtCompact = null;
  /* Sprite cache: the refracted orb is re-blitted per pixel — on a phone that
     was the single most expensive thing the navbar did on every scroll frame
     the indicator moved, and the result does not change while the orb merely
     translates across the horizontally uniform rail. The source (rail fill +
     selected icon) redraws only when the selection, theme, or size changes;
     the refraction re-renders only when the source changed, the stretch
     deformed into a new bucket, or the breathing phase advanced a step
     (~11 fps while travelling, where the wobble is sub-pixel anyway). Pure
     horizontal travel just moves the cached sprite; the pill paths and the
     canvas transform stay live every frame. */
  let sourceDirty = true, spriteDirty = true, spriteStretch = -1, spriteTime = -1;
  let orbPixels = null, srcPixels = null;
  /* Section cache for the scroll follower: section tops are measured once per
     layout change (body ResizeObserver) instead of re-querying and re-measuring
     seven sections on every scroll frame. Sections are top-level blocks —
     their document offsets are what the live rects reduced to anyway. */
  let sectionTops = [];
  let pageHeight = 1, viewH = 0, sectionsDirty = true;
  /* Layout gate: the fold choreography only needs to write slot geometry
     while `reveal` (or the width) actually changes; at either rest state the
     slot geometry is constant while the orb travels. */
  let laidReveal = -1, layoutForce = true;
  // Capsule geometry: the lens hugs the left end, the menu control rides the right.
  const CAP_W = 100, CAP_R = 24;
  const capLo = () => (width - CAP_W) / 2;
  const orbMinX = () => capLo() + CAP_R + 2;
  const menuMinX = () => capLo() + CAP_W - 18;
  const orbTarget = () => (compact && minimized) ? orbMinX() : xs[selected];
  const revealTarget = () => (compact && minimized) ? 0 : 1;
  const darkMode = () => document.documentElement.classList.contains('dark');
  const images = new Array(icons.length).fill(null);
  const makeImage = i => {
    const image = new Image();
    image.onload = () => { sourceDirty = true; wake(); };
    image.src = i === 0 ? '/hero/ieee-diamond.webp' : 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${darkMode() ? '#c9cedd' : '#24344b'}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${icons[i]}</svg>`);
    return image;
  };
  const rebuildImages = () => { for (let i = 0; i < icons.length; i++) images[i] = makeImage(i); };
  rebuildImages();

  /* Persistent interactive nodes: the slots (seven sections plus the compact
     theme slot) and the capsule control are built once per compact/desktop mode
     and updated in place every frame — rebuilding markup mid-animation would
     drop focus and churn the DOM at 60fps. */
  let slots = [];
  let capsuleNode = null, capsuleRect = null, menuGlyph = null, themeIconG = null;

  const iconMarkup = i => i === 0
    ? `<image href="/hero/ieee-diamond.webp" x="${compact ? -3 : -5}" y="${compact ? -3 : -5}" width="${compact ? 30 : 34}" height="${compact ? 30 : 34}" clip-path="url(#ln-home-logo)"/>`
    : icons[i];

  function build() {
    items.replaceChildren();
    slots = [];
    builtCompact = compact;
    names.forEach((name, i) => {
      const gEl = document.createElementNS(SVGNS, 'g');
      gEl.setAttribute('role', 'button');
      gEl.setAttribute('tabindex', '0');
      gEl.dataset.index = String(i);
      gEl.setAttribute('aria-label', name);
      gEl.setAttribute('aria-pressed', String(i === selected));
      const rect = document.createElementNS(SVGNS, 'rect');
      rect.setAttribute('x', xs[i] - slotW / 2);
      rect.setAttribute('y', compact ? 74 : 54);
      rect.setAttribute('width', slotW);
      rect.setAttribute('height', compact ? 52 : 92);
      rect.setAttribute('rx', 12);
      rect.setAttribute('fill', 'transparent');
      gEl.append(rect);
      if (compact) {
        const icon = document.createElementNS(SVGNS, 'g');
        icon.setAttribute('class', 'active-icon');
        icon.innerHTML = iconMarkup(i);
        gEl.append(icon);
        slots.push({ g: gEl, rect, icon });
      } else {
        const text = document.createElementNS(SVGNS, 'text');
        text.setAttribute('x', xs[i]);
        text.setAttribute('y', 106);
        text.setAttribute('text-anchor', 'middle');
        if (i === selected) text.setAttribute('opacity', '0');
        text.textContent = name;
        gEl.append(text);
        slots.push({ g: gEl, rect, text });
      }
      items.append(gEl);
    });
    if (compact) {
      /* Compact rail: one 44px-class touch slot per section plus a theme slot at
         the end. The active section is named by the indicator itself — the lens
         carries the active icon — so no detached label hangs beneath the island. */
      const gEl = document.createElementNS(SVGNS, 'g');
      gEl.setAttribute('role', 'button');
      gEl.setAttribute('tabindex', '0');
      gEl.dataset.theme = '1';
      gEl.setAttribute('aria-label', darkMode() ? 'Switch to light mode' : 'Switch to dark mode');
      gEl.setAttribute('aria-pressed', String(darkMode()));
      const rect = document.createElementNS(SVGNS, 'rect');
      rect.setAttribute('x', xs[7] - slotW / 2);
      rect.setAttribute('y', 74);
      rect.setAttribute('width', slotW);
      rect.setAttribute('height', 52);
      rect.setAttribute('rx', 12);
      rect.setAttribute('fill', 'transparent');
      gEl.append(rect);
      themeIconG = document.createElementNS(SVGNS, 'g');
      themeIconG.setAttribute('class', 'active-icon');
      themeIconG.innerHTML = themeIcon();
      gEl.append(themeIconG);
      items.append(gEl);
      slots.push({ g: gEl, rect, icon: themeIconG });
      /* The capsule control: a single generous tap target spanning the whole
         minimized island (lens + menu dots) that expands the rail. */
      capsuleNode = document.createElementNS(SVGNS, 'g');
      capsuleNode.setAttribute('role', 'button');
      capsuleNode.setAttribute('tabindex', '-1');
      capsuleNode.dataset.menu = '1';
      capsuleNode.setAttribute('aria-label', 'Expand navigation');
      capsuleNode.setAttribute('aria-expanded', String(!minimized));
      capsuleRect = document.createElementNS(SVGNS, 'rect');
      capsuleRect.setAttribute('y', 74);
      capsuleRect.setAttribute('height', 52);
      capsuleRect.setAttribute('rx', 26);
      capsuleRect.setAttribute('fill', 'transparent');
      menuGlyph = document.createElementNS(SVGNS, 'g');
      menuGlyph.setAttribute('class', 'active-icon');
      menuGlyph.innerHTML = '<circle cx="-7" cy="0" r="2.2"/><circle cx="0" cy="0" r="2.2"/><circle cx="7" cy="0" r="2.2"/>';
      capsuleNode.append(capsuleRect, menuGlyph);
      items.append(capsuleNode);
    } else {
      capsuleNode = null; capsuleRect = null; menuGlyph = null; themeIconG = null;
    }
  }

  function refresh() {
    names.forEach((_, i) => {
      const s = slots[i];
      if (!s) return;
      s.g.setAttribute('aria-pressed', String(i === selected));
      if (s.text) s.text.setAttribute('opacity', i === selected ? '0' : '1');
    });
    if (themeIconG) {
      themeIconG.innerHTML = themeIcon();
      slots[7]?.g.setAttribute('aria-label', darkMode() ? 'Switch to light mode' : 'Switch to dark mode');
      slots[7]?.g.setAttribute('aria-pressed', String(darkMode()));
    }
    capsuleNode?.setAttribute('aria-expanded', String(!minimized));
    canvas.dataset.selected = names[selected];
  }

  /* One choreography, evaluated every frame: where `reveal` is 1 the island is
     the full rail, where it is 0 the island is the capsule. Between the two,
     the pill's edges glide (lo/hi), the inactive icons converge toward the
     travelling indicator while fading, and the menu dots dock into the
     capsule's right end. The host keeps a constant height, so the fold never
     shifts the page layout. */
  function layout() {
    if (!compact) { lo = 8; hi = width - 8; vbTop = 40; return; }
    if (!layoutForce && Math.abs(reveal - laidReveal) < .0005) return;
    layoutForce = false; laidReveal = reveal;
    vbTop = 72;
    const eEdge = smooth(.02, .72, reveal);
    lo = lerp(capLo(), 6, eEdge);
    hi = lerp(capLo() + CAP_W, width - 6, eEdge);
    const eX = smooth(.1, .85, reveal);
    const eA = smooth(.05, .58, reveal);
    for (let i = 0; i < slots.length; i++) {
      const s = slots[i];
      // Icons gather toward the live indicator position as the rail folds, and
      // fan back out from it as the rail expands — one continuous motion.
      const px = lerp(x, xs[i], eX);
      if (s.icon) s.icon.setAttribute('transform', `translate(${px - 12} 88)`);
      s.rect.setAttribute('x', px - slotW / 2);
      s.rect.setAttribute('width', slotW);
      const on = eA > .35;
      s.g.style.opacity = String(eA);
      s.g.style.pointerEvents = on ? 'auto' : 'none';
      s.g.setAttribute('aria-hidden', on ? 'false' : 'true');
      s.g.setAttribute('tabindex', on ? '0' : '-1');
    }
    if (capsuleNode) {
      const eM = 1 - smooth(.18, .5, reveal);
      const on = eM > .35;
      capsuleNode.style.opacity = String(eM);
      capsuleNode.style.pointerEvents = on ? 'auto' : 'none';
      capsuleNode.setAttribute('aria-hidden', on ? 'false' : 'true');
      capsuleNode.setAttribute('tabindex', on ? '0' : '-1');
      capsuleNode.setAttribute('aria-expanded', String(!minimized));
      capsuleRect.setAttribute('x', lo + 2);
      capsuleRect.setAttribute('width', Math.max(0, hi - lo - 4));
      const mx = lerp(menuMinX(), hi - 20, smooth(0, .6, reveal));
      menuGlyph.setAttribute('transform', `translate(${mx} 100)`);
    }
  }

  /* The compact rail's material (fills, rims, ambient shadow) is refined
     separately from the desktop rail's, and flips with the theme: a frosted,
     nearly opaque body so underlying text never bleeds through, a hairline rim,
     and a wide, faint ambient shadow instead of a hard drop. */
  function applyMaterial() {
    const dark = darkMode();
    const drops = host.querySelectorAll('#ln-shadow-c feDropShadow');
    if (drops.length >= 2) {
      const [contact, ambient] = drops;
      if (dark) {
        contact.setAttribute('dy', '1'); contact.setAttribute('stdDeviation', '2.5'); contact.setAttribute('flood-color', '#000000'); contact.setAttribute('flood-opacity', '.3');
        ambient.setAttribute('dy', '4'); ambient.setAttribute('stdDeviation', '10'); ambient.setAttribute('flood-color', '#04060c'); ambient.setAttribute('flood-opacity', '.38');
      } else {
        contact.setAttribute('dy', '1'); contact.setAttribute('stdDeviation', '2'); contact.setAttribute('flood-color', '#4a5468'); contact.setAttribute('flood-opacity', '.16');
        ambient.setAttribute('dy', '3'); ambient.setAttribute('stdDeviation', '9'); ambient.setAttribute('flood-color', '#8a93a8'); ambient.setAttribute('flood-opacity', '.12');
      }
    }
  }

  const toggleTheme = () => {
    const next = !darkMode();
    document.documentElement.classList.toggle('dark', next);
    try { localStorage.setItem('vjec-theme', next ? 'dark' : 'light'); } catch {}
  };

  const stretchBucket = () => Math.round(stretch / .02);
  const timeBucket = () => Math.floor(time / .09);

  /* Pill, source, sprite: the live pill geometry (and the canvas position)
     are updated every frame — they are two path strings and a transform. The
     source (rail + icon behind the lens) and the refracted sprite are cached
     as described above, so a travelling indicator moves a bitmap instead of
     re-refracting 120×dpr pixels per frame. */
  function updatePill() {
    const cr=(pillBot-pillTop)/2, r=radius*(1+stretch*.35), a=Math.max(lo+8,x-r-10);
    const l=Math.min(cr,(a-lo)/2), n=Math.min(hi-cr,x+r+15);
    const left=host.querySelector('#ln-left');
    left.setAttribute('d',`M${lo+l} ${pillTop} H${a-l} Q${a} ${pillTop} ${a} 100 Q${a} ${pillBot} ${a-l} ${pillBot} H${lo+l} Q${lo} ${pillBot} ${lo} 100 Q${lo} ${pillTop} ${lo+l} ${pillTop} Z`);
    /* The left chamber fades out below ~50px: on the desktop rail it only
       exists as part of the selection bubble's travel, and on the compact rail
       the same rule lets the travelling lens become the capsule's left cap. */
    left.style.opacity=String(clamp((a-lo-50)/20,0,1));
    host.querySelector('#ln-right').setAttribute('d',`M${x} ${100-r} C${x+r*.6} ${100-r} ${n-18} ${pillTop} ${n} ${pillTop} H${hi-cr} Q${hi} ${pillTop} ${hi} 100 Q${hi} ${pillBot} ${hi-cr} ${pillBot} H${n} C${n-18} ${pillBot} ${x+r*.6} ${100+r} ${x} ${100+r} A${r} ${r} 0 0 1 ${x} ${100-r} Z`);
    /* Hairline edge reflections (compact only): a 1px light stroke along the
       top edge and a 1px shadow along the bottom — the crisp specular definition
       of frosted glass, never a heavy band. */
    const sheen = host.querySelector('#ln-sheen');
    const sheenB = host.querySelector('#ln-sheen-b');
    if (compact && hi - cr - 2 > n + 2) {
      sheen.setAttribute('d', `M${n} ${pillTop + .9} H${hi - cr - 2}`);
      sheen.setAttribute('stroke', darkMode() ? 'rgba(255,255,255,.3)' : 'rgba(255,255,255,.55)');
      sheenB.setAttribute('d', `M${n} ${pillBot - .9} H${hi - cr - 2}`);
      sheenB.setAttribute('stroke', darkMode() ? 'rgba(0,0,0,.3)' : 'rgba(37,47,64,.09)');
    } else { sheen.removeAttribute('d'); sheenB.removeAttribute('d'); }
    canvas.style.transform = `translate3d(${x-60}px,${100-vbTop-60}px,0)`;
  }

  function drawSource() {
    sourceDirty = false;
    k.clearRect(0, 0, size, size);
    const dark = darkMode();
    k.fillStyle = dark ? '#17181f' : '#f8f8fa'; k.fillRect(0, 0, size, size);
    k.imageSmoothingEnabled = true; k.imageSmoothingQuality = 'high';
    const railH = compact ? 44 : 56;
    const rail = k.createLinearGradient(0, center-railH/2*pixelRatio, 0, center+railH/2*pixelRatio);
    if (dark) { rail.addColorStop(0, '#2c2f38'); rail.addColorStop(.5, '#21242c'); rail.addColorStop(1, '#171921'); }
    else { rail.addColorStop(0, '#ffffff'); rail.addColorStop(.5, '#f1f3f7'); rail.addColorStop(1, '#dce1e9'); }
    k.fillStyle = rail; k.fillRect(0, center-railH/2*pixelRatio, size, railH*pixelRatio);
    const image = images[selected], iconSize = (compact?(selected===0?30:24):(selected===0?34:27))*pixelRatio;
    if (image.complete && image.naturalWidth) {
      k.save();
      if(selected===0){
        k.beginPath();k.moveTo(center,center-iconSize/2);k.lineTo(center+iconSize/2,center);k.lineTo(center,center+iconSize/2);k.lineTo(center-iconSize/2,center);k.closePath();k.clip();
      }
      const drawSize=selected===0?iconSize*1.12:iconSize;
      k.drawImage(image,center-drawSize/2,center-drawSize/2,drawSize,drawSize);k.restore();
    }
    srcPixels = k.getImageData(0,0,size,size).data;
    spriteDirty = true;
  }

  function renderOrb() {
    spriteDirty = false;
    spriteStretch = stretchBucket(); spriteTime = timeBucket();
    const src = srcPixels;
    const im = orbPixels ?? (orbPixels = g.createImageData(size,size));
    const data = im.data;
    const R = radius*pixelRatio, rx = R*(1+stretch), ry = R/(1+stretch*.52);
    // The lens material is quieter on the compact rail — the exaggerated white
    // highlights and the hard rim glint are softened so the island reads as
    // subtle frosted glass; the desktop dome keeps its original sparkle.
    const REFL = compact ? .62 : .9, REFL2 = compact ? .34 : .55, GLINT = compact ? .3 : .48;
    const RIMB = compact ? 9 : 13;
    function sample(X,Y,ch) {
      X=clamp(X,0,size-1); Y=clamp(Y,0,size-1);
      const i=Math.floor(X), j=Math.floor(Y), u=X-i, v=Y-j, i2=Math.min(i+1,size-1), j2=Math.min(j+1,size-1);
      return (src[(j*size+i)*4+ch]*(1-u)+src[(j*size+i2)*4+ch]*u)*(1-v)+(src[(j2*size+i)*4+ch]*(1-u)+src[(j2*size+i2)*4+ch]*u)*v;
    }
    for(let j=0;j<size;j++) for(let i=0;i<size;i++) {
      const X=i-center,Y=j-center,u=X/rx,v=Y/ry,theta=Math.atan2(v,u);
      // The compact dome rests nearly circular — the organic harmonics are
      // calmed so the indicator reads as a clean circle at rest (it still
      // breathes while travelling); the desktop dome keeps its full wobble.
      const wob3=compact?.024:.045, wob5=compact?.012:.028;
      const contour=1+wob3*Math.sin(theta*3+time*2.4)+wob5*Math.sin(theta*5-time*2.1)+.025*stretch*Math.cos(theta*2+time*5);
      const r=Math.hypot(u,v)/contour; if(r>1.025)continue;
      const z=clamp(r,0,1),edge=Math.pow(z,9),dome=Math.sqrt(Math.max(0,1-z*z)),factor=.8+.12*z*z+.44*Math.pow(z,8);
      const sx=center+X*factor,sy=center+Y*factor,disp=1.5*edge*pixelRatio,dirX=X/Math.max(1,Math.hypot(X,Y)),dirY=Y/Math.max(1,Math.hypot(X,Y));
      const reflection=Math.pow(Math.max(0,u*.84*-.48+v*.84*-.58+dome*.66),52)*REFL;
      const reflection2=Math.pow(Math.max(0,u*.84*.48+v*.84*.62+dome*.59),85)*REFL2;
      const rim=Math.exp(-Math.pow((z-.965)*45,2)),shade=1-.23*edge+.07*dome,glint=rim*Math.pow(Math.max(0,Math.cos(theta+2.1)),7)*GLINT,at=(j*size+i)*4;
      for(let ch=0;ch<3;ch++) { const offset=(ch-1)*disp; data[at+ch]=clamp(sample(sx+dirX*offset,sy+dirY*offset,ch)*shade+255*(reflection+reflection2+glint)+rim*(ch===2?RIMB:ch===0?RIMB/2:0),0,255); }
      data[at+3]=255*(1-smooth(.982,1.025,r));
    }
    g.clearRect(0,0,size,size); g.putImageData(im,0,0);
  }

  function paintBubble() {
    updatePill();
    if (sourceDirty) drawSource();
    if (spriteDirty || spriteStretch !== stretchBucket() || spriteTime !== timeBucket()) renderOrb();
  }

  function frame(ms) {
    frameId=0; if(disposed || !visible || document.hidden)return;
    const dt=Math.min(.04,last?(ms-last)/1000:.016);last=ms;
    const target=orbTarget(), rTarget=revealTarget();
    if(media.matches) {x=target;velocity=0;stretch=0;time=0;reveal=rTarget;revealV=0;}
    else {
      time+=dt;
      const steps=Math.max(1,Math.ceil(dt/.008)),h=dt/steps;
      for(let i=0;i<steps;i++){
        velocity+=(target-x)*170*h;velocity*=Math.exp(-23*h);x+=velocity*h;
        revealV+=(rTarget-reveal)*190*h;revealV*=Math.exp(-25*h);reveal+=revealV*h;
      }
      stretch+=(Math.min(.28,Math.abs(velocity)/2200)-stretch)*(1-Math.exp(-dt*11));
      reveal=clamp(reveal,-.05,1.05);
    }
    layout();paintBubble();
    // Stop painting as soon as the springs settle. The loop never runs idle.
    const orbSettled=Math.abs(target-x)>.2 || Math.abs(velocity)>.8;
    const revealSettled=compact&&(Math.abs(rTarget-reveal)>.002 || Math.abs(revealV)>.002);
    if(!media.matches && (orbSettled || revealSettled || stretch>.002)) {
      frameId=requestAnimationFrame(frame);
    } else {
      x=target;velocity=0;stretch=0;time=0;
      if(compact){reveal=rTarget;revealV=0;}
      layout();if(!media.matches) paintBubble();
    }
  }
  function wake(){if(!disposed && visible && !document.hidden && !frameId)frameId=requestAnimationFrame(frame);}
  function applyMinimized(v){ if(!compact || v===minimized) return; minimized=v; refresh(); wake(); }
  externals.setMinimized = applyMinimized;
  externals.getMinimized = () => minimized;
  externals.toggle = () => applyMinimized(!minimized);
  function minimizeNow(){ applyMinimized(true); }
  function pick(i, focus=false, navigate=true) {
    if(i===selected){
      if(navigate){onSelect?.(names[i]);minimizeNow();}
      if(focus)slots[i]?.g.focus({preventScroll:true});
      return;
    }
    selected=i;refresh();sourceDirty=true;
    if(focus)slots[i]?.g.focus({preventScroll:true});
    wake();
    if(navigate){onSelect?.(names[i]);minimizeNow();}
  }
  // Follow the section at the upper third of the viewport without triggering
  // navigation. Section tops are cached and re-measured only when the layout
  // actually changed (body ResizeObserver flags it) — the old version queried
  // and measured seven sections on every scroll frame, which forced layout
  // over and over while the page scrolled.
  let scrollFrame=0;
  const measureSections=()=>{
    sectionsDirty=false; viewH=innerHeight; pageHeight=document.documentElement.scrollHeight;
    sectionTops=names.map(name=>{
      const el=document.getElementById(name.toLowerCase());
      if(!el)return null;
      return el.getBoundingClientRect().top+scrollY;
    });
  };
  function syncSection(){
    scrollFrame=0;
    if(sectionsDirty)measureSections();
    const marker=Math.max(120,viewH*.3)+scrollY;
    let active=0;
    sectionTops.forEach((top,i)=>{if(top!=null&&top<=marker)active=i;});
    if(scrollY+viewH>=pageHeight-2&&sectionTops[sectionTops.length-1]!=null)active=names.length-1;
    pick(active,false,false);
  }
  function scheduleSection(){if(!scrollFrame)scrollFrame=requestAnimationFrame(syncSection);}
  window.addEventListener('scroll',scheduleSection,{passive:true,signal:events.signal});
  window.addEventListener('resize',scheduleSection,{passive:true,signal:events.signal});
  function resize() {
    // Compact (icon rail) below 760px of host width; between 760–1160px the
    // seven labels are drawn at 14px with tighter rail padding so they never
    // collide (18px "Achievements" alone is ~119px wide — wider than the
    // per-item space a mid-size rail offers). Full 18px labels return above
    // 1160px. The compact rail carries eight 44px-class slots: seven sections
    // plus the theme slot, and the standalone side-mounted toggle stands down
    // wherever the rail is compact — the two would otherwise double up.
    width=Math.max(250,host.clientWidth);compact=width<760;radius=compact?CAP_R:40;
    document.documentElement.classList.toggle('nav-compact',compact);
    const fit=!compact&&width<1160;
    const slotsN=compact?8:names.length;
    slotW=width/slotsN;
    xs=names.map((_,i)=>compact?width/slotsN*(i+.5):(fit?84:100)+i*(width-(fit?150:185))/(names.length-1));
    if(compact)xs.push(width/slotsN*(slotsN-.5));
    // The compact pill is a 44px band (the desktop rail keeps its original 56px
    // band), shown through a constant 56px-tall viewport so the fold between
    // rail and capsule never shifts the page layout.
    pillTop = compact ? 78 : 72; pillBot = compact ? 122 : 128;
    svg.setAttribute('viewBox',`0 ${compact?72:40} ${width} ${compact?56:140}`);
    host.classList.toggle('liquid-nav--compact',compact);
    host.classList.toggle('liquid-nav--fit',fit);
    // The compact rail carries its own refined frosted material (nearly opaque
    // fill, hairline rim, wide faint ambient shadow); the desktop rail keeps
    // its original glass, rim, and drop exactly as before.
    const pillG = host.querySelector('#ln-pill');
    if (pillG) {
      pillG.setAttribute('fill', compact ? 'url(#ln-glass-c)' : 'url(#ln-glass)');
      pillG.setAttribute('stroke', compact ? 'url(#ln-rim-c)' : 'url(#ln-rim)');
      pillG.setAttribute('stroke-width', compact ? '1.1' : '1.6');
      pillG.setAttribute('filter', compact ? 'url(#ln-shadow-c)' : 'url(#ln-shadow)');
    }
    canvas.classList.toggle('bubble-compact', compact);
    if(!compact){host.style.height='';minimized=false;reveal=1;revealV=0;}
    else host.style.height='56px';
    if(builtCompact!==compact)build();
    pixelRatio=Math.max(1,Math.min(devicePixelRatio||1,2));size=Math.round(120*pixelRatio);center=size/2;
    canvas.width=source.width=size;canvas.height=source.height=size;
    // Caches rebuilt for the new geometry: the sprite backing store, the
    // section offsets, and the fold layout all re-derive from the resize.
    orbPixels=null;sourceDirty=true;spriteDirty=true;spriteStretch=-1;spriteTime=-1;
    sectionsDirty=true;layoutForce=true;
    x=orbTarget();velocity=0;stretch=0;
    layout();refresh();wake();
  }
  host.addEventListener('click',e=>{
    const capsule=e.target.closest('[data-menu]');
    if(capsule){applyMinimized(!minimized);return;}
    const theme=e.target.closest('[data-theme]');
    if(theme){toggleTheme();refresh();wake();return;}
    const item=e.target.closest('[data-index]');
    if(item){pick(Number(item.dataset.index));return;}
    // A tap on the island that misses every slot (the strip above the pill)
    // folds the rail back into the capsule.
    if(compact&&!minimized)minimizeNow();
  },{signal:events.signal});
  host.addEventListener('keydown',e=>{
    const capsule=e.target.closest('[data-menu]');
    if(capsule){if(['Enter',' '].includes(e.key)){e.preventDefault();applyMinimized(!minimized);}return;}
    const theme=e.target.closest('[data-theme]');
    if(theme){if(['Enter',' '].includes(e.key)){e.preventDefault();toggleTheme();refresh();wake();}return;}
    const item=e.target.closest('[data-index]');if(!item)return;
    const i=Number(item.dataset.index);
    if(['Enter',' '].includes(e.key)){e.preventDefault();pick(i);}
    else if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){
      e.preventDefault();pick(e.key==='Home'?0:e.key==='End'?names.length-1:(i+(e.key==='ArrowRight'?1:names.length-1))%names.length,true);
    }
  },{signal:events.signal});
  document.addEventListener('visibilitychange',()=>{last=0;wake();},{signal:events.signal});
  // Theme flips re-ink the lens source (dark rail + light icons), re-draw the
  // compact rail's moon/sun slot, and re-tune the compact material's ambient
  // shadow for the dark stage.
  const themeObserver = new MutationObserver(()=>{ rebuildImages(); refresh(); applyMaterial(); sourceDirty=true; wake(); });
  themeObserver.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  applyMaterial();
  media.addEventListener('change',resize);
  // Any layout growth (lazy section modules mounting, images settling) makes
  // the cached section tops stale — a body ResizeObserver flags it and the
  // next scroll frame measures once, instead of measuring seven sections on
  // every scroll event.
  const sectionsRO=new ResizeObserver(()=>{sectionsDirty=true;});
  sectionsRO.observe(document.body);
  const observer=new ResizeObserver(resize);observer.observe(host);
  const intersection=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;last=0;if(visible)wake();else{cancelAnimationFrame(frameId);frameId=0;} });
  intersection.observe(host);resize();scheduleSection();
  return ()=>{disposed=true;cancelAnimationFrame(frameId);cancelAnimationFrame(scrollFrame);themeObserver.disconnect();sectionsRO.disconnect();events.abort();observer.disconnect();intersection.disconnect();media.removeEventListener('change',resize);images.forEach(image=>image&&(image.onload=null));document.documentElement.classList.remove('nav-compact');host.replaceChildren();};
}
