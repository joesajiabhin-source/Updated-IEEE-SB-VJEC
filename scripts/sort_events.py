#!/usr/bin/env python3
"""Sort the IEEE SB VJEC event archive by date, newest first.

Why: the archive (public/events/events.json) was in an arbitrary order —
old webinars (08 AUG / 25 JUL / 11 JUL, no year shown) sat ABOVE newer
events, and AIDEXX (10 OCT 2026, the newest event) was buried at position 6.
The mobile events flow must read newest-at-top -> oldest-at-the-back.

Rules applied here (verified against the branch's official events page,
https://www.ieeesbvjec.in/events.html, which groups the three year-less
webinars with the 2026 upcoming list — LayerX, same list, is 24-25 July 2026):

1. The three webinars that carry no year (Quantity Surveying 08 AUG,
   AI & Robotics 25 JUL, Solar Farm Site Selection 11 JUL) are dated 2026 —
   add the year so the sort and the date pills are unambiguous.
2. Normalize "2 JULY 2026" -> "02 JUL 2026" (same convention as every other
   card: zero-padded day, three-letter month).
3. Sort every event by parsed date DESCENDING (newest first). The sort is
   stable: events on the same day keep their existing relative order.
   Result: AIDEXX (10 OCT 2026) leads, VYORA'26 (09 OCT 2026) second,
   ... LaTeX (17 DEC 2025) last.
"""
import json
from pathlib import Path

MONTHS = {
    "JAN": 1, "FEB": 2, "MAR": 3, "APR": 4, "MAY": 5, "JUN": 6,
    "JUL": 7, "AUG": 8, "SEP": 9, "OCT": 10, "NOV": 11, "DEC": 12,
    "JULY": 7,  # tolerate the long form found on one card
}

# Events whose date arrays lack a year; the official events page lists them in
# the same 2026 upcoming block (between VYORA'26 09-10 Oct 2026 and LayerX
# 24-25 July 2026), so the year is 2026.
NO_YEAR_EVENTS = {
    "Webinar Session on Quantity Surveying": 2026,
    "Webinar on AI & Robotics": 2026,
    "A Multi-Criteria Framework for Optimal Solar Farm Site Selection": 2026,
}

path = Path("/home/z/my-project/public/events/events.json")
events = json.loads(path.read_text())


def norm_date(event):
    """Return (fixed_date_array, (year, month, day)) for one event."""
    d = list(event["date"])
    # day: zero-pad ("2" -> "02")
    d[0] = str(int(d[0])).zfill(2)
    # month: three-letter uppercase form ("JULY" -> "JUL")
    d[1] = d[1].upper()[:3]
    year = None
    if len(d) >= 3 and d[2].isdigit():
        year = int(d[2])
    else:
        year = NO_YEAR_EVENTS.get(event["title"])
        if year is not None:
            d = d[:2] + [str(year)]
    return d, (year, MONTHS.get(d[1], 0), int(d[0]))


parsed = []
for index, event in enumerate(events):
    fixed, key = norm_date(event)
    event = dict(event)
    event["date"] = fixed
    parsed.append((event, key))

# Stable descending sort: newest first; equal dates keep current order.
parsed.sort(key=lambda pair: pair[1], reverse=True)

out = [event for event, _ in parsed]
path.write_text(json.dumps(out, indent=2, ensure_ascii=False) + "\n")

# Report the new order with the parsed dates for eyeballing.
for i, (event, key) in enumerate(parsed, 1):
    print(f"{i:>2}. {event['date'][0]} {event['date'][1]} {event['date'][2]}  {event['title'][:60]}")
