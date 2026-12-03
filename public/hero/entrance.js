// Adapted from the user-supplied VJEC landing animation.
// The layer is positioned by the SAME responsive band the fluid reveal uses
// (passed in as getBand): the SVG box always carries the 1600×900 design
// aspect, so the flying letters, hands and poses render at one uniform scale
// on every viewport — undistorted, unclipped, and pixel-identical to the
// resting wordmark they hand over to.
export function mountEntrance(canvas,onComplete,getBand){
const media=matchMedia('(prefers-reduced-motion: reduce)');
if(media.matches){onComplete();return ()=>{};}
const layer=document.createElement('div');layer.className='hero-entrance';layer.setAttribute('aria-hidden','true');
layer.innerHTML="<svg viewBox=\"0 0 1600 900\" preserveAspectRatio=\"none\" aria-hidden=\"true\"><defs>\n<g id=\"peace12\">\n<path d=\"M-13 5 C-13 -7 -16 -13 -22 -23 C-29 -33 -29 -44 -24 -51 L-44 -93 C-48 -102 -43 -110 -36 -110 C-30 -110 -27 -105 -24 -99 L-3 -57 L-1 -105 C-1 -114 6 -119 13 -116 C19 -114 21 -109 20 -102 L16 -57 C24 -61 34 -56 35 -46 C44 -47 50 -40 48 -29 C47 -12 29 -3 13 5 Q0 8 -13 5Z\" fill=\"currentColor\"/>\n<path d=\"M16 -53 C15 -43 17 -34 25 -34 C32 -34 34 -41 34 -46 M34 -44 C33 -34 35 -28 41 -28 C45 -28 47 -32 47 -37\" fill=\"none\" stroke=\"#fafafa\" stroke-width=\"2\" stroke-linecap=\"round\"/>\n<path d=\"M-21 -25 C-26 -32 -22 -40 -14 -42 C-8 -44 1 -39 10 -35 L22 -31 C29 -28 30 -21 24 -18 C18 -15 11 -19 4 -21 L-8 -26\" fill=\"currentColor\" stroke=\"#fafafa\" stroke-width=\"2.1\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>\n<path d=\"M-8 -15 Q-1 -12 7 -13\" stroke=\"#fafafa\" stroke-width=\"1.7\" fill=\"none\" stroke-linecap=\"round\"/>\n</g>\n<g id=\"shaka12\" transform=\"translate(-207 -156)\">\n<path d=\"M193 165 C179 151 167 134 146 120 L118 104 C103 94 110 83 124 87 C145 91 161 102 176 109 C171 94 165 81 173 75 C183 68 193 79 197 94 C191 76 203 69 211 77 C219 83 222 95 223 104 C219 85 230 80 238 89 C244 95 244 106 241 116 C251 100 259 76 270 65 C281 54 292 65 285 80 L262 125 C255 146 243 158 224 169Z\" fill=\"currentColor\"/>\n<g fill=\"currentColor\" stroke=\"#fafafa\" stroke-width=\"2.2\">\n<rect x=\"175\" y=\"76\" width=\"23\" height=\"49\" rx=\"11.5\" transform=\"rotate(-16 186 100)\"/>\n<rect x=\"199\" y=\"76\" width=\"22\" height=\"46\" rx=\"11\" transform=\"rotate(-9 210 99)\"/>\n<rect x=\"222\" y=\"87\" width=\"19\" height=\"34\" rx=\"9.5\" transform=\"rotate(9 232 104)\"/>\n</g></g>\n</defs><g transform=\"translate(28 90) scale(1.42)\"><g transform=\"translate(-46.9 -19.1) scale(1.01 1.13)\"><g id=\"arms12\"></g><g id=\"backs12\"></g><g fill=\"#080808\"><g id=\"V12\"><g transform=\"translate(-125 -160) translate(46.43564356435643 16.90265486725664) scale(1.0313531353135315 0.9274075041635373) translate(0 14.236162361623627)\"><path d=\"M80 160 Q75 160 76 169 L160 395 Q163 403 171 403 H224 Q231 403 234 395 L330 170 Q334 160 322 160 H264 Q256 160 251 170 L210 279 L161 171 Q156 160 148 160Z\"/></g></g><g id=\"J12\"><g transform=\"translate(-360 -160) translate(46.43564356435643 16.90265486725664) scale(1.0313531353135315 0.9274075041635373) translate(0 14.236162361623627)\"><path d=\"M360 172 Q360 161 371 161 H433 Q443 161 443 171 V335 Q443 411 372 411 Q276 411 274 347 Q274 310 299 306 Q314 305 337 324 Q360 330 360 302Z\"/></g></g><g id=\"E12\"><g transform=\"translate(-550 -160) translate(46.43564356435643 16.90265486725664) scale(1.0313531353135315 0.9274075041635373) translate(0 14.236162361623627)\"><path d=\"M461 166.7 Q461 160 470 160 H638 Q645 160 645 167.7 V214.5 H535 V257.6 H636 V316.9 H535 V353.3 H640 Q645 353.3 645 359.9 V396.3 Q645 403 638 403 H469 Q461 403 461 395.3Z\"/></g></g><g id=\"C12\"><g transform=\"translate(-750 -160) translate(46.43564356435643 16.90265486725664) scale(1.0313531353135315 0.9274075041635373) translate(0 14.236162361623627)\"><path d=\"M897 219 L827 250 Q813 216 790 216 Q741 216 741 276 Q741 337 790 337 Q815 337 831 311 L897 339 Q858 408 790 408 Q657 408 657 276 Q657 155 790 155 Q861 155 897 219Z\"/></g></g></g><g id=\"fronts12\"></g><g id=\"poses12\"></g></g></g></svg>";canvas.parentElement.append(layer);const svg=layer.querySelector('svg');
// Place the SVG box on the shared band (percentages of the poster).
function syncBand(){
 const b=getBand?getBand():{x:0,y:0,w:1,h:1};
 layer.style.left=(b.x*100)+'%';layer.style.top=(b.y*100)+'%';
 layer.style.width=(b.w*100)+'%';layer.style.height=(b.h*100)+'%';
}
layer.syncBand=syncBand;
syncBand();
window.addEventListener('resize',syncBand,{passive:true});
let raf=0,finished=false,start=0;
function finish(){if(finished)return;finished=true;cancelAnimationFrame(raf);layer.remove();window.removeEventListener('resize',syncBand);media.removeEventListener('change',onMotionChange);onComplete();}
function onMotionChange(){if(media.matches)finish();}
media.addEventListener('change',onMotionChange);
const ns='http://www.w3.org/2000/svg',$=id=>svg.querySelector('#'+id);
const clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,f)=>a+(b-a)*f;
const ease=x=>{x=clamp(x);return x*x*x*(10-15*x+6*x*x)};
function make(tag,attrs,parent){let n=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,v));parent.appendChild(n);return n}
// Letter positions, colours, grip points and individual celebration poses.
const data=[
{letter:'V',color:'#ffbb02',start:[-290,160],end:[125,160],contact:[16,54],angle:0,anchor:[-150,330],pose:[145,290],pa:-67,gesture:'open',delay:0},
{letter:'J',color:'#7270f5',start:[360,720],end:[360,160],contact:[80,235],angle:-90,anchor:[255,760],pose:[420,410],pa:-115,gesture:'wave',delay:.18},
{letter:'E',color:'#f76e45',start:[550,720],end:[550,160],contact:[90,230],angle:-90,anchor:[780,760],pose:[645,410],pa:-90,gesture:'peace',delay:.36},
{letter:'C',color:'#7ae5c9',start:[1250,160],end:[750,160],contact:[210,65],angle:180,anchor:[1250,240],pose:[985,290],pa:258,gesture:'shaka',delay:.54}
];
const roots=[[-7,-14],[-3,-5],[-3,5],[-9,14]],grip=[[12,-15],[17,-5],[15,6],[9,15]],open=[[38,-26],[51,-9],[47,10],[33,26]];
data.forEach(d=>{
d.el=$(d.letter+'12');
d.arm=make('path',{fill:'none',stroke:d.color,'stroke-width':23,'stroke-linecap':'round','stroke-linejoin':'round'},$('arms12'));
d.back=make('g',{},$('backs12'));d.front=make('g',{},$('fronts12'));
make('path',{d:'M-46 -11 C-34 -11 -31 -18 -20 -20 C-9 -23 2 -17 5 -8 C10 1 6 15 -5 20 C-20 26 -31 14 -46 11 Q-50 0 -46 -11Z',fill:d.color},d.back);
d.fingers=roots.map((_,j)=>make('path',{fill:'none',stroke:d.color,'stroke-width':j===3?10:11.5,'stroke-linecap':'round','stroke-linejoin':'round'},d.back));
d.thumb=make('path',{fill:'none',stroke:d.color,'stroke-width':14,'stroke-linecap':'round'},d.front);
d.crease=make('path',{fill:'none',stroke:'#fafafa','stroke-width':1.5,'stroke-linecap':'round'},d.front);
if(d.gesture==='peace'||d.gesture==='shaka'){
d.sign=make('g',{color:d.color,visibility:'hidden'},$('poses12'));
make('use',{href:d.gesture==='peace'?'#peace12':'#shaka12',transform:'translate(-43 0) rotate(90) scale(.84)'},d.sign);
}
});
// Render a single frame. Hands share the letter translation while gripping.
function render(t){
data.forEach((d,i)=>{
let p=ease((t-d.delay)/2.05),lx=mix(d.start[0],d.end[0],p),ly=mix(d.start[1],d.end[1],p);
d.el.setAttribute('transform',`translate(${lx} ${ly})`);
let a=d.angle*Math.PI/180;
let unlock=ease((t-2.85)/.25),withdraw=ease((t-3.1)/.4),pose=ease((t-3.5)/.36);
let x=lx+d.contact[0]-Math.cos(a)*72*withdraw,y=ly+d.contact[1]-Math.sin(a)*72*withdraw;
x=mix(x,d.pose[0],pose);y=mix(y,d.pose[1],pose);
let angle=mix(d.angle,d.pa,pose);
let q=clamp((t-3.86)/1),wave=Math.sin(q*4*Math.PI)*Math.sin(q*Math.PI);
angle+=wave*(d.gesture==='wave'?18:7);
let retreat=ease((t-4.86-i*.06)/1.24);
x=mix(x,d.anchor[0],retreat);y=mix(y,d.anchor[1],retreat);
let r=angle*Math.PI/180,dx=Math.cos(r),dy=Math.sin(r),s=.95;
let wx=x-43*s*dx,wy=y-43*s*dy;
let ax=d.anchor[0],ay=d.anchor[1],dist=Math.hypot(wx-ax,wy-ay),h=Math.min(115,dist*.35);
let c1x=mix(ax,wx,.34),c1y=mix(ay,wy,.34),c2x=wx-dx*h,c2y=wy-dy*h;
if(i===0){c1y+=55*(1-retreat);c1x=Math.min(c1x,wx)}
if(i===3){c1y-=56*(1-retreat);c1x=Math.max(c1x,wx)}
if(i===1||i===2){c1x+=(i===1?-65:65)*(1-retreat);c1y=Math.max(c1y,wy);c2y=Math.max(c2y,wy)}
d.arm.setAttribute('d',`M${ax} ${ay} C${c1x} ${c1y} ${c2x} ${c2y} ${wx} ${wy}`);
let tr=`translate(${x} ${y}) rotate(${angle}) scale(${s})`;
d.back.setAttribute('transform',tr);d.front.setAttribute('transform',tr);
d.fingers.forEach((f,j)=>{
let bx=roots[j][0],by=roots[j][1],g=d.sign?0:pose;
let tx=mix(grip[j][0],open[j][0],g),ty=mix(grip[j][1],open[j][1],g),bend=mix(4,.4,g);
f.setAttribute('d',`M${bx} ${by} C${mix(bx,tx,.35)} ${mix(by,ty,.35)-bend} ${mix(bx,tx,.74)} ${mix(by,ty,.74)} ${tx} ${ty}`);
});
let tx=mix(17,-15,unlock),ty=mix(5,24,unlock);
if(!d.sign){tx=mix(tx,-6,pose);ty=mix(ty,35,pose)}
d.thumb.setAttribute('d',`M-27 10 C-16 18 ${mix(-16,tx,.65)} ${ty+6} ${tx} ${ty}`);
d.crease.setAttribute('d',`M-18 12 Q${mix(-10,tx,.5)} ${ty+3} ${tx-4} ${ty-2}`);
let alpha=1-ease(retreat/.62);
let special=d.sign&&pose>.35;
let palmLayer=!d.sign&&pose>.35?$('poses12'):$('backs12');
if(d.back.parentNode!==palmLayer)palmLayer.appendChild(d.back);
let thumbLayer=!d.sign&&pose>.35?$('poses12'):$('fronts12');
if(d.front.parentNode!==thumbLayer)thumbLayer.appendChild(d.front);
d.back.setAttribute('visibility',special?'hidden':'visible');
d.front.setAttribute('visibility',special?'hidden':'visible');
[d.arm,d.back,d.front].forEach(n=>n.setAttribute('opacity',alpha));
if(d.sign){
d.sign.setAttribute('transform',tr);
d.sign.setAttribute('visibility',special?'visible':'hidden');
d.sign.setAttribute('opacity',alpha);
}
});
}

function tick(now){if(!start)start=now;let elapsed=Math.min(6.4,(now-start)/1000*1.5);render(elapsed);if(elapsed<6.4)raf=requestAnimationFrame(tick);else finish();}
render(0);raf=requestAnimationFrame(tick);
const dispose=()=>{finished=true;cancelAnimationFrame(raf);layer.remove();window.removeEventListener('resize',syncBand);media.removeEventListener('change',onMotionChange);};
dispose.layer=layer;
return dispose;
}
