// Controlled scroll-through of the mobile event road + archive, captured as
// screenshots at exact camera positions (instant scrolling — the page has
// html{scroll-behavior:smooth}, so plain scrollTo() reads mid-animation).
const sleep = ms => new Promise(r => setTimeout(r, ms));
const instantTo = y => window.scrollTo({ top: y, behavior: 'instant' });
const track = document.querySelector('.events-road-track');
const absTop = track.getBoundingClientRect().top + window.scrollY;
const range = track.offsetHeight - innerHeight;
const shots = [];
for (const f of [0.02, 0.18, 0.38, 0.58, 0.78, 0.98]) {
  instantTo(absTop + range * f);
  await sleep(400); // let the eased camera (110ms time constant) settle
  const svg = document.querySelector('.events-road-art svg');
  const visible = [...svg.querySelectorAll('.event-road-card')].map(c => ({
    label: c.getAttribute('aria-label').replace('View details for ', '').slice(0, 30),
    opacity: (+c.style.opacity).toFixed(2)
  })).filter(c => +c.opacity > 0.15);
  shots.push({ f, visible });
}
return JSON.stringify({ range, absTop, shots }, null, 1);
