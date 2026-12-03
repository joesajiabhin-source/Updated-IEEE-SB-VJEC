/*!
 * LiquidLogo — vanilla JavaScript drop-in (no dependencies, no build step).
 * Extracted verbatim from the IEEE SB VJEC site's React component, ported
 * to plain JS so it can run on ANY website: plain HTML, WordPress, Vue,
 * Svelte, anything — plus React via react/LiquidLogo.jsx.
 *
 * What it does: renders a transparent PNG mark (any mark — the IEEE diamond
 * by default) as an interactive body of glossy glass beads:
 *   - the mark's alpha channel is sampled into thousands of bead home
 *     positions; dense overlap reads as one continuous liquid body
 *   - the pointer carves through the liquid (proximity repulsion + drag),
 *     a press splashes, scrolling gives a gentle jiggle
 *   - on handheld devices the liquid answers the accelerometer (tilting
 *     pools the beads; a quick tilt throws an inertial jiggle)
 *   - entrance: beads assemble out of a scattered halo into the emblem
 *   - prefers-reduced-motion renders one calm static frame
 *   - no WebGL / no JS? falls back to the plain PNG
 *
 * Usage (3 lines):
 *   <div id="mark" style="width:420px;height:420px"></div>
 *   <script src="liquid-logo.js"></script>
 *   LiquidLogo.mount(document.getElementById("mark"), { src: "assets/logo.png" });
 *
 * Options:
 *   src       — URL of the transparent PNG (default "assets/logo.png")
 *   label     — accessible label for screen readers
 *   backlight — soft frosted glow behind the liquid (default true)
 *
 * The element you mount into defines the emblem's box (CSS width/height).
 * The emblem itself always fits that box's inner square (min side × 0.84),
 * centered — size the element, not the logo.
 *
 * Returns { destroy() } — call it to fully tear down (listeners, GL,
 * rAF) when the host element leaves the page (SPA route change etc.).
 *
 * The liquid is drawn by the two GLSL shaders below. The two colour
 * constants in FRAG_SRC (`deep` / `lite`) are the whole palette — edit
 * those two vec3s to recolour the entire emblem.
 */
