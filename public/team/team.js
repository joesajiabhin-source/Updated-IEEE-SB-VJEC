export function mountTeam(section) {
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const cards=[...section.querySelectorAll('.team-portrait')];
 const grids=[...section.querySelectorAll('.team-portrait-grid')];
 const reveal=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');reveal.unobserve(entry.target);}}),{rootMargin:'500px 0px',threshold:0});
 if(!reduced.matches){section.classList.add('team-motion-ready');cards.forEach(card=>reveal.observe(card));}
 const art=document.createElementNS('http://www.w3.org/2000/svg','svg');
 art.setAttribute('class','team-paths');art.setAttribute('aria-hidden','true');
 section.prepend(art);
 /* The wave set, as designed: colour, path, and the y it was drawn around in the
    original 1200×4000 sheet. Instead of stretching that sheet to the container
    (which flattened the waves on wide screens — the "stretched too wide" bug),
    the waves are re-laid out for the container's own aspect: uniform scale, one
    wave centred in every n-th band, filling any height without distortion. */
 const WAVES=[
  {c:'#f8c94c',y:160,d:'M-80 160 C130 210 85 35 350 70 S610 245 930 145 S1150 15 1280 90'},
  {c:'#bea8f6',y:590,d:'M1280 590 C1050 430 1010 710 760 600 S430 500 210 640 S40 710 -80 570'},
  {c:'#83dac7',y:1040,d:'M-70 1040 C140 850 240 1200 460 1030 S740 850 930 980 S1120 1100 1280 850'},
  {c:'#ffc998',y:1490,d:'M1280 1490 C1060 1280 980 1590 750 1450 S430 1360 210 1510 S40 1580 -80 1430'},
  {c:'#a89afb',y:1950,d:'M-100 1950 C100 1770 210 2070 420 1900 S700 1700 930 1900 S1110 2100 1290 1900'},
  {c:'#86dccc',y:2450,d:'M1280 2450 C1080 2230 960 2530 720 2410 S430 2300 190 2480 S30 2530 -80 2390'},
  {c:'#f5a49a',y:3000,d:'M-80 3000 C100 2820 220 3140 445 2960 S730 2780 960 2970 S1160 3100 1290 2870'},
  {c:'#e7bd68',y:3450,d:'M1280 3450 C1080 3300 950 3580 720 3420 S410 3310 190 3500 S30 3580 -80 3440'},
  {c:'#8ccbe8',y:3900,d:'M-80 3900 C90 3710 250 4030 440 3860 S730 3680 940 3850 S1120 4020 1290 3800'},
 ];
 let paths=[],bands=[];
 // Columns are static once mounted — cache them instead of re-querying every
 // grid on every scroll frame (query + layout reads per frame added a chunk
 // of the scroll cost while passing through these sections).
 const columns=grids.map(grid=>[...grid.querySelectorAll('.team-column')]);
 function layoutPaths(){
  const r=section.getBoundingClientRect();
  if(!r.width||!r.height)return;
  const U=Math.max(700,1200*r.height/r.width);   // user-space height at uniform scale
  art.setAttribute('viewBox',`0 0 1200 ${U}`);
  const n=Math.max(3,Math.round(U/470));          // design wave density, kept
  const nodes=[];bands=[];
  for(let i=0;i<n;i++){
   const wave=WAVES[i%WAVES.length];
   const y=U*(i+.5)/n;                              // wave centre in this container
   const path=document.createElementNS('http://www.w3.org/2000/svg','path');
   path.setAttribute('stroke',wave.c);
   path.setAttribute('d',wave.d);
   path.setAttribute('transform',`translate(0 ${y-wave.y})`);
   nodes.push(path);bands.push((i+.5)/n);
  }
  art.replaceChildren(...nodes);
  paths=nodes.map(path=>{const length=path.getTotalLength();path.style.strokeDasharray=String(length);return {path,length};});
 }
 layoutPaths();
 let frame=0;
 function update(){
  frame=0;
  if(reduced.matches){section.classList.remove('team-motion-ready');grids.forEach(grid=>grid.querySelectorAll('.team-column').forEach(column=>column.style.removeProperty('transform')));paths.forEach(({path})=>path.style.strokeDashoffset='0');return;}
  const height=window.innerHeight;
  const bounds=section.getBoundingClientRect();
  const scrollPoint=Math.max(0,Math.min(1,(height*.8-bounds.top)/bounds.height));
  paths.forEach(({path,length},index)=>{const center=bands[index]||.5;const progress=Math.max(0,Math.min(1,(scrollPoint-center+.13)/.19));path.style.strokeDashoffset=String(length*(1-progress));});
  grids.forEach((grid,i)=>{
   const box=grid.getBoundingClientRect();
   const progress=Math.max(0,Math.min(1,(height-box.top)/(height+box.height)));
   const scale=Math.max(.66,Math.min(1.33,window.innerWidth/1512));
   columns[i].forEach((column,index)=>{
    const offset=window.innerWidth<992?0:(index%2===0?100-200*progress:-300+300*progress)*scale;
    column.style.transform=`translateY(${offset}px)`;
   });
  });
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(update);}
 const onResize=()=>{layoutPaths();schedule();};
 window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',onResize,{passive:true});reduced.addEventListener('change',schedule);schedule();
 return ()=>{cancelAnimationFrame(frame);reveal.disconnect();section.classList.remove('team-motion-ready');window.removeEventListener('scroll',schedule);window.removeEventListener('resize',onResize);reduced.removeEventListener('change',schedule);art.remove();};
}
