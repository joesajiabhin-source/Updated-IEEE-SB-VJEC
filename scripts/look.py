#!/usr/bin/env python3
"""Look at a screenshot with the vision CLI and print the description."""
import sys, subprocess, json, re

def look(path, prompt):
    r = subprocess.run(["z-ai", "vision", "-i", path, "-p", prompt],
                       capture_output=True, text=True, timeout=180)
    out = r.stdout
    m = re.search(r"\{.*\}", out, re.S)
    if not m:
        print("RAW:", out[:500], "ERR:", r.stderr[:300]); return
    try:
        d = json.loads(m.group(0))
        print(d["choices"][0]["message"]["content"])
    except Exception as e:
        print("PARSE FAIL", e); print(out[:800])

if __name__ == "__main__":
    path = sys.argv[1]
    prompt = sys.argv[2] if len(sys.argv) > 2 else "Describe this screenshot precisely and objectively: layout, elements, any visual defects."
    look(path, prompt)
