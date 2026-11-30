export function mountEvents(root, events, assetBase='/events/'){
const stage=root.querySelector('.events-road-art');
stage.innerHTML="<svg id=\"cinemaRoad\" viewBox=\"0 0 1200 760\" preserveAspectRatio=\"none\" xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\">\n<defs>\n<linearGradient id=\"cinRibbon\" x1=\"0\" y1=\"1\" x2=\"1\" y2=\"0\"><stop stop-color=\"#993fd3\"/><stop offset=\".5\" stop-color=\"#8538c3\"/><stop offset=\"1\" stop-color=\"#6e28ab\"/></linearGradient>\n<radialGradient id=\"cinBg\"><stop stop-color=\"#fff\"/><stop offset=\"1\" stop-color=\"#f4edfc\"/></radialGradient>\n<linearGradient id=\"cinTarget\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop stop-color=\"#e0d6e5\"/><stop offset=\"1\" stop-color=\"#a18caa\"/></linearGradient>\n<linearGradient id=\"cinSky\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop stop-color=\"#55529a\"/><stop offset=\".65\" stop-color=\"#ca9ad2\"/><stop offset=\"1\" stop-color=\"#ffddd0\"/></linearGradient>\n<linearGradient id=\"cinStoneSky\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop stop-color=\"#a5a6cd\"/><stop offset=\".7\" stop-color=\"#f9d2ba\"/><stop offset=\"1\" stop-color=\"#ddab99\"/></linearGradient>\n<linearGradient id=\"cinStone\" x1=\"0\" y1=\"0\" x2=\".3\" y2=\"1\"><stop stop-color=\"#cfbba8\"/><stop offset=\".5\" stop-color=\"#8b818b\"/><stop offset=\"1\" stop-color=\"#494651\"/></linearGradient>\n<filter id=\"cinShadow\" x=\"-40%\" y=\"-30%\" width=\"190%\" height=\"190%\"><feDropShadow dx=\"5\" dy=\"12\" stdDeviation=\"10\" flood-color=\"#423153\" flood-opacity=\".22\"/></filter>\n<filter id=\"cinGlow\"><feGaussianBlur stdDeviation=\"4\"/></filter>\n<clipPath id=\"cinCardClip\"><rect x=\"-79\" y=\"-257\" width=\"158\" height=\"228\" rx=\"23\"/></clipPath>\n<g id=\"cinFrame\"><path d=\"M0 0V-25 M-13 0H13\" fill=\"none\" stroke=\"#29213e\" stroke-width=\"6\"/><rect x=\"-84\" y=\"-262\" width=\"168\" height=\"238\" rx=\"28\" fill=\"white\" filter=\"url(#cinShadow)\"/></g>\n<g id=\"cinArt0\" clip-path=\"url(#cinCardClip)\"><rect x=\"-80\" y=\"-208\" width=\"160\" height=\"180\" fill=\"url(#cinTarget)\"/><g transform=\"translate(-36 -117) rotate(-23)\"><ellipse rx=\"89\" ry=\"113\" fill=\"#45414c\"/><ellipse rx=\"69\" ry=\"89\" fill=\"#e9e4e9\"/><ellipse rx=\"49\" ry=\"65\" fill=\"#514a59\"/><ellipse rx=\"32\" ry=\"44\" fill=\"#eee8ed\"/><ellipse rx=\"14\" ry=\"20\" fill=\"#913ac5\"/></g><g transform=\"translate(-36 -117) rotate(-43)\"><path d=\"M0 0H22\" stroke=\"#cdb293\" stroke-width=\"4\" stroke-linecap=\"round\"/><path d=\"M21 0H112\" stroke=\"#69298d\" stroke-width=\"7\" stroke-linecap=\"round\"/><path d=\"M22 0H40\" stroke=\"#dfc6a1\" stroke-width=\"7\" stroke-dasharray=\"2 2\"/><path d=\"M85 0C99 -31 124 -28 120 -13L112 0C134 8 118 24 100 16Z\" fill=\"#963dc7\"/></g></g>\n<g id=\"cinArt1\" clip-path=\"url(#cinCardClip)\"><rect x=\"-80\" y=\"-208\" width=\"160\" height=\"180\" fill=\"url(#cinSky)\"/><g transform=\"translate(3 -125) rotate(23)\"><path d=\"M-8 22Q-24 67 0 110Q24 67 8 22Z\" fill=\"#ffc28b\" filter=\"url(#cinGlow)\"/><path d=\"M-6 23Q-10 60 0 97Q10 60 6 23Z\" fill=\"#fff2c7\"/><path d=\"M-12 -23Q-11 -48 0 -65Q11 -48 12 -23V20H-12Z\" fill=\"#fbefed\"/><path d=\"M-12 -23Q-11 -48 0 -65Q11 -48 12 -23Z\" fill=\"#383859\"/><path d=\"M0 -22V20H12V-22Z\" fill=\"#c4b6c6\"/><path d=\"M-12 0L-23 25V36L-12 20Z M12 0L23 25V36L12 20Z\" fill=\"#ad6867\"/><rect x=\"-10\" y=\"20\" width=\"20\" height=\"7\" rx=\"2\" fill=\"#524355\"/></g><g fill=\"#f5d9d8\"><circle cx=\"-76\" cy=\"-43\" r=\"24\"/><circle cx=\"-44\" cy=\"-45\" r=\"25\"/><circle cx=\"-14\" cy=\"-40\" r=\"19\"/><circle cx=\"15\" cy=\"-50\" r=\"25\"/><circle cx=\"45\" cy=\"-43\" r=\"24\"/><circle cx=\"75\" cy=\"-47\" r=\"25\"/></g><g fill=\"#d6abc5\"><circle cx=\"-57\" cy=\"-29\" r=\"21\"/><circle cx=\"-25\" cy=\"-24\" r=\"19\"/><circle cx=\"20\" cy=\"-29\" r=\"21\"/><circle cx=\"58\" cy=\"-25\" r=\"23\"/></g></g>\n<g id=\"cinArt2\" clip-path=\"url(#cinCardClip)\"><rect x=\"-80\" y=\"-208\" width=\"160\" height=\"180\" fill=\"#d6d1cc\"/><rect x=\"-80\" y=\"-208\" width=\"35\" height=\"180\" fill=\"#edebe6\"/><rect x=\"-80\" y=\"-71\" width=\"160\" height=\"45\" fill=\"#c9b9b0\"/><g stroke=\"#667c62\" fill=\"#87996d\" stroke-width=\"4\"><path d=\"M-56 -79V-151 M-56 -122Q-82 -158 -68 -166Q-49 -153 -56 -122 M-56 -118Q-26 -163 -29 -144Q-38 -126 -56 -118\"/></g><g transform=\"translate(8 -114) rotate(-8)\"><rect x=\"-53\" y=\"-39\" width=\"108\" height=\"80\" rx=\"5\" fill=\"#24222c\"/><rect x=\"-48\" y=\"-34\" width=\"98\" height=\"70\" rx=\"2\" fill=\"#f3ecff\"/><g fill=\"#a368e1\"><rect x=\"-40\" y=\"11\" width=\"11\" height=\"13\"/><rect x=\"-25\" y=\"5\" width=\"11\" height=\"19\"/><rect x=\"-10\" y=\"-1\" width=\"11\" height=\"25\"/><rect x=\"5\" y=\"-9\" width=\"11\" height=\"33\"/><rect x=\"20\" y=\"-17\" width=\"11\" height=\"41\"/><rect x=\"35\" y=\"-26\" width=\"10\" height=\"50\"/></g><circle cx=\"30\" cy=\"-24\" r=\"10\" fill=\"#7d37bc\"/><path d=\"M25 -24L29 -20L35 -28\" fill=\"none\" stroke=\"white\" stroke-width=\"2\" stroke-linecap=\"round\"/><path d=\"M-53 41H55L72 55H-68Z\" fill=\"#a8a5ad\"/><path d=\"M-68 55H72L65 61H-61Z\" fill=\"#777480\"/><path d=\"M-16 44H20L25 51H-21Z\" fill=\"#dcd9df\"/></g></g>\n<g id=\"cinArt3\" clip-path=\"url(#cinCardClip)\"><rect x=\"-80\" y=\"-208\" width=\"160\" height=\"180\" fill=\"url(#cinStoneSky)\"/><path d=\"M-80 -53Q-40 -83 0 -60T80 -55V-28H-80Z\" fill=\"#9a8993\"/><ellipse cy=\"-46\" rx=\"62\" ry=\"12\" fill=\"#6e606b\" opacity=\".5\"/><ellipse cx=\"-3\" cy=\"-59\" rx=\"49\" ry=\"20\" transform=\"rotate(-8 -3 -59)\" fill=\"url(#cinStone)\"/><ellipse cx=\"2\" cy=\"-86\" rx=\"40\" ry=\"16\" transform=\"rotate(-9 2 -86)\" fill=\"url(#cinStone)\"/><ellipse cx=\"-4\" cy=\"-110\" rx=\"32\" ry=\"14\" transform=\"rotate(-11 -4 -110)\" fill=\"url(#cinStone)\"/><ellipse cx=\"2\" cy=\"-132\" rx=\"25\" ry=\"12\" transform=\"rotate(-13 2 -132)\" fill=\"url(#cinStone)\"/><ellipse cx=\"6\" cy=\"-151\" rx=\"19\" ry=\"9\" transform=\"rotate(-15 6 -151)\" fill=\"url(#cinStone)\"/></g>\n</defs>\n\n\n<path id=\"cinGhost\" fill=\"#e8d9f4\" opacity=\".45\"/><path id=\"cinRoadFill\" fill=\"url(#cinRibbon)\"/><g id=\"cinBoards\"/>\n</svg>";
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
function openEvent(item,origin){
 activeOrigin=origin;const from=origin.getBoundingClientRect();
 kicker.textContent='EVENT JOURNEY / '+(item.date||[]).join(' ');date.textContent=(item.date||[]).join(' ')||'IEEE SB VJEC';
 title.textContent=item.title;description.textContent=item.description;poster.src=assetBase+item.image;poster.alt=item.title+' event poster';
 modal.showModal();document.body.classList.add('event-detail-open');
 if(!reduced.matches){requestAnimationFrame(()=>{const to=poster.getBoundingClientRect();poster.animate([{transform:`translate(${from.left-to.left}px,${from.top-to.top}px) scale(${from.width/to.width},${from.height/to.height})`,borderRadius:'24px',opacity:.72},{transform:'none',borderRadius:'18px',opacity:1}],{duration:620,easing:'cubic-bezier(.2,.8,.2,1)'});copy.animate([{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'none'}],{duration:450,delay:130,fill:'backwards'});});}
}
function closeEvent(){if(modal.open)modal.close();}
close.addEventListener('click',closeEvent);back.addEventListener('click',closeEvent);
modal.addEventListener('click',event=>{if(event.target===modal)closeEvent();});
modal.addEventListener('close',()=>{document.body.classList.remove('event-detail-open');activeOrigin?.focus({preventScroll:true});});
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
const reduced=matchMedia('(prefers-reduced-motion: reduce)');let frame=0,current=0,last=0,archiveFrame=0,stopped=false;
root.classList.add('events-animated');
const observer=new IntersectionObserver(entries=>{if(entries[0].isIntersecting){root.classList.add('events-visible');observer.disconnect();}},{threshold:0});observer.observe(root.querySelector('.events-road-sticky'));
function tick(now){
 if(stopped)return;
 const rect=root.querySelector('.events-road-track').getBoundingClientRect();
 const range=Math.max(1,rect.height-innerHeight),target=clamp(-rect.top/range);
 const archiveProgress=clamp((innerHeight-rect.bottom)/(innerHeight*.65));
 root.style.setProperty('--archive-reveal',String(reduced.matches?1:smooth(archiveProgress)));
 const dt=last?Math.min(50,now-last):16;last=now;
 current=reduced.matches?target:current+(target-current)*(1-Math.exp(-dt/95));
 root.querySelector('#cinRoadFill').setAttribute('d',road(current));
 boards.forEach((board,i)=>{const progress=clamp((current-i*.19-.05)/.15);board.g.style.opacity=String(progress);board.g.style.pointerEvents=progress>.82?'auto':'none';board.g.setAttribute('tabindex',progress>.82?'0':'-1');board.content.setAttribute('transform',`translate(0 ${(1-progress)*35}) scale(${.9+.1*progress})`);});
 frame=requestAnimationFrame(tick);
}
function updateArchive(){archiveFrame=0;const rect=root.querySelector('.events-road-track').getBoundingClientRect();const progress=clamp((innerHeight-rect.bottom)/(innerHeight*.65));root.style.setProperty('--archive-reveal',String(reduced.matches?1:smooth(progress)));}
function scheduleArchive(){if(!archiveFrame)archiveFrame=requestAnimationFrame(updateArchive);}
window.addEventListener('scroll',scheduleArchive,{passive:true});window.addEventListener('resize',scheduleArchive,{passive:true});updateArchive();
const trackObserver=new IntersectionObserver(entries=>{
 if(entries[0].isIntersecting){const rect=root.querySelector('.events-road-track').getBoundingClientRect();current=clamp(-rect.top/Math.max(1,rect.height-innerHeight));last=0;if(!frame)frame=requestAnimationFrame(tick);}
 else {cancelAnimationFrame(frame);frame=0;}
},{rootMargin:'200px 0px'});
trackObserver.observe(root.querySelector('.events-road-track'));
return ()=>{stopped=true;cancelAnimationFrame(frame);cancelAnimationFrame(archiveFrame);window.removeEventListener('scroll',scheduleArchive);window.removeEventListener('resize',scheduleArchive);observer.disconnect();trackObserver.disconnect();modal.close();document.body.classList.remove('event-detail-open');root.classList.remove('events-visible','events-animated');root.style.removeProperty('--archive-reveal');stage.replaceChildren();};
}
