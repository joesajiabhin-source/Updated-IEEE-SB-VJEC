/* Event journey — two scenes, one concept.
 *
 * Desktop (min-width:701px) keeps the original ground-plane projection: a
 * winding purple ribbon in perspective with billboard cards, drawn along a
 * scroll-driven camera.
 *
 * Mobile (max-width:700px) is a dedicated portrait scene: the same purple
 * ribbon travels vertically down a tall 390-unit-wide SVG, five large
 * billboard cards staggered along it. Scroll pans the camera down the scene
 * (the same eased progress loop), the ribbon draws itself ahead of the
 * camera, and each card rises in as it enters the window — sequential card
 * reveals with a camera that follows the journey. Cards stay large, on-screen
 * and tappable; the page's natural scrolling is never trapped (the stage is
 * plain document flow — no touch handlers, no preventDefault).
 */
export function mountEvents(root, events, archiveEvents, assetBase='/events/'){
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const mobile=matchMedia('(max-width:700px)');
let scene=null;
const archiveEl=root.querySelector('.events-archive');

/* Archive reveal: one class toggle driven by its own observer — the old
   scroll-formula (65vh lead-in recomputed per scroll) lagged behind fast scrolls,
   especially scrolling back up; the transition now runs once, on entry. */
const archiveObserver=new IntersectionObserver(entries=>{root.classList.toggle('archive-in',entries[0].isIntersecting);},{threshold:.15,rootMargin:'0px 0px -6% 0px'});
if(archiveEl)archiveObserver.observe(archiveEl);

function buildScene(){
 if(mobile.matches)scene=mountMobileRoad();else scene=mountDesktopRoad();
}
buildScene();
const onMode=()=>{scene&&scene();scene=null;buildScene();};
mobile.addEventListener('change',onMode);

function mountDesktopRoad(){
const stage=root.querySelector('.events-road-art');
stage.innerHTML="<svg id=\"cinemaRoad\" viewBox=\"0 0 1200 760\" preserveAspectRatio=\"xMidYMid slice\" xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\">\n<defs>\n<linearGradient id=\"cinRibbon\" x1=\"0\" y1=\"1\" x2=\"1\" y2=\"0\"><stop stop-color=\"#993fd3\"/><stop offset=\".5\" stop-color=\"#8538c3\"/><stop offset=\"1\" stop-color=\"#6e28ab\"/></linearGradient>\n<radialGradient id=\"cinBg\"><stop stop-color=\"#fff\"/><stop offset=\"1\" stop-color=\"#f4edfc\"/></radialGradient>\n<linearGradient id=\"cinTarget\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop stop-color=\"#e0d6e5\"/><stop offset=\"1\" stop-color=\"#a18caa\"/></linearGradient>\n<linearGradient id=\"cinSky\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop stop-color=\"#55529a\"/><stop offset=\".65\" stop-color=\"#ca9ad2\"/><stop offset=\"1\" stop-color=\"#ffddd0\"/></linearGradient>\n<linearGradient id=\"cinStoneSky\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop stop-color=\"#a5a6cd\"/><stop offset=\".7\" stop-color=\"#f9d2ba\"/><stop offset=\"1\" stop-color=\"#ddab99\"/></linearGradient>\n<linearGradient id=\"cinStone\" x1=\"0\" y1=\"0\" x2=\".3\" y2=\"1\"><stop stop-color=\"#cfbba8\"/><stop offset=\".5\" stop-color=\"#8b818b\"/><stop offset=\"1\" stop-color=\"#494651\"/></linearGradient>\n<filter id=\"cinShadow\" x=\"-40%\" y=\"-30%\" width=\"190%\" height=\"190%\"><feDropShadow dx=\"5\" dy=\"12\" stdDeviation=\"10\" flood-color=\"#423153\" flood-opacity=\".22\"/></filter>\n<filter id=\"cinGlow\"><feGaussianBlur stdDeviation=\"4\"/></filter>\n<clipPath id=\"cinCardClip\"><rect x=\"-79\" y=\"-257\" width=\"158\" height=\"228\" rx=\"23\"/></clipPath>\n<g id=\"cinFrame\"><path d=\"M0 0V-25 M-13 0H13\" fill=\"none\" stroke=\"#29213e\" stroke-width=\"6\"/><rect x=\"-84\" y=\"-262\" width=\"168\" height=\"238\" rx=\"28\" fill=\"white\" filter=\"url(#cinShadow)\"/></g>\n<g id=\"cinArt0\" clip-path=\"url(#cinCardClip)\"><rect x=\"-80\" y=\"-208\" width=\"160\" height=\"180\" fill=\"url(#cinTarget)\"/><g transform=\"translate(-36 -117) rotate(-23)\"><ellipse rx=\"89\" ry=\"113\" fill=\"#45414c\"/><ellipse rx=\"69\" ry=\"89\" fill=\"#e9e4e9\"/><ellipse rx=\"49\" ry=\"65\" fill=\"#514a59\"/><ellipse rx=\"32\" ry=\"44\" fill=\"#eee8ed\"/><ellipse rx=\"14\" ry=\"20\" fill=\"#913ac5\"/></g><g transform=\"translate(-36 -117) rotate(-43)\"><path d=\"M0 0H22\" stroke=\"#cdb293\" stroke-width=\"4\" stroke-linecap=\"round\"/><path d=\"M21 0H112\" stroke=\"#69298d\" stroke-width=\"7\" stroke-linecap=\"round\"/><path d=\"M22 0H40\" stroke=\"#dfc6a1\" stroke-width=\"7\" stroke-dasharray=\"2 2\"/><path d=\"M85 0C99 -31 124 -28 120 -13L112 0C134 8 118 24 100 16Z\" fill=\"#963dc7\"/></g></g>\n<g id=\"cinArt1\" clip-path=\"url(#cinCardClip)\"><rect x=\"-80\" y=\"-208\" width=\"160\" height=\"180\" fill=\"url(#cinSky)\"/><g transform=\"translate(3 -125) rotate(23)\"><path d=\"M-8 22Q-24 67 0 110Q24 67 8 22Z\" fill=\"#ffc28b\" filter=\"url(#cinGlow)\"/><path d=\"M-6 23Q-10 60 0 97Q10 60 6 23Z\" fill=\"#fff2c7\"/><path d=\"M-12 -23Q-11 -48 0 -65Q11 -48 12 -23V20H-12Z\" fill=\"#fbefed\"/><path d=\"M-12 -23Q-11 -48 0 -65Q11 -48 12 -23Z\" fill=\"#383859\"/><path d=\"M0 -22V20H12V-22Z\" fill=\"#c4b6c6\"/><path d=\"M-12 0L-23 25V36L-12 20Z M12 0L23 25V36L12 20Z\" fill=\"#ad6867\"/><rect x=\"-10\" y=\"20\" width=\"20\" height=\"7\" rx=\"2\" fill=\"#524355\"/></g><g fill=\"#f5d9d8\"><circle cx=\"-76\" cy=\"-43\" r=\"24\"/><circle cx=\"-44\" cy=\"-45\" r=\"25\"/><circle cx=\"-14\" cy=\"-40\" r=\"19\"/><circle cx=\"15\" cy=\"-50\" r=\"25\"/><circle cx=\"45\" cy=\"-43\" r=\"24\"/><circle cx=\"75\" cy=\"-47\" r=\"25\"/></g><g fill=\"#d6abc5\"><circle cx=\"-57\" cy=\"-29\" r=\"21\"/><circle cx=\"-25\" cy=\"-24\" r=\"19\"/><circle cx=\"20\" cy=\"-29\" r=\"21\"/><circle cx=\"58\" cy=\"-25\" r=\"23\"/></g></g>\n<g id=\"cinArt2\" clip-path=\"url(#cinCardClip)\"><rect x=\"-80\" y=\"-208\" width=\"160\" height=\"180\" fill=\"#d6d1cc\"/><rect x=\"-80\" y=\"-208\" width=\"35\" height=\"180\" fill=\"#edebe6\"/><rect x=\"-80\" y=\"-71\" width=\"160\" height=\"45\" fill=\"#c9b9b0\"/><g stroke=\"#667c62\" fill=\"#87996d\" stroke-width=\"4\"><path d=\"M-56 -79V-151 M-56 -122Q-82 -158 -68 -166Q-49 -153 -56 -122 M-56 -118Q-26 -163 -29 -144Q-38 -126 -56 -118\"/></g><g transform=\"translate(8 -114) rotate(-8)\"><rect x=\"-53\" y=\"-39\" width=\"108\" height=\"80\" rx=\"5\" fill=\"#24222c\"/><rect x=\"-48\" y=\"-34\" width=\"98\" height=\"70\" rx=\"2\" fill=\"#f3ecff\"/><g fill=\"#a368e1\"><rect x=\"-40\" y=\"11\" width=\"11\" height=\"13\"/><rect x=\"-25\" y=\"5\" width=\"11\" height=\"19\"/><rect x=\"-10\" y=\"-1\" width=\"11\" height=\"25\"/><rect x=\"5\" y=\"-9\" width=\"11\" height=\"33\"/><rect x=\"20\" y=\"-17\" width=\"11\" height=\"41\"/><rect x=\"35\" y=\"-26\" width=\"10\" height=\"50\"/></g><circle cx=\"30\" cy=\"-24\" r=\"10\" fill=\"#7d37bc\"/><path d=\"M25 -24L29 -20L35 -28\" fill=\"none\" stroke=\"white\" stroke-width=\"2\" stroke-linecap=\"round\"/><path d=\"M-53 41H55L72 55H-68Z\" fill=\"#a8a5ad\"/><path d=\"M-68 55H72L65 61H-61Z\" fill=\"#777480\"/><path d=\"M-16 44H20L25 51H-21Z\" fill=\"#dcd9df\"/></g></g>\n<g id=\"cinArt3\" clip-path=\"url(#cinCardClip)\"><rect x=\"-80\" y=\"-208\" width=\"160\" height=\"180\" fill=\"url(#cinStoneSky)\"/><path d=\"M-80 -53Q-40 -83 0 -60T80 -55V-28H-80Z\" fill=\"#9a8993\"/><ellipse cy=\"-46\" rx=\"62\" ry=\"12\" fill=\"#6e606b\" opacity=\".5\"/><ellipse cx=\"-3\" cy=\"-59\" rx=\"49\" ry=\"20\" transform=\"rotate(-8 -3 -59)\" fill=\"url(#cinStone)\"/><ellipse cx=\"2\" cy=\"-86\" rx=\"40\" ry=\"16\" transform=\"rotate(-9 2 -86)\" fill=\"url(#cinStone)\"/><ellipse cx=\"-4\" cy=\"-110\" rx=\"32\" ry=\"14\" transform=\"rotate(-11 -4 -110)\" fill=\"url(#cinStone)\"/><ellipse cx=\"2\" cy=\"-132\" rx=\"25\" ry=\"12\" transform=\"rotate(-13 2 -132)\" fill=\"url(#cinStone)\"/><ellipse cx=\"6\" cy=\"-151\" rx=\"19\" ry=\"9\" transform=\"rotate(-15 6 -151)\" fill=\"url(#cinStone)\"/></g>\n</defs>\n\n\n<path id=\"cinGhost\" fill=\"#e8d9f4\" opacity=\".45\"/><path id=\"cinRoadFill\" fill=\"url(#cinRibbon)\"/><g id=\"cinBoards\"/>\n</svg>";
const svg=stage.querySelector('svg');
const NS='http://www.w3.org/2000/svg';
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>x*x*(3-2*x);
const mix=(a,b,t)=>a+(b-a)*t;
// Cubic Bézier road segments, in ground-plane (x,z) coordinates.
const segments=[
[[-530,-180],[-560,350],[590,510],[590,850]],
[[590,850],[590,1190],[-650,1220],[-650,1570]],
[[-650,1570],[-650,1920],[850,2110],[850,2460]]
];
function bezier(seg,t){const u=1-t;const a=seg[0],b=seg[1],c=seg[2],d=seg[3];return [u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t*t*t*d[0],u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t*t*t*d[1]];}
// Perspective projection of the ground plane.
function project(x,z){const s=1/(1+z/3500);return [600+x*s,760-500*(z/(z+1900))/(2460/4360)];}
const raw=[];
for(let k=0;k<3;k++)for(let j=0;j<=240;j++){if(k&&j===0)continue;raw.push(bezier(segments[k],j/240));}
let length=0;
const points=raw.map((p,i)=>{if(i)length+=Math.hypot(p[0]-raw[i-1][0],p[1]-raw[i-1][1]);const a=raw[Math.max(0,i-1)],b=raw[Math.min(raw.length-1,i+1)];const dx=b[0]-a[0],dz=b[1]-a[1],n=Math.hypot(dx,dz)||1;return {x:p[0],z:p[1],nx:-dz/n,nz:dx/n,d:length};});
function edge(p,w,side){return project(p.x+p.nx*w*side,p.z+p.nz*w*side);}
// Reveal a tapered ribbon along the road, not a constant-width stroke.
function road(progress,tip=true){
const limit=length*progress;if(limit<1)return '';
const left=[],right=[];
function add(p){const depth=clamp(p.z/2460);const w=104*Math.pow(1-depth,1.4)+9;const cap=tip?Math.sqrt(Math.max(0,1-Math.pow(1-clamp((limit-p.d)/55),2))):1;left.push(edge(p,w*cap,1));right.push(edge(p,w*cap,-1));}
for(let i=0;i<points.length;i++){const p=points[i];if(p.d<=limit){add(p);continue;}const a=points[i-1],t=(limit-a.d)/(p.d-a.d);add({x:mix(a.x,p.x,t),z:mix(a.z,p.z,t),nx:mix(a.nx,p.nx,t),nz:mix(a.nz,p.nz,t),d:limit});break;}
const xy=p=>p.map(v=>v.toFixed(2)).join(' ');return 'M '+left.map(xy).join(' L ')+' L '+right.reverse().map(xy).join(' L ')+' Z';}
root.querySelector('#cinGhost').setAttribute('d',road(1,false));

const boardRoot=root.querySelector('#cinBoards');
svg.removeAttribute('aria-hidden');svg.setAttribute('role','group');svg.setAttribute('aria-label','Recent events along the event road');
const modal=makeModal();
let activeOrigin=null;
function openEvent(item,origin){
 activeOrigin=origin;const from=origin.getBoundingClientRect();
 modal.open(item,from);
}
const indices=[60,240,382,608,720], scales=[1.12,.84,.76,.67,.55];
const boards=events.map((item,i)=>{
 const p=points[indices[i]], xy=project(p.x,p.z), g=document.createElementNS(NS,'g');
 g.classList.add('event-road-card');g.setAttribute('role','button');g.setAttribute('tabindex','0');g.setAttribute('aria-haspopup','dialog');g.setAttribute('aria-label','View details for '+item.title);g.dataset.eventIndex=String(i);
 g.setAttribute('transform',`translate(${xy[0]} ${xy[1]}) scale(${scales[i]})`);
 const image=document.createElementNS(NS,'image');
 g.innerHTML='<g class="rise"><use href="#cinFrame"/></g>';
 image.setAttribute('href',assetBase+item.image);image.setAttribute('x','-79');image.setAttribute('y','-257');image.setAttribute('width','158');image.setAttribute('height','228');image.setAttribute('preserveAspectRatio','xMidYMid slice');image.setAttribute('clip-path','url(#cinCardClip)');
 g.firstElementChild.appendChild(image);
 const label=document.createElementNS(NS,'text');label.setAttribute('x','0');label.setAttribute('text-anchor','middle');label.setAttribute('font-size','19');label.setAttribute('font-weight','800');label.setAttribute('fill','#101735');label.setAttribute('stroke','#fff');label.setAttribute('stroke-width','5');label.setAttribute('stroke-linejoin','round');label.setAttribute('paint-order','stroke');
 const words=item.title.split(/\s+/), lines=[''];for(const word of words){const line=lines.length-1;if((lines[line]+' '+word).trim().length>22&&lines[line]){if(lines.length===2){lines[1]=lines[1].replace(/…?$/,'…');break;}lines.push(word);}else lines[line]=(lines[line]+' '+word).trim();}lines.forEach((line,index)=>{const part=document.createElementNS(NS,'tspan');part.setAttribute('x','0');part.setAttribute('y',String(-278-(lines.length-1-index)*22));part.textContent=line;label.appendChild(part);});g.firstElementChild.appendChild(label);
 g.addEventListener('click',()=>openEvent(item,g));g.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();openEvent(item,g);}});
 boardRoot.insertBefore(g,boardRoot.firstChild);return {g,content:g.firstElementChild};
});
let frame=0,current=0,last=0,stopped=false,idle=0;
const track=root.querySelector('.events-road-track');
const roadFillEl=root.querySelector('#cinRoadFill');
root.classList.add('events-animated');
const observer=new IntersectionObserver(entries=>{if(entries[0].isIntersecting){root.classList.add('events-visible');observer.disconnect();}},{threshold:0});observer.observe(root.querySelector('.events-road-sticky'));
function tick(now){
 if(stopped)return;
 const rect=track.getBoundingClientRect();
 const range=Math.max(1,rect.height-innerHeight),target=clamp(-rect.top/range);
 const dt=last?Math.min(50,now-last):16;last=now;
 current=reduced.matches?target:current+(target-current)*(1-Math.exp(-dt/95));
 roadFillEl.setAttribute('d',road(current));
 boards.forEach((board,i)=>{const progress=clamp((current-i*.19-.05)/.15);board.g.style.opacity=String(progress);board.g.style.pointerEvents=progress>.82?'auto':'none';board.g.setAttribute('tabindex',progress>.82?'0':'-1');board.content.setAttribute('transform',`translate(0 ${(1-progress)*35}) scale(${.9+.1*progress})`);});
 /* Pause as soon as the eased progress has converged: an idle rAF that
    re-reads track geometry and rewrites road paths and board transforms
    every frame is pure scroll-cost while nothing on screen moves. A scroll
    event, a layout change (ResizeObserver), or the track observer at the
    section edges wakes it again. */
 if(Math.abs(target-current)<.0015){if(++idle>2){frame=0;last=0;idle=0;return;}}else idle=0;
 frame=requestAnimationFrame(tick);
}
const wake=()=>{if(!stopped&&!frame)frame=requestAnimationFrame(tick);};
window.addEventListener('scroll',wake,{passive:true});
const roTrack=new ResizeObserver(wake);roTrack.observe(track);
const trackObserver=new IntersectionObserver(entries=>{
 if(entries[0].isIntersecting){const rect=track.getBoundingClientRect();current=clamp(-rect.top/Math.max(1,rect.height-innerHeight));last=0;if(!frame)frame=requestAnimationFrame(tick);}
 else {cancelAnimationFrame(frame);frame=0;}
},{rootMargin:'200px 0px'});
trackObserver.observe(track);
return ()=>{stopped=true;cancelAnimationFrame(frame);observer.disconnect();trackObserver.disconnect();roTrack.disconnect();window.removeEventListener('scroll',wake);modal.dispose();root.classList.remove('events-visible');stage.replaceChildren();};
}

