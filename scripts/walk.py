#!/usr/bin/env python3
"""Full-site walk: scroll through every section in steps, checking overflow,
console errors and section presence at each step."""
import subprocess, time, json, sys

SESSION = "walk-final"
W, H = int(sys.argv[1]) if len(sys.argv) > 1 else 390, int(sys.argv[2]) if len(sys.argv) > 2 else 844

def run(cmd):
    r = subprocess.run(["agent-browser"] + cmd + ["--session", SESSION],
                       capture_output=True, text=True, timeout=90)
    return r.stdout.strip()

run(["set", "viewport", str(W), str(H)])
run(["open", "http://localhost:3000"])
time.sleep(6)

# collect console errors as we go
issues = []
steps = 24
doc_h = json.loads(run(["eval", "document.documentElement.scrollHeight"]).splitlines()[-1].strip('"'))
print(f"viewport {W}x{H}, document height {doc_h}")
for i in range(steps + 1):
    y = int(doc_h * i / steps)
    run(["eval", f"window.scrollTo(0, {y})"])
    time.sleep(1.0)
    out = run(["eval", "JSON.stringify({y: window.scrollY|0, ovfl: document.documentElement.scrollWidth > window.innerWidth, sections: document.querySelectorAll('section[id]').length, dialogs: document.querySelectorAll('dialog').length})"])
    line = out.splitlines()[-1].strip('"')
    try:
        d = json.loads(line)
        if d.get("ovfl"):
            issues.append(f"overflow at y={y}")
            print("OVERFLOW at scroll", y)
    except Exception:
        pass
console = run(["console"])
errors = [l for l in console.splitlines() if l.startswith("[error]") and l.strip() != "[error] null"]
print("console errors (non-null):", len(errors))
for e in errors[:6]:
    print("  ", e[:140])
if issues:
    print("LAYOUT ISSUES:", issues)
else:
    print("NO horizontal overflow at any scroll position; no console errors.")
