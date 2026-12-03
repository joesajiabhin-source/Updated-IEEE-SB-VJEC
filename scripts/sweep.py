#!/usr/bin/env python3
"""Viewport sweep: set viewport, load, measure overflow + key geometry."""
import subprocess, json, sys, time

SESSION = "sweep-viewport-1"
WIDTHS = [320, 360, 375, 390, 414, 430, 768]
HEIGHTS = {320: 568, 360: 640, 375: 667, 390: 844, 414: 896, 430: 932, 768: 1024}

def run(cmd):
    r = subprocess.run(["agent-browser"] + cmd + ["--session", SESSION],
                       capture_output=True, text=True, timeout=120)
    return r.stdout.strip()

def run_json(cmd):
    out = run(cmd)
    # last line is the JSON-ish eval result
    for line in reversed(out.splitlines()):
        if line.startswith('"{') or line.startswith('['):
            try:
                s = line.strip()
                if s.startswith('"'): s = s[1:-1]
                return json.loads(s.replace('\\/','/'))
            except Exception:
                pass
    return out

results = {}
for w in WIDTHS:
    h = HEIGHTS[w]
    run(["set", "viewport", str(w), str(h)])
    run(["open", "http://localhost:3000"])
    time.sleep(5.5)
    m = run_json(["eval", "(() => {"
        "const doc = document.documentElement;"
        "const overflowEls = [];"
        "document.querySelectorAll('body *').forEach(el => {"
        "  const r = el.getBoundingClientRect();"
        "  if (r.width > 0 && (r.right > window.innerWidth + 2 || r.left < -2) && getComputedStyle(el).position !== 'fixed') {"
        "    if (overflowEls.length < 6) overflowEls.push(el.className.toString().slice(0,40) || el.tagName);"
        "  }"
        "});"
        "const poster = document.querySelector('.hero-poster').getBoundingClientRect();"
        "const nav = document.querySelector('.liquid-nav-header').getBoundingClientRect();"
        "const canvas = document.querySelector('.hover-reveal-canvas');"
        "const ink = (window.__fluidInk = null);"
        "return JSON.stringify({"
        "  w: window.innerWidth, h: window.innerHeight,"
        "  scrollW: doc.scrollWidth, overflow: doc.scrollWidth > window.innerWidth,"
        "  overflowEls, poster: [poster.x|0, poster.y|0, poster.width|0, poster.height|0],"
        "  nav: [nav.x|0, nav.y|0, nav.width|0, nav.height|0],"
        "  navLabel: document.querySelector('.ln-active-label')?.textContent"
        "});})()"])
    # horizontal overflow of specific suspects
    results[w] = m
    print(w, "->", json.dumps(m, ensure_ascii=False)[:400])
    run(["screenshot", f"/home/z/my-project/download/before-after/after/hero-{w}.png"])
print("SWEEP DONE")