/* ------------------------- the mobile portrait road ------------------------- */
function mountMobileRoad(){
 const stage=root.querySelector('.events-road-art');
 /* Card geometry: a self-contained billboard — poster on top, title set INSIDE
    the frame's caption strip (never floating above it, so nothing can clip at
    the stage's top edge and titles never truncate to ellipses on the road).
    At a 390-unit scene that is a 196×254 card — half the poster width. */
 const VW=390,SCENE_H=2150,STROKE=26,CARD_W=196,CARD_H=254,IMG_H=179;
 stage.innerHTML=`<svg id="cinemaRoad" viewBox="0 0 ${VW} ${SCENE_H}" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<defs>
<linearGradient id="cinRibbon" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#a557dd"/><stop offset=".5" stop-color="#8538c3"/><stop offset="1" stop-color="#6e28ab"/></linearGradient>
<filter id="cinShadow" x="-40%" y="-30%" width="190%" height="190%"><feDropShadow dx="4" dy="10" stdDeviation="9" flood-color="#423153" flood-opacity=".25"/></filter>
<clipPath id="cinCardClip"><rect x="${-CARD_W/2+5}" y="${-273}" width="${CARD_W-10}" height="${CARD_H-10}" rx="24"/></clipPath>
<g id="cinFrame"><path d="M0 0V-25 M-13 0H13" fill="none" stroke="#29213e" stroke-width="6"/><rect x="${-CARD_W/2}" y="${-278}" width="${CARD_W}" height="${CARD_H}" rx="30" fill="white" filter="url(#cinShadow)"/></g>
</defs>
<path id="cinGhost" fill="none" stroke="#e8d9f4" stroke-width="${STROKE}" stroke-linecap="round"/>
<path id="cinRoadFill" fill="none" stroke="url(#cinRibbon)" stroke-width="${STROKE}" stroke-linecap="round"/>
<g id="cinBoards"/>
</svg>`;
 const svg=stage.querySelector('svg');
 const NS='http://www.w3.org/2000/svg';
 const clamp01=x=>Math.max(0,Math.min(1,x));
 /* The journey: one continuous S-curve down a 2150-unit scene — short enough
    that consecutive billboards stay in each other's sight (the road always
    carries one card entering while another leaves) while still spreading the
    five events along a full scene of drawing. */
 const ROAD='M 195 200 C 285 330 105 400 118 560 C 130 700 305 760 288 930 C 272 1090 96 1130 108 1300 C 120 1450 300 1500 290 1660 C 282 1800 130 1840 150 1990 C 160 2060 190 2085 195 2100';
 svg.querySelector('#cinGhost').setAttribute('d',ROAD);
 svg.querySelector('#cinRoadFill').setAttribute('d',ROAD);
 const fill=svg.querySelector('#cinRoadFill');
 const L=fill.getTotalLength();
 fill.style.strokeDasharray=String(L);
 fill.style.strokeDashoffset=String(L);
 // Sample the road so cards can sit exactly on it, alternating flanks.
 const SAMPLES=640,roadPts=[];
 for(let i=0;i<=SAMPLES;i++)roadPts.push(fill.getPointAtLength(L*i/SAMPLES));
 const at=f=>roadPts[Math.round(clamp01(f)*SAMPLES)];
 /* Card anchors spaced ~420 units apart down the scene — with a 565px stage
    that keeps one and a half cards visible at all times: the journey reads as
    a continuous stream, not stations separated by empty road. */
 const FR=[.11,.315,.525,.74,.925],FLANK=[-1,1,-1,1,-1];
 const modal=makeModal();
 const boardRoot=svg.querySelector('#cinBoards');
 let stopped=false,frame=0,current=0,last=0;
 const cards=[];
 events.forEach((item,i)=>{
  const p=at(FR[i]);
  const cx=Math.min(VW-CARD_W/2-4,Math.max(CARD_W/2+4,p.x+FLANK[i]*88));
  const g=document.createElementNS(NS,'g');
  g.classList.add('event-road-card');
  g.setAttribute('role','button');g.setAttribute('tabindex','0');g.setAttribute('aria-haspopup','dialog');g.setAttribute('aria-label','View details for '+item.title);
  const inner=document.createElementNS(NS,'g');
  inner.setAttribute('class','rise');
  inner.innerHTML='<use href="#cinFrame"/>';
  const image=document.createElementNS(NS,'image');
  image.setAttribute('href',assetBase+item.image);image.setAttribute('x',String(-CARD_W/2+5));image.setAttribute('y','-273');image.setAttribute('width',String(CARD_W-10));image.setAttribute('height',String(IMG_H));image.setAttribute('preserveAspectRatio','xMidYMid slice');image.setAttribute('clip-path','url(#cinCardClip)');
  inner.appendChild(image);
  // Caption strip inside the frame's lower band: the title always rides with
  // the card, wraps up to four lines, and never clips against the stage edge.
  const caption=document.createElementNS(NS,'text');
  caption.setAttribute('x','0');caption.setAttribute('text-anchor','middle');caption.setAttribute('font-size','14.5');caption.setAttribute('font-weight','800');caption.setAttribute('fill','#101735');caption.setAttribute('stroke','#fff');caption.setAttribute('stroke-width','4');caption.setAttribute('stroke-linejoin','round');caption.setAttribute('paint-order','stroke');
  const words=item.title.split(/\s+/),lines=[''];
  for(const word of words){const line=lines.length-1;if((lines[line]+' '+word).trim().length>20&&lines[line]){if(lines.length===3){lines[2]=lines[2].replace(/…?$/,'…');break;}lines.push(word);}else lines[line]=(lines[line]+' '+word).trim();}
  // Caption strip: y -94..-29 (65 units) under the 179-unit poster. The block is
  // vertically centred in the strip for any of 1-3 lines.
  lines.forEach((text,index)=>{const part=document.createElementNS(NS,'tspan');part.setAttribute('x','0');part.setAttribute('y',(-56.5-(lines.length-1-2*index)*8.5).toFixed(1));part.textContent=text;caption.appendChild(part);});
  inner.appendChild(caption);
  g.appendChild(inner);
  const tilt=(FLANK[i]*-3.5).toFixed(1);
  g.setAttribute('transform',`translate(${cx.toFixed(1)} ${p.y.toFixed(1)}) rotate(${tilt})`);
  g.addEventListener('click',()=>modal.open(item,g.getBoundingClientRect()));
  g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();modal.open(item,g.getBoundingClientRect());}});
  boardRoot.appendChild(g);
  cards.push({g,inner,y:p.y,cx});
 });
 root.classList.add('events-animated');
 const visible0=new IntersectionObserver(entries=>{if(entries[0].isIntersecting){root.classList.add('events-visible');visible0.disconnect();}},{threshold:0});
 visible0.observe(root.querySelector('.events-road-sticky'));
 /* Archive cards on phones open the same detail modal — a tap is a tap;
    the two-column focus-expand dance is a desktop pointer concept. */
 const byTitle=new Map((archiveEvents||[]).map(e=>[e.title,e]));
 const unbindArchive=[...root.querySelectorAll('.events-card')].map(card=>{
  const item=byTitle.get(card.querySelector('h3')?.textContent?.trim());
  if(!item)return ()=>{};
  const handler=()=>modal.open(item,card.querySelector('img')?.getBoundingClientRect()||card.getBoundingClientRect());
  card.addEventListener('click',handler);
  return ()=>card.removeEventListener('click',handler);
 });
 let sceneH=0,winH=0,scale=1;
 function measure(){
  const r=stage.getBoundingClientRect();
  scale=r.width/VW;
  sceneH=SCENE_H*scale;
  winH=r.height;
 }
 measure();
 const onResize=()=>{measure();};
 window.addEventListener('resize',onResize,{passive:true});
 function render(){
  const offset=clamp01(current)*(Math.max(0,sceneH-winH));
  svg.style.transform=`translate3d(0,${-offset.toFixed(1)}px,0)`;
  fill.style.strokeDashoffset=String(L*(1-clamp01(current*1.06)));
  cards.forEach(card=>{
   const screenY=card.y*scale-offset;            // card anchor, stage-relative
   // Reveal keyed to the card's full frame (title included — it lives inside
   // the frame now): the card starts rising the moment its top edge breaks
   // into the window and is fully seated ~170px later.
   const reveal=clamp01((winH*.98-(screenY-273*scale))/170);
   card.g.style.opacity=String(reveal);
   card.g.style.pointerEvents=reveal>.55?'auto':'none';
   card.g.setAttribute('tabindex',reveal>.55?'0':'-1');
   card.inner.setAttribute('transform',`translate(0 ${((1-reveal)*46).toFixed(1)}) scale(${(.9+.1*reveal).toFixed(3)})`);
  });
 }
 const track=root.querySelector('.events-road-track');
 let idle=0;
 function tick(now){
  if(stopped)return;
  const rect=track.getBoundingClientRect();
  const range=Math.max(1,rect.height-innerHeight),target=clamp01(-rect.top/range);
  const dt=last?Math.min(50,now-last):16;last=now;
  current=reduced.matches?target:current+(target-current)*(1-Math.exp(-dt/110));
  render();
  /* Same settle-and-pause as the desktop road: the eased camera halts its
     rAF once converged, and any scroll event or layout change wakes it. */
  if(Math.abs(target-current)<.0015){if(++idle>2){frame=0;last=0;idle=0;return;}}else idle=0;
  frame=requestAnimationFrame(tick);
 }
 const wake=()=>{if(!stopped&&!frame)frame=requestAnimationFrame(tick);};
 window.addEventListener('scroll',wake,{passive:true});
 const roTrack=new ResizeObserver(wake);roTrack.observe(track);
 const trackObserver=new IntersectionObserver(entries=>{
  if(entries[0].isIntersecting){const rect=track.getBoundingClientRect();current=clamp01(-rect.top/Math.max(1,rect.height-innerHeight));last=0;measure();if(!frame)frame=requestAnimationFrame(tick);}
  else{cancelAnimationFrame(frame);frame=0;}
 },{rootMargin:'150px 0px'});
 trackObserver.observe(track);
 return ()=>{stopped=true;cancelAnimationFrame(frame);visible0.disconnect();trackObserver.disconnect();roTrack.disconnect();window.removeEventListener('scroll',wake);window.removeEventListener('resize',onResize);unbindArchive.forEach(fn=>fn());modal.dispose();root.classList.remove('events-visible');stage.replaceChildren();svg.style.transform='';};
}