(function () {
  "use strict";

  var VERT_SRC = [
    "attribute vec2 a_pos;   // device px, y-down",
    "attribute float a_energy; // 0..1 turbulence from the physics",
    "attribute vec3 a_info;  // x: diameter px, y: shade 0..1, z: seed 0..1",
    "uniform vec2 u_res;",
    "varying float v_shade;",
    "varying float v_seed;",
    "varying float v_energy;",
    "void main() {",
    "  vec2 clip = (a_pos / u_res) * 2.0 - 1.0;",
    "  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);",
    "  gl_PointSize = a_info.x;",
    "  v_shade = a_info.y;",
    "  v_seed = a_info.z;",
    "  v_energy = a_energy;",
    "}"
  ].join("\n");

  var FRAG_SRC = [
    "#ifdef GL_FRAGMENT_PRECISION_HIGH",
    "precision highp float;",
    "#else",
    "precision mediump float;",
    "#endif",
    "",
    "varying float v_shade;",
    "varying float v_seed;",
    "varying float v_energy;",
    "uniform float u_time;   // seconds (frozen for reduced motion)",
    "uniform float u_motion; // 1 animated, 0 reduced motion",
    "",
    "void main() {",
    "  vec2 p = gl_PointCoord - 0.5;",
    "  float r = length(p);",
    "",
    "  // Round bead with a liquid-soft edge (relative softness — reads as",
    "  // surface tension, not a vector circle).",
    "  float body = 1.0 - smoothstep(0.5 - 0.16, 0.5, r);",
    "  if (body <= 0.004) discard;",
    "",
    "  // Glass body: deep IEEE navy underside rolling to a lit crown.",
    "  vec3 deep = vec3(0.024, 0.155, 0.42);",
    "  vec3 lite = vec3(0.30, 0.57, 0.87);",
    "  vec3 col = mix(deep, lite, v_shade);",
    "",
    "  // Specular hotspot riding the upper-left of every bead — the gloss.",
    "  vec2 hp = p - vec2(-0.15, -0.15);",
    "  float dh2 = dot(hp, hp);",
    "  col += vec3(0.85, 0.93, 1.0) * exp(-dh2 * 16.0) * 0.38;",
    "",
    "  // A soft sheen on the far side — light bending through the glass.",
    "  col += vec3(0.55, 0.72, 0.95) * exp(-dot(p - vec2(0.18, 0.18), p - vec2(0.18, 0.18)) * 9.0) * 0.10;",
    "",
    "  // Slow shimmer: each bead breathes its brightness a touch out of phase —",
    "  // the surface feels alive even when nothing is moving.",
    "  float tw = sin(u_time * (0.7 + v_seed * 1.5) + v_seed * 43.7);",
    "  col *= 1.0 + (0.045 + 0.075 * v_shade) * tw * u_motion;",
    "",
    "  // Turbulence: liquid that is being stirred lifts toward pale light —",
    "  // instant, honest feedback on every interaction.",
    "  col += vec3(0.55, 0.70, 0.92) * v_energy * v_energy * 0.5;",
    "",
    "  float a = body * 0.86;",
    "  gl_FragColor = vec4(col * a, a); // premultiplied",
    "}"
  ].join("\n");

  /* Injected stylesheet — scoped class names, injected once per page. */
  var CSS_INJECTED = false;
  function injectCSS() {
    if (CSS_INJECTED || document.getElementById("liquid-logo-css")) return;
    CSS_INJECTED = true;
    var s = document.createElement("style");
    s.id = "liquid-logo-css";
    s.textContent = [
      ".liquid-logo{position:relative;touch-action:pan-y}",
      /* Soft frosted backlight — an elliptical glass plate of light matching
         the mark's own portrait silhouette, lifting it off the page behind. */
      ".liquid-logo-backlight{position:absolute;left:14%;right:14%;top:9%;bottom:9%;border-radius:50%;",
      "background:radial-gradient(closest-side,rgba(255,255,255,0.74),rgba(255,255,255,0.32) 58%,transparent 74%);",
      "filter:blur(8px);pointer-events:none}",
      ".liquid-logo-canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;",
      "filter:drop-shadow(0 4px 10px rgba(4,26,52,0.24)) drop-shadow(0 10px 22px rgba(0,60,105,0.12))}",
      ".liquid-logo-fallback{position:absolute;left:0;right:0;top:0;bottom:0;margin:auto;height:84%;width:auto;object-fit:contain;display:none}",
      ".liquid-logo.is-fallback .liquid-logo-backlight{display:none}",
      ".liquid-logo.is-fallback .liquid-logo-fallback{display:block}"
    ].join("");
    document.head.appendChild(s);
  }

  /**
   * Mount the liquid emblem into `el`. Returns { destroy }.
   */
  function mount(el, opts) {
    if (typeof el === "string") el = document.querySelector(el);
    if (!el) {
      console.warn("LiquidLogo.mount: host element not found");
      return { destroy: function () {} };
    }
    opts = opts || {};
    var src = opts.src || "assets/logo.png";
    var label = opts.label || "IEEE Student Branch VJEC logo";

    injectCSS();
    el.classList.add("liquid-logo");
    el.setAttribute("role", "img");
    el.setAttribute("aria-label", label);

    var backlight = null;
    if (opts.backlight !== false) {
      backlight = document.createElement("div");
      backlight.className = "liquid-logo-backlight";
      backlight.setAttribute("aria-hidden", "true");
      el.appendChild(backlight);
    }
    var canvas = document.createElement("canvas");
    canvas.className = "liquid-logo-canvas";
    canvas.setAttribute("aria-hidden", "true");
    el.appendChild(canvas);
    var fallbackImg = document.createElement("img");
    fallbackImg.className = "liquid-logo-fallback";
    fallbackImg.src = src;
    fallbackImg.alt = "";
    el.appendChild(fallbackImg);
    var noscript = document.createElement("noscript");
    var nimg = document.createElement("img");
    nimg.src = src;
    nimg.alt = "";
    noscript.appendChild(nimg);
    el.appendChild(noscript);

    var host = el; // the engine measures/observes this element
    var disposed = false;
    var cleanup = null;
    var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function setFallback() {
      el.classList.add("is-fallback");
    }

    // The emblem asset must decode before anything else — its alpha channel
    // is the source of truth for every bead's home.
    var logo = new Image();
    logo.decoding = "async";
    logo.onload = function () {
      if (disposed) return;
      try {
        cleanup = start(logo);
      } catch (e) {
        setFallback();
      }
    };
    logo.onerror = function () {
      setFallback();
    };
    logo.src = src;

    function start(logoImg) {
      // ---- sample the mark into candidate beads ---------------------------
      var iw = Math.max(1, logoImg.naturalWidth);
      var ih = Math.max(1, logoImg.naturalHeight);
      var off = document.createElement("canvas");
      off.width = iw;
      off.height = ih;
      var octx = off.getContext("2d", { willReadFrequently: true });
      if (!octx) {
        setFallback();
        return null;
      }
      octx.drawImage(logoImg, 0, 0);
      var px;
      try {
        px = octx.getImageData(0, 0, iw, ih).data;
      } catch (e) {
        setFallback();
        return null;
      }

      // Mark aspect and ink coverage, measured — never assumed.
      var ink = 0;
      for (var i0 = 0; i0 < px.length; i0 += 4) if (px[i0 + 3] > 96) ink++;
      var inkFrac = ink / (iw * ih);
      if (inkFrac <= 0.001) {
        setFallback();
        return null;
      }

      // Candidate grid at ~2 image px — finer than any render, then thinned
      // per rebuild so density tracks the on-screen size.
      var cell = 2.0;
      var cols = Math.floor(iw / cell);
      var rows = Math.floor(ih / cell);
      var cands = [];
      for (var gy = 0; gy < rows; gy++) {
        for (var gx = 0; gx < cols; gx++) {
          var jx = (gx + 0.5 + (Math.random() - 0.5) * 0.72) * cell;
          var jy = (gy + 0.5 + (Math.random() - 0.5) * 0.72) * cell;
          var ix = Math.min(iw - 1, Math.round(jx));
          var iy = Math.min(ih - 1, Math.round(jy));
          var a = px[(iy * iw + ix) * 4 + 3];
          // Solid ink always; soft edges keep proportionally — anti-aliased
          // density instead of a hard cutoff.
          if (a > 96 || (a > 24 && Math.random() * 255 < a)) {
            cands.push({
              u: jx / iw,
              v: jy / ih,
              r: Math.random(),
              seed: Math.random()
            });
          }
        }
      }
      if (!cands.length) {
        setFallback();
        return null;
      }

      // ---- GL --------------------------------------------------------------
      var gl = canvas.getContext("webgl", {
        alpha: true,
        premultipliedAlpha: true,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: "low-power"
      });
      if (!gl) {
        setFallback();
        return null;
      }

      var compile = function (type, shsrc) {
        var sh = gl.createShader(type);
        if (!sh) return null;
        gl.shaderSource(sh, shsrc);
        gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
          gl.deleteShader(sh);
          return null;
        }
        return sh;
      };

      var prog = null;
      var posBuf = null;
      var infoBuf = null;
      var aPos = 0;
      var aEnergy = 0;
      var aInfo = 0;
      var uRes = null;
      var uTime = null;
      var uMotion = null;

      var initGL = function () {
        var vs = compile(gl.VERTEX_SHADER, VERT_SRC);
        var fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
        if (!vs || !fs) return false;
        var p = gl.createProgram();
        if (!p) return false;
        gl.attachShader(p, vs);
        gl.attachShader(p, fs);
        gl.linkProgram(p);
        gl.deleteShader(vs);
        gl.deleteShader(fs);
        if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
          gl.deleteProgram(p);
          return false;
        }
        prog = p;
        gl.useProgram(p);
        aPos = gl.getAttribLocation(p, "a_pos");
        aEnergy = gl.getAttribLocation(p, "a_energy");
        aInfo = gl.getAttribLocation(p, "a_info");
        uRes = gl.getUniformLocation(p, "u_res");
        uTime = gl.getUniformLocation(p, "u_time");
        uMotion = gl.getUniformLocation(p, "u_motion");

        if (posBuf) gl.deleteBuffer(posBuf);
        if (infoBuf) gl.deleteBuffer(infoBuf);
        posBuf = gl.createBuffer();
        infoBuf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, infoBuf);
        gl.enableVertexAttribArray(aInfo);
        gl.vertexAttribPointer(aInfo, 3, gl.FLOAT, false, 12, 0);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.clearColor(0, 0, 0, 0);
        return true;
      };

      if (!initGL()) {
        setFallback();
        return null;
      }

      // ---- particle state ---------------------------------------------------
      var count = 0;
      var uu = new Float32Array(0); // home uv
      var vv = new Float32Array(0);
      var seedA = new Float32Array(0);
      var x = new Float32Array(0);
      var y = new Float32Array(0);
      var vx = new Float32Array(0);
      var vy = new Float32Array(0);
      var en = new Float32Array(0); // visible turbulence per bead
      var delay = new Float32Array(0);
      var posArr = new Float32Array(0); // interleaved upload [x,y,energy]*
      var infoArr = new Float32Array(0); // [diameter, shade, seed]*

      var width = 1;
      var height = 1;
      var span = 1; // emblem box height in device px
      var logoW = 1; // emblem box width (aspect-fit)
      var logoH = 1;
      var cellPx = 3; // thinning cell in canvas px
      var firstBuild = true;
      var t0 = -1; // entrance clock epoch (ms)

      var rebuild = function (now) {
        var rect = host.getBoundingClientRect();
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = Math.max(1, Math.round(rect.width * dpr));
        height = Math.max(1, Math.round(rect.height * dpr));
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);

        logoH = Math.min(width, height) * 0.84;
        logoW = logoH * (iw / ih);
        span = logoH;

        // Ink area in canvas px → thinning cell that lands near the target
        // bead count for this size.
        var inkArea = inkFrac * logoW * logoH;
        var target = Math.max(1400, Math.min(10200, Math.round(span * span * 0.042)));
        cellPx = Math.sqrt(inkArea / target);
        // Thinning probability: fraction of candidates that fit the target.
        var p = Math.min(1, (target / cands.length) * 1.06);

        // Beads whose thinning random passes — stable candidate order keeps
        // membership monotone as p changes.
        var kept = [];
        for (var i = 0; i < cands.length; i++) {
          if (cands[i].r < p) kept.push(cands[i]);
        }
        var n = kept.length;
        if (n < 200) {
          setFallback();
          return;
        }

        var prevCount = count;
        count = n;
        uu = new Float32Array(n);
        vv = new Float32Array(n);
        seedA = new Float32Array(n);
        delay = new Float32Array(n);
        var shade = new Float32Array(n);
        var diam = new Float32Array(n);
        var cx = width / 2;
        var cy = height / 2;

        for (var i2 = 0; i2 < n; i2++) {
          var c = kept[i2];
          uu[i2] = c.u;
          vv[i2] = c.v;
          seedA[i2] = c.seed;
          // Light from the upper-left, softly randomized.
          shade[i2] = Math.min(1, Math.max(0, 0.58 * (1 - c.v) + 0.42 * (1 - c.u) + (c.seed - 0.5) * 0.34));
          // Bead size: overlapping mostly-uniform, a few chunkier droplets.
          var d = cellPx * (1.38 + c.seed * 0.7);
          if (c.r < 0.045) d *= 1.45;
          diam[i2] = Math.max(2.2, Math.min(11, d));
          delay[i2] = c.seed * 0.55 + (1 - c.v) * 0.2;
        }

        // Static per-bead attributes.
        infoArr = new Float32Array(n * 3);
        for (var i3 = 0; i3 < n; i3++) {
          infoArr[i3 * 3] = diam[i3];
          infoArr[i3 * 3 + 1] = shade[i3];
          infoArr[i3 * 3 + 2] = seedA[i3];
        }
        gl.bindBuffer(gl.ARRAY_BUFFER, infoBuf);
        gl.bufferData(gl.ARRAY_BUFFER, infoArr, gl.STATIC_DRAW);

        // Dynamic positions.
        posArr = new Float32Array(n * 3);
        x = new Float32Array(n);
        y = new Float32Array(n);
        vx = new Float32Array(n);
        vy = new Float32Array(n);
        en = new Float32Array(n);

        var softRebuild = !firstBuild && Math.abs(n - prevCount) <= Math.max(30, n * 0.08);

        if (reducedMotion || softRebuild) {
          // Calm start (or resize): every bead rests at home.
          for (var i4 = 0; i4 < n; i4++) {
            x[i4] = cx + (uu[i4] - 0.5) * logoW;
            y[i4] = cy + (vv[i4] - 0.5) * logoH;
          }
        } else {
          // Entrance: beads pour in from a scattered halo around the emblem.
          var ringBase = span * 0.62;
          for (var i5 = 0; i5 < n; i5++) {
            var ang = seedA[i5] * Math.PI * 2 + uu[i5] * 1.5;
            var rad = ringBase * (0.55 + seedA[i5] * 0.85);
            x[i5] = cx + Math.cos(ang) * rad;
            y[i5] = cy + Math.sin(ang) * rad * 0.92;
            vx[i5] = 0;
            vy[i5] = 0;
          }
          t0 = now;
        }
        firstBuild = false;
      };

      // ---- interaction ------------------------------------------------------
      var pointerActive = false;
      var pcx = -1e5;
      var pcy = -1e5;
      var smx = -1e5;
      var smy = -1e5;
      var pvx = 0;
      var pvy = 0;
      var press = 0;
      var scrollKick = 0;
      var lastScrollY = window.scrollY;

      // Device tilt (mobile only — these values move only when the device's
      // orientation sensor fires, which desktops don't have):
      //   gravX/gravY — the tilt relative to the user's grip when the liquid
      //                 settled; beads gently pool toward the low side.
      //   kickX/kickY — inertial impulses from fast tilts/pans that jiggle
      //                 the whole body, then decay like every other input.
      var gravX = 0;
      var gravY = 0;
      var kickX = 0;
      var kickY = 0;
      var lastGX = 0;
      var lastGY = 0;
      var lastOrientAt = 0;
      var baseGX = 0;
      var baseGY = 0;
      var baselineSet = false;
      var motionLive = false;

      var canvasPoint = function (cx0, cy0) {
        var rect = canvas.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return null;
        return {
          x: ((cx0 - rect.left) / rect.width) * width,
          y: ((cy0 - rect.top) / rect.height) * height
        };
      };

      var updatePointer = function () {
        var tx = -1e6;
        var ty = -1e6;
        if (pointerActive) {
          var pt = canvasPoint(pcx, pcy);
          if (pt) {
            tx = pt.x;
            ty = pt.y;
          }
        }
        var px0 = smx;
        var py0 = smy;
        smx += (tx - smx) * 0.42;
        smy += (ty - smy) * 0.42;
        pvx = px0 < -1e4 ? 0 : smx - px0;
        pvy = py0 < -1e4 ? 0 : smy - py0;
        var clam = function (val) {
          return Math.max(-160, Math.min(160, val));
        };
        pvx = clam(pvx);
        pvy = clam(pvy);
      };

      /** Immediate splash: radial impulse from a press. */
      var splash = function (px0, py0, strength) {
        var R = span * 0.36;
        var R2 = R * R;
        for (var i = 0; i < count; i++) {
          var dx = x[i] - px0;
          var dy = y[i] - py0;
          var d2 = dx * dx + dy * dy;
          if (d2 >= R2) continue;
          var d = Math.sqrt(d2) + 0.001;
          var w = 1 - d / R;
          var f = w * w * strength;
          vx[i] += (dx / d) * f;
          vy[i] += (dy / d) * f;
        }
      };

      // ---- physics ----------------------------------------------------------
      var physics = function (t, dtc) {
        var cx = width / 2;
        var cy = height / 2;
        var flowA = 0.006 * span;
        var damp = Math.pow(0.94, dtc);
        var R = span * 0.3;
        var R2 = R * R;
        var speed = Math.hypot(pvx, pvy);
        var scale = span / 460;
        // A resting pointer still parts the liquid (gentle proximity), a
        // moving one carves through it, a pressed one digs deep.
        var hover = pointerActive ? 1.7 * scale : 0;
        var stir =
          pointerActive && (speed > 0.35 || press > 0.01)
            ? (5.0 + Math.min(speed * 0.05, 7.5)) * scale * (1 + press * 1.6)
            : 0;
        var dragC = 0.12 * scale;
        var vmax = span * 0.13;
        var scrollImpulse = scrollKick * 0.16 * scale * dtc;
        // Tilt: gentle pooling toward the low side (relative to the grip
        // baseline, so the emblem never droops at rest), scaled by span so
        // the physics is size-independent. Gated on motionLive so desktops
        // (no sensor events) never see it.
        var gravA = motionLive ? 0.0042 * span : 0;
        var kickAX = kickX * 0.16 * scale * dtc;
        var kickAY = kickY * 0.16 * scale * dtc;
        var enFade = Math.pow(0.9, dtc);
        var enThresh = span * 0.035;

        for (var i = 0; i < count; i++) {
          var u = uu[i];
          var v = vv[i];
          var sd = seedA[i];

          // Breathing — the whole emblem swells a touch, phased diagonally.
          var br = 1 + 0.012 * Math.sin(t * 0.8 - (u + v) * 1.2);
          var hx = cx + (u - 0.5) * logoW * br;
          var hy = cy + (v - 0.5) * logoH * br;

          // Internal flow — a slow current circling inside the body.
          var fx =
            flowA *
            (Math.sin(t * 0.5 + u * 2.4 + sd * 6.28) * 0.62 +
              Math.sin(t * 0.27 + v * 3.1 + sd * 9.42) * 0.38);
          var fy =
            flowA *
            (Math.cos(t * 0.44 + v * 2.2 + sd * 6.28) * 0.62 +
              Math.sin(t * 0.33 + u * 2.8 + sd * 7.85) * 0.38);
          var tx = hx + fx;
          var ty = hy + fy;

          // Spring home — gated by the entrance stagger.
          var act = t0 < 0 ? 1 : Math.min(1, Math.max(0, (t - delay[i]) / 0.32));
          var k = 0.052 * act * act;
          var ax = (tx - x[i]) * k;
          var ay = (ty - y[i]) * k;

          // Pointer: proximity repulsion + drag along the motion.
          if (pointerActive) {
            var dx = x[i] - smx;
            var dy = y[i] - smy;
            var d2 = dx * dx + dy * dy;
            if (d2 < R2) {
              var d = Math.sqrt(d2) + 0.001;
              var w = 1 - d / R;
              var w2 = w * w;
              var f = w2 * (hover + stir) * dtc;
              ax += (dx / d) * f + pvx * w2 * dragC * dtc;
              ay += (dy / d) * f + pvy * w2 * dragC * dtc;
            }
          }

          var nvx = (vx[i] + ax * dtc + kickAX + gravX * gravA) * damp;
          var nvy = (vy[i] + ay * dtc + scrollImpulse + kickAY + gravY * gravA) * damp;
          if (nvx > vmax) nvx = vmax;
          else if (nvx < -vmax) nvx = -vmax;
          if (nvy > vmax) nvy = vmax;
          else if (nvy < -vmax) nvy = -vmax;
          vx[i] = nvx;
          vy[i] = nvy;
          x[i] += nvx * dtc;
          y[i] += nvy * dtc;

          // Visible turbulence — fast beads lift toward the light.
          var esp = Math.sqrt(nvx * nvx + nvy * nvy);
          var et = esp > enThresh ? Math.min(1, esp / (enThresh * 2.2)) : 0;
          en[i] = Math.max(et, en[i] * enFade);
        }
        scrollKick *= Math.pow(0.8, dtc);
        kickX *= Math.pow(0.8, dtc);
        kickY *= Math.pow(0.8, dtc);
        press *= Math.pow(0.88, dtc);
      };

      // ---- draw -------------------------------------------------------------
      var draw = function (t) {
        if (!prog) return;
        gl.useProgram(prog);
        gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
        gl.bufferData(gl.ARRAY_BUFFER, posArr, gl.DYNAMIC_DRAW);
        gl.enableVertexAttribArray(aPos);
        gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 12, 0);
        gl.enableVertexAttribArray(aEnergy);
        gl.vertexAttribPointer(aEnergy, 1, gl.FLOAT, false, 12, 8);
        gl.bindBuffer(gl.ARRAY_BUFFER, infoBuf);
        gl.enableVertexAttribArray(aInfo);
        gl.vertexAttribPointer(aInfo, 3, gl.FLOAT, false, 12, 0);
        gl.uniform2f(uRes, width, height);
        gl.uniform1f(uTime, t);
        gl.uniform1f(uMotion, reducedMotion ? 0 : 1);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.POINTS, 0, count);
      };

      var step = function (t) {
        for (var i = 0; i < count; i++) {
          posArr[i * 3] = x[i];
          posArr[i * 3 + 1] = y[i];
          posArr[i * 3 + 2] = en[i];
        }
        draw(t);
      };

      // ---- frame loop -------------------------------------------------------
      var raf = 0;
      var visible = true;
      var lastT = 0;

      var frame = function (ms) {
        raf = requestAnimationFrame(frame);
        if (!visible) {
          lastT = ms;
          return;
        }
        var t = t0 < 0 ? ms / 1000 : (ms - t0) / 1000 + 0.001;
        var dtc = lastT ? (ms - lastT) / 16.667 : 1;
        lastT = ms;
        dtc = Math.min(Math.max(dtc, 0.25), 2);
        updatePointer();
        physics(t, dtc);
        step(t);
      };

      var startLoop = function () {
        if (!raf) {
          lastT = 0;
          raf = requestAnimationFrame(frame);
        }
      };
      var stopLoop = function () {
        if (raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      };

      rebuild(performance.now());

      // ---- reduced motion: one calm frame ------------------------------------
      if (reducedMotion) {
        var still = function () {
          rebuild(performance.now());
          step(1.4);
        };
        still();
        var roRM = new ResizeObserver(still);
        roRM.observe(host);
        return function () {
          roRM.disconnect();
          gl.getExtension("WEBGL_lose_context") && gl.getExtension("WEBGL_lose_context").loseContext && gl.getExtension("WEBGL_lose_context").loseContext();
        };
      }

      startLoop();

      // ---- listeners ----------------------------------------------------------
      var onMove = function (e) {
        pointerActive = true;
        pcx = e.clientX;
        pcy = e.clientY;
      };
      var onDown = function (e) {
        pointerActive = true;
        pcx = e.clientX;
        pcy = e.clientY;
        press = Math.min(press + 1, 2);
        var pt = canvasPoint(e.clientX, e.clientY);
        if (pt) splash(pt.x, pt.y, 16 * (span / 460));
      };
      var onDeactivate = function () {
        pointerActive = false;
      };
      var onOut = function (e) {
        if (!e.relatedTarget) pointerActive = false;
      };
      var onScroll = function () {
        var dy = window.scrollY - lastScrollY;
        lastScrollY = window.scrollY;
        scrollKick = Math.max(-2.4, Math.min(2.4, scrollKick + dy * 0.012));
      };
      var onVisChange = function () {
        if (document.hidden) stopLoop();
        else if (visible) startLoop();
      };

      // Device tilt — mobile only in practice: desktops never fire
      // deviceorientation with real values, and the reduced-motion path
      // returns before any of this is wired.
      var RAD = Math.PI / 180;
      var clampKick = function (v) {
        return Math.max(-3, Math.min(3, v));
      };
      var onOrient = function (e) {
        if (e.beta == null || e.gamma == null) return;
        // Gravity direction in device space (unit-ish: -1..1 per axis).
        var b = Math.sin(e.beta * RAD);
        var g = Math.sin(e.gamma * RAD);
        // Rotate into screen space so the liquid always pools toward the
        // physically low side of the screen, whatever the orientation lock.
        var gx = g;
        var gy = b;
        var angle = screen.orientation ? screen.orientation.angle : 0;
        if (angle === 90) {
          gx = -b;
          gy = g;
        } else if (angle === 270 || angle === -90) {
          gx = b;
          gy = -g;
        } else if (angle === 180) {
          gx = -g;
          gy = -b;
        }
        if (!baselineSet) {
          // First reading defines "level" for this grip — the emblem never
          // droops at rest, it only responds to tilting from how you hold it.
          baseGX = gx;
          baseGY = gy;
          baselineSet = true;
        }
        var now = performance.now();
        if (lastOrientAt > 0) {
          var dts = Math.min(0.5, Math.max(0.016, (now - lastOrientAt) / 1000));
          // Inertial jiggle: a quick tilt or pan flings the liquid against
          // the motion, exactly like carrying a real bowl.
          kickX = clampKick(kickX - ((gx - lastGX) / dts) * 0.35);
          kickY = clampKick(kickY - ((gy - lastGY) / dts) * 0.35);
        }
        lastOrientAt = now;
        lastGX = gx;
        lastGY = gy;
        // Smoothed pooling bias, relative to the grip baseline.
        var rgx = Math.max(-1, Math.min(1, gx - baseGX));
        var rgy = Math.max(-1, Math.min(1, gy - baseGY));
        gravX += (rgx - gravX) * 0.16;
        gravY += (rgy - gravY) * 0.16;
        // Slow re-level: hold a tilt and the liquid gradually settles back
        // — nothing ever stays displaced.
        baseGX += (gx - baseGX) * 0.0012;
        baseGY += (gy - baseGY) * 0.0012;
        motionLive = true;
      };

      var orientationBound = false;
      var bindOrientation = function () {
        if (orientationBound) return;
        orientationBound = true;
        window.addEventListener("deviceorientation", onOrient, { passive: true });
      };
      // Only iOS/WebKit gates motion sensors behind a user-gesture permission
      // prompt (some Chromium builds also expose requestPermission, but they
      // deliver events freely — so detect the platform, not the API). On iOS
      // the prompt piggybacks on the first tap anywhere (the same tap that
      // splashes the emblem); everywhere else the sensor needs no permission
      // and — on desktops — simply never fires.
      var removeGrantListeners = [];
      if (typeof window.DeviceOrientationEvent !== "undefined") {
        var ua = navigator.userAgent;
        var isIOS =
          /iPad|iPhone|iPod/.test(ua) ||
          (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
        var DOE = window.DeviceOrientationEvent;
        if (isIOS && typeof DOE.requestPermission === "function") {
          var grant = function () {
            removeGrantListeners.forEach(function (off) {
              off();
            });
            DOE.requestPermission()
              .then(function (r) {
                if (r === "granted") bindOrientation();
              })
              .catch(function () {});
          };
          ["touchend", "pointerdown"].forEach(function (type) {
            window.addEventListener(type, grant, { capture: true, passive: true });
            removeGrantListeners.push(function () {
              window.removeEventListener(type, grant, { capture: true });
            });
          });
        } else {
          bindOrientation();
        }
      }

      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("pointerdown", onDown, { passive: true });
      window.addEventListener("pointercancel", onDeactivate);
      window.addEventListener("blur", onDeactivate);
      document.addEventListener("pointerout", onOut);
      window.addEventListener("scroll", onScroll, { passive: true });
      document.addEventListener("visibilitychange", onVisChange);

      var io = new IntersectionObserver(
        function (entries) {
          visible = entries[0] ? entries[0].isIntersecting : true;
          if (visible) startLoop();
          else stopLoop();
        },
        { threshold: 0 }
      );
      io.observe(canvas);

      var resizePending = false;
      var ro = new ResizeObserver(function () {
        if (resizePending) return;
        resizePending = true;
        requestAnimationFrame(function () {
          resizePending = false;
          rebuild(performance.now());
        });
      });
      ro.observe(host);

      var onContextLost = function (e) {
        e.preventDefault();
        stopLoop();
      };
      var onContextRestored = function () {
        if (initGL()) {
          rebuild(performance.now());
          if (visible) startLoop();
        }
      };
      canvas.addEventListener("webglcontextlost", onContextLost);
      canvas.addEventListener("webglcontextrestored", onContextRestored);

      return function () {
        stopLoop();
        io.disconnect();
        ro.disconnect();
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerdown", onDown);
        window.removeEventListener("pointercancel", onDeactivate);
        window.removeEventListener("blur", onDeactivate);
        document.removeEventListener("pointerout", onOut);
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("deviceorientation", onOrient);
        document.removeEventListener("visibilitychange", onVisChange);
        removeGrantListeners.forEach(function (off) {
          off();
        });
        canvas.removeEventListener("webglcontextlost", onContextLost);
        canvas.removeEventListener("webglcontextrestored", onContextRestored);
        if (posBuf) gl.deleteBuffer(posBuf);
        if (infoBuf) gl.deleteBuffer(infoBuf);
        if (prog) gl.deleteProgram(prog);
        var lose = gl.getExtension("WEBGL_lose_context");
        if (lose) lose.loseContext();
      };
    }

    return {
      destroy: function () {
        if (disposed) return;
        disposed = true;
        if (cleanup) cleanup();
      }
    };
  }

  /* UMD-ish export: window.LiquidLogo, plus CommonJS/AMD for bundlers. */
  var lib = { mount: mount };
  if (typeof module !== "undefined" && module.exports) {
    module.exports = lib;
  } else if (typeof define === "function" && define.amd) {
    define(function () {
      return lib;
    });
  }
  if (typeof window !== "undefined") {
    window.LiquidLogo = lib;
  }
})();
