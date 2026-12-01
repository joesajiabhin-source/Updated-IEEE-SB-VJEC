// The same refractive dome, organic contour, and lighting used by hover-reveal.js.
// The navigation supplies its rail and selected icon as the material behind the lens.
export function mountLiquidNavigation(host, onSelect) {
  const names = ['Home', 'Chapters', 'Team', 'Achievements', 'Events', 'Contact'];
  const icons = [
    '',
    '<path d="m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5"/>',
    '<circle cx="12" cy="7" r="4"/><path d="M4 21v-3a8 8 0 0 1 16 0v3"/>',
    '<circle cx="12" cy="8" r="5"/><path d="m8 12-2 9 6-3 6 3-2-9"/>',
    '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4M17 3v4M3 10h18M7 15h3M14 15h3"/>',
    '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m3 7 9 7 9-7"/>',
  ];
  host.innerHTML = `<svg id="ln-nav" aria-label="Primary navigation">
    <defs>
      <clipPath id="ln-home-logo"><path d="M12-3 27 12 12 27-3 12Z"/></clipPath>
      <linearGradient id="ln-glass" x2="0%" y2="100%"><stop stop-color="#fff" stop-opacity=".92"/><stop offset=".45" stop-color="#f4f5f7" stop-opacity=".85"/><stop offset="1" stop-color="#dce0e6" stop-opacity=".75"/></linearGradient>
      <linearGradient id="ln-rim" x2="0%" y2="100%"><stop stop-color="#fff"/><stop offset="1" stop-color="#bfc5ce"/></linearGradient>
      <filter id="ln-shadow" x="-20%" y="-50%" width="140%" height="200%"><feDropShadow dy="5" stdDeviation="5" flood-color="#929cae" flood-opacity=".2"/></filter>
    </defs>
    <g fill="url(#ln-glass)" stroke="url(#ln-rim)" stroke-width="1.6" filter="url(#ln-shadow)">
      <path id="ln-left"/><path id="ln-right"/>
    </g>
    <g id="ln-items"></g>
  </svg><canvas id="ln-orb" class="nav-glass-bubble" aria-hidden="true"></canvas>`;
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
  let width = 800, compact = false, selected = 0, xs = [], x = 100, velocity = 0;
  // Keep the refractive pass small: it is only a decorative lens, and the old
  // 180px software-rendered canvas was being repainted 30 times a second while idle.
  let radius = 40, size = 96, center = 48, pixelRatio = .8;
  let frameId = 0, last = 0, time = 0, stretch = 0, visible = true, disposed = false;
  const images = icons.map((paths, i) => {
    const image = new Image();
    image.onload = wake;
    image.src = i === 0 ? '/hero/ieee-diamond.png' : 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#24344b" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`);
    return image;
  });
  function updateIconContrast() {
    const stroke = document.documentElement.classList.contains('dark') ? '#edf4ff' : '#24344b';
    images.forEach((image, i) => {
      if (i === 0) return;
      image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${icons[i]}</svg>`);
    });
  }

  function labels(focus = false) {
    items.innerHTML = names.map((name, i) => `<g role="button" tabindex="0" data-index="${i}" aria-label="${name}" aria-pressed="${i === selected}">
      <rect x="${xs[i]-(compact?width/(2*names.length):Math.min(65,width/(2*names.length)))}" y="${compact?62:54}" width="${compact?width/names.length:Math.min(130,width/names.length)}" height="${compact?104:92}" rx="12" fill="transparent"/>
      <text x="${xs[i]}" y="${compact?155:106}" text-anchor="middle" ${!compact && i===selected?'opacity="0"':''}>${name}</text>
      ${compact && i!==selected ? `<g class="active-icon" transform="translate(${xs[i]-12} 88)">${i===0?'<image href="/hero/ieee-diamond.png" x="-5" y="-5" width="34" height="34" clip-path="url(#ln-home-logo)"/>':icons[i]}</g>` : ''}
    </g>`).join('');
    if (focus) items.querySelector(`[data-index="${selected}"]`)?.focus({preventScroll:true});
  }

  function paintBubble() {
    // Restore the original expanding chambers: preceding items gather into
    // a rounded capsule while the remaining rail grows out of the bubble.
    const r=radius*(1+stretch*.35), a=Math.max(9,x-r-10);
    const l=Math.min(28,(a-8)/2), n=Math.min(width-36,x+r+15);
    const left=host.querySelector('#ln-left');
    left.setAttribute('d',`M${8+l} 72 H${a-l} Q${a} 72 ${a} 100 Q${a} 128 ${a-l} 128 H${8+l} Q8 128 8 100 Q8 72 ${8+l} 72 Z`);
    left.style.opacity=String(clamp((a-8-50)/20,0,1));
    host.querySelector('#ln-right').setAttribute('d',`M${x} ${100-r} C${x+r*.6} ${100-r} ${n-18} 72 ${n} 72 H${width-36} Q${width-8} 72 ${width-8} 100 Q${width-8} 128 ${width-36} 128 H${n} C${n-18} 128 ${x+r*.6} ${100+r} ${x} ${100+r} A${r} ${r} 0 0 1 ${x} ${100-r} Z`);
    k.clearRect(0, 0, size, size);
    const dark = document.documentElement.classList.contains('dark');
    k.fillStyle = dark ? '#17263b' : '#f8f8fa'; k.fillRect(0, 0, size, size);
    const rail = k.createLinearGradient(0, center-28*pixelRatio, 0, center+28*pixelRatio);
    rail.addColorStop(0, dark ? '#263850' : '#ffffff'); rail.addColorStop(.5, dark ? '#1d2d43' : '#f1f3f7'); rail.addColorStop(1, dark ? '#142237' : '#dce1e9');
    k.fillStyle = rail; k.fillRect(0, center-28*pixelRatio, size, 56*pixelRatio);
    const image = images[selected], iconSize = (selected===0?34:27)*pixelRatio;
    if (image.complete && image.naturalWidth) {
      k.save();
      if(selected===0){
        k.beginPath();k.moveTo(center,center-iconSize/2);k.lineTo(center+iconSize/2,center);k.lineTo(center,center+iconSize/2);k.lineTo(center-iconSize/2,center);k.closePath();k.clip();
      }
      const drawSize=selected===0?iconSize*1.12:iconSize;
      k.drawImage(image,center-drawSize/2,center-drawSize/2,drawSize,drawSize);k.restore();
    }
    const src = k.getImageData(0,0,size,size).data;
    const im = g.createImageData(size,size), data = im.data;
    const R = radius*pixelRatio, rx = R*(1+stretch), ry = R/(1+stretch*.52);
    function sample(X,Y,ch) {
      X=clamp(X,0,size-1); Y=clamp(Y,0,size-1);
      const i=Math.floor(X), j=Math.floor(Y), u=X-i, v=Y-j, i2=Math.min(i+1,size-1), j2=Math.min(j+1,size-1);
      return (src[(j*size+i)*4+ch]*(1-u)+src[(j*size+i2)*4+ch]*u)*(1-v)+(src[(j2*size+i)*4+ch]*(1-u)+src[(j2*size+i2)*4+ch]*u)*v;
    }
    for(let j=0;j<size;j++) for(let i=0;i<size;i++) {
      const X=i-center,Y=j-center,u=X/rx,v=Y/ry,theta=Math.atan2(v,u);
      const contour=1+.055*Math.sin(theta*3+time*2.4)+.035*Math.sin(theta*5-time*2.1)+.025*stretch*Math.cos(theta*2+time*5);
      const r=Math.hypot(u,v)/contour; if(r>1.025)continue;
      const z=clamp(r,0,1),edge=Math.pow(z,9),dome=Math.sqrt(Math.max(0,1-z*z)),factor=.76+.12*z*z+.48*Math.pow(z,8);
      const sx=center+X*factor,sy=center+Y*factor,disp=2*edge*pixelRatio,dirX=X/Math.max(1,Math.hypot(X,Y)),dirY=Y/Math.max(1,Math.hypot(X,Y));
      const reflection=Math.pow(Math.max(0,u*.84*-.48+v*.84*-.58+dome*.66),52)*.9;
      const reflection2=Math.pow(Math.max(0,u*.84*.48+v*.84*.62+dome*.59),85)*.55;
      const rim=Math.exp(-Math.pow((z-.965)*45,2)),shade=1-.23*edge+.07*dome,glint=rim*Math.pow(Math.max(0,Math.cos(theta+2.1)),7)*.48,at=(j*size+i)*4;
      for(let ch=0;ch<3;ch++) { const offset=(ch-1)*disp; data[at+ch]=clamp(sample(sx+dirX*offset,sy+dirY*offset,ch)*shade+255*(reflection+reflection2+glint)+rim*(ch===2?13:ch===0?6:0),0,255); }
      data[at+3]=255*(1-smooth(.982,1.025,r));
    }
    g.clearRect(0,0,size,size); g.putImageData(im,0,0);
    canvas.style.transform = `translate3d(${x-60}px,${(compact?50:60)-60}px,0)`;
    canvas.dataset.selected = names[selected];
  }

  function frame(ms) {
    frameId=0; if(disposed || !visible || document.hidden)return;
    const dt=Math.min(.04,last?(ms-last)/1000:.016);last=ms;
    if(media.matches) {x=xs[selected];velocity=0;stretch=0;time=0;}
    else {
      time+=dt;
      const steps=Math.max(1,Math.ceil(dt/.008)),h=dt/steps;
      for(let i=0;i<steps;i++){velocity+=(xs[selected]-x)*170*h;velocity*=Math.exp(-19*h);x+=velocity*h;}
      stretch+=(Math.min(.28,Math.abs(velocity)/2200)-stretch)*(1-Math.exp(-dt*11));
    }
    paintBubble();
    // Stop painting as soon as the spring settles. The previous loop kept
    // running forever, even when the page and navigation were idle.
    if(!media.matches && (Math.abs(xs[selected]-x)>.2 || Math.abs(velocity)>.8 || stretch>.002)) {
      frameId=requestAnimationFrame(frame);
    } else {
      x=xs[selected]; velocity=0; stretch=0; time=0; last=0;
      if(!media.matches) paintBubble();
    }
  }
  function wake(){if(!disposed && visible && !document.hidden && !frameId)frameId=requestAnimationFrame(frame);}
  function pick(i, focus=false, navigate=true) {
    if(i===selected){if(navigate)onSelect?.(names[i]);return;}
    selected=i;labels(focus);wake();if(navigate)onSelect?.(names[i]);
  }
  // Follow the section at the upper third of the viewport without triggering navigation.
  let scrollFrame=0;
  function syncSection(){
    scrollFrame=0;
    const marker=Math.max(120,innerHeight*.3);
    let active=0;
    names.forEach((name,i)=>{const section=document.getElementById(name.toLowerCase());if(section && section.getBoundingClientRect().top<=marker)active=i;});
    if(window.scrollY+innerHeight>=document.documentElement.scrollHeight-2)active=names.length-1;
    pick(active,false,false);
  }
  function scheduleSection(){if(!scrollFrame)scrollFrame=requestAnimationFrame(syncSection);}
  window.addEventListener('scroll',scheduleSection,{passive:true,signal:events.signal});
  window.addEventListener('resize',scheduleSection,{passive:true,signal:events.signal});
  function resize() {
    width=Math.max(250,host.clientWidth);compact=width<620;radius=compact?27:40;
    xs=names.map((_,i)=>compact?width/names.length*(i+.5):100+i*(width-185)/(names.length-1));
    svg.setAttribute('viewBox',`0 ${compact?50:40} ${width} ${compact?126:140}`);
    host.classList.toggle('liquid-nav--compact',compact);
    pixelRatio=Math.min(devicePixelRatio||1,.8);size=Math.round(120*pixelRatio);center=size/2;
    canvas.width=source.width=size;canvas.height=source.height=size;
    x=xs[selected];velocity=0;stretch=0;labels();wake();
  }
  host.addEventListener('click',e=>{const item=e.target.closest('[data-index]');if(item)pick(Number(item.dataset.index));},{signal:events.signal});
  host.addEventListener('keydown',e=>{
    const item=e.target.closest('[data-index]');if(!item)return;
    const i=Number(item.dataset.index);
    if(['Enter',' '].includes(e.key)){e.preventDefault();pick(i);}
    else if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){
      e.preventDefault();pick(e.key==='Home'?0:e.key==='End'?names.length-1:(i+(e.key==='ArrowRight'?1:names.length-1))%names.length,true);
    }
  },{signal:events.signal});
  document.addEventListener('visibilitychange',()=>{last=0;wake();},{signal:events.signal});
  const themeObserver = new MutationObserver(() => { updateIconContrast(); paintBubble(); });
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  media.addEventListener('change',resize);
  const observer=new ResizeObserver(resize);observer.observe(host);
  const intersection=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;last=0;if(visible)wake();else{cancelAnimationFrame(frameId);frameId=0;} });
  intersection.observe(host);resize();scheduleSection();
  return ()=>{disposed=true;cancelAnimationFrame(frameId);cancelAnimationFrame(scrollFrame);events.abort();observer.disconnect();intersection.disconnect();themeObserver.disconnect();media.removeEventListener('change',resize);images.forEach(image=>image.onload=null);host.replaceChildren();};
}