/* The shared detail modal (both scenes use the same presentation). */
function makeModal(){
 const modal=document.createElement('dialog');modal.className='event-detail-dialog';modal.setAttribute('aria-labelledby','event-detail-title');
 const panel=document.createElement('div');panel.className='event-detail-panel';
 const close=document.createElement('button');close.className='event-detail-close';close.type='button';close.setAttribute('aria-label','Close event details');close.textContent='×';
 const visual=document.createElement('div');visual.className='event-detail-visual';
 const poster=document.createElement('img');poster.className='event-detail-poster';poster.alt='';visual.append(poster);
 const copy=document.createElement('div');copy.className='event-detail-copy';
 const kicker=document.createElement('p');kicker.className='event-detail-kicker';
 const date=document.createElement('span');date.className='event-detail-date';
 const title=document.createElement('h2');title.id='event-detail-title';
 const description=document.createElement('p');description.className='event-detail-description';
 const footer=document.createElement('div');footer.className='event-detail-footer';
 const label=document.createElement('span');label.className='event-detail-label';label.textContent='IEEE SB VJEC / COMMUNITY';
 const back=document.createElement('button');back.className='event-detail-back';back.type='button';back.textContent='Back to the event path';
 footer.append(label,back);copy.append(kicker,date,title,description,footer);panel.append(close,visual,copy);modal.append(panel);root.append(modal);
 let activeOrigin=null;
 function open(item,fromRect){
  activeOrigin=fromRect;
  kicker.textContent='EVENT JOURNEY / '+(item.date||[]).join(' ');date.textContent=(item.date||[]).join(' ')||'IEEE SB VJEC';
  title.textContent=item.title;description.textContent=item.description;poster.src=assetBase+item.image;poster.alt=item.title+' event poster';
  modal.showModal();document.body.classList.add('event-detail-open');
  if(!reduced.matches&&fromRect){requestAnimationFrame(()=>{const to=poster.getBoundingClientRect();poster.animate([{transform:`translate(${fromRect.left-to.left}px,${fromRect.top-to.top}px) scale(${fromRect.width/to.width},${fromRect.height/to.height})`,borderRadius:'24px',opacity:.72},{transform:'none',borderRadius:'18px',opacity:1}],{duration:620,easing:'cubic-bezier(.2,.8,.2,1)'});copy.animate([{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'none'}],{duration:450,delay:130,fill:'backwards'});});}
  else if(!reduced.matches){copy.animate([{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'none'}],{duration:450,fill:'backwards'});}
 }
 const doClose=()=>{if(modal.open)modal.close();};
 close.addEventListener('click',doClose);back.addEventListener('click',doClose);
 modal.addEventListener('click',event=>{if(event.target===modal)doClose();});
 modal.addEventListener('close',()=>{document.body.classList.remove('event-detail-open');activeOrigin=null;});
 return {open,dispose(){close.removeEventListener('click',doClose);back.removeEventListener('click',doClose);modal.close();document.body.classList.remove('event-detail-open');modal.remove();}};
}

return ()=>{mobile.removeEventListener('change',onMode);scene&&scene();scene=null;archiveObserver.disconnect();root.classList.remove('events-visible','events-animated','archive-in');};
}
