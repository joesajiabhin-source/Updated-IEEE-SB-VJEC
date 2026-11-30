// Animation adapted from the supplied achievement-hands-original-path.html.
export function mountAchievementHands(stage){
const NS='http://www.w3.org/2000/svg';
const make=(tag,attrs)=>{const element=document.createElementNS(NS,tag);for(const [key,value] of Object.entries(attrs))element.setAttribute(key,value);return element;};
const layer=document.createElement('div');layer.className='achievement-hands';layer.setAttribute('aria-hidden','true');layer.innerHTML="<svg id=\"scene\" viewBox=\"0 0 1000 710\" xmlns=\"http://www.w3.org/2000/svg\">\n<defs>\n<path id=\"star\" d=\"M0 -24 Q2 -26 4 -21 L10 -8 L25 -6 Q28 -5 25 -2 L14 9 L16 23 Q17 27 13 25 L0 18 L-13 25 Q-17 27 -16 23 L-14 9 L-25 -2 Q-28 -5 -25 -6 L-10 -8 L-4 -21 Q-2 -26 0 -24Z\"/>\n<g id=\"branch\">\n<path d=\"M0 0 C-12 -18 -48 -19 -64 -50 C-77 -75 -76 -96 -68 -116\" fill=\"none\" stroke=\"#ffb800\" stroke-width=\"5\" stroke-linecap=\"round\"/>\n<g fill=\"#ffbf00\">\n<path d=\"M-69 -105 C-84 -121 -77 -140 -61 -149 C-53 -131 -56 -114 -69 -105Z\"/>\n<path d=\"M-72 -82 C-93 -86 -99 -105 -92 -118 C-74 -111 -68 -97 -72 -82Z M-72 -82 C-69 -103 -54 -113 -39 -111 C-40 -93 -55 -82 -72 -82Z\"/>\n<path d=\"M-65 -55 C-87 -53 -104 -69 -105 -84 C-84 -85 -67 -72 -65 -55Z M-65 -55 C-73 -76 -60 -88 -47 -92 C-38 -75 -47 -59 -65 -55Z\"/>\n<path d=\"M-42 -29 C-66 -21 -85 -33 -90 -47 C-70 -54 -52 -43 -42 -29Z M-42 -29 C-57 -46 -49 -63 -37 -70 C-24 -55 -28 -39 -42 -29Z\"/>\n</g>\n</g>\n</defs>\n\n<!-- Original curved motion paths. These guide the hands, but are not painted. -->\n<g fill=\"none\" stroke=\"none\">\n<path id=\"p0\" d=\"\n        M122.50 -91.61\n        C107.50 38.94 16.67 133.98 50.83 222.16\n        C75.00 281.71 156.67 225.60 152.50 168.34\n        C146.67 95.05 84.17 139.71 86.67 246.21\n        C89.17 380.19 133.33 458.06 192.50 428.29\"/>\n<path id=\"p1\" d=\"M1216.67 495.85\n        C992.50 435.16 996.67 325.23 933.33 317.21\n        C881.67 310.34 833.33 405.39 886.67 422.56\n        C951.67 446.61 994.17 309.19 963.33 227.89\n        C934.17 145.44 896.67 166.05 852.50 190.10\n        C809.17 214.15 785.83 196.97 771.67 150.02\"/>\n<path id=\"p2\" d=\"M-216.67 474.10\n        C48.33 427.15 68.33 559.98 125.83 597.77\n        C168.33 627.55 205.83 589.76 232.50 549.68\"/>\n<path id=\"p3\" d=\"M1216.67 629.84\n        C981.67 535.94 950.83 530.21 910.00 597.77\n        C868.33 667.63 831.67 666.48 791.67 602.35\"/>\n</g>\n<g id=\"m0\">\n<g id=\"o0\" transform=\"translate(55 -5)\">\n<path d=\"M-19 -11 C-36 7 -19 45 -4 72 L13 65 C-1 40 -15 10 -5 -3Z\" fill=\"#5144ce\"/>\n<path d=\"M-19 -11 C11 -30 33 -14 30 11 C27 31 11 56 -2 76 L-19 67 C-4 42 10 17 11 6 Q12 -8 -5 -3Z\" fill=\"#7965f5\"/>\n<path d=\"M-10 91 L-35 141 L-17 135 L-8 151 L12 102Z M10 91 L35 141 L17 135 L8 151 L-12 102Z\" fill=\"#7965f5\" stroke=\"#7965f5\" stroke-width=\"3\" stroke-linejoin=\"round\"/>\n<circle cy=\"94\" r=\"35\" fill=\"#e8a000\"/>\n<circle cy=\"91\" r=\"34\" fill=\"#ffbc00\"/>\n<circle cy=\"91\" r=\"27\" fill=\"none\" stroke=\"#fff8dc\" stroke-width=\"2.6\"/>\n<use href=\"#star\" transform=\"translate(0 91) scale(.66)\" fill=\"#fffdf7\"/>\n</g>\n</g>\n<g id=\"m1\">\n<g id=\"o1\" transform=\"translate(-55 -30) rotate(-9)\">\n<path d=\"M-53 -82 C-107 -100 -117 -31 -27 -31 M53 -82 C107 -100 117 -31 27 -31\" fill=\"none\" stroke=\"#f4ad00\" stroke-width=\"11\" stroke-linecap=\"round\"/>\n<path d=\"M-60 -100 Q-62 -106 -54 -106 H54 Q62 -106 60 -99 C59 -58 43 -31 15 -21 H-15 C-43 -31 -59 -58 -60 -100Z\" fill=\"#ffbf00\"/>\n<path d=\"M-15 -25 H15 C7 -4 7 28 24 57 H-24 C-7 28 -7 -4 -15 -25Z\" fill=\"#e7a000\"/>\n<path d=\"M-4 -20 H8 C4 5 9 33 22 55 H-4Z\" fill=\"#ffd238\"/>\n<path d=\"M-25 53 H25 Q38 53 39 66 H-39 Q-38 53 -25 53Z\" fill=\"#ffc500\"/>\n<rect x=\"-44\" y=\"65\" width=\"88\" height=\"11\" rx=\"3\" fill=\"#dc9800\"/>\n<use href=\"#star\" transform=\"translate(0 -65) scale(.82)\" fill=\"#fffdf5\"/>\n<path d=\"M45 -93 Q50 -76 46 -62\" fill=\"none\" stroke=\"#fff9df\" stroke-width=\"5\" stroke-linecap=\"round\"/>\n<circle cx=\"44\" cy=\"-52\" r=\"2.7\" fill=\"#fff9df\"/>\n</g>\n</g>\n<g id=\"m2\">\n<g id=\"o2\" transform=\"translate(55 -58) rotate(-6)\">\n<rect x=\"-82\" y=\"-56\" width=\"164\" height=\"112\" rx=\"9\" fill=\"#7765ef\"/>\n<rect x=\"-73\" y=\"-47\" width=\"146\" height=\"94\" rx=\"6\" fill=\"#fffdf8\"/>\n<path d=\"M-60 -27V-36Q-50 -36 -50 -40 M60 -27V-36Q50 -36 50 -40 M-60 27V36Q-50 36 -50 40 M60 27V36Q50 36 50 40\" stroke=\"#d0c0f4\" stroke-width=\"3\" fill=\"none\" stroke-linecap=\"round\"/>\n<path d=\"M-47 -16H3 M-47 1H0 M-47 18H-9\" stroke=\"#c8b9f3\" stroke-width=\"6\" stroke-linecap=\"round\"/>\n<path d=\"M29 3 L20 34 L31 29 L36 37 L42 7Z M43 3 L54 34 L44 29 L39 37 L33 7Z\" fill=\"#ff6c50\" stroke=\"#fffdf8\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/>\n<circle cx=\"37\" cy=\"-9\" r=\"19\" fill=\"#ffbc00\"/>\n<circle cx=\"37\" cy=\"-9\" r=\"19\" fill=\"none\" stroke=\"#ffbc00\" stroke-width=\"4\" stroke-dasharray=\"3 3\"/>\n<use href=\"#star\" transform=\"translate(37 -9) scale(.43)\" fill=\"#fffdf5\"/>\n</g>\n</g>\n<g id=\"m3\">\n<g id=\"o3\" transform=\"translate(-57 -45) scale(.83)\">\n<use href=\"#branch\"/>\n<use href=\"#branch\" transform=\"scale(-1 1)\"/>\n<path d=\"M0 -3 Q-5 41 0 91\" stroke=\"#e5a000\" stroke-width=\"12\" stroke-linecap=\"round\" fill=\"none\"/>\n<path d=\"M0 -3 Q-4 41 0 89\" stroke=\"#ffbf00\" stroke-width=\"8\" stroke-linecap=\"round\" fill=\"none\"/>\n<use href=\"#star\" transform=\"translate(0 -83) scale(1.18)\" fill=\"#ffb500\"/>\n</g>\n</g>\n</svg>";stage.prepend(layer);const svg=layer.querySelector('svg');
// Scale each arm and its artwork together around the nearest side of the
// scene. This keeps the original path shapes while clearing the board.
const armScale=.72,anchors=[193,211,568,593],wrappers=[];
for(let i=0;i<4;i++){
 const group=svg.getElementById('m'+i),wrapper=make('g',{});
 svg.appendChild(wrapper);wrapper.appendChild(group);wrappers.push(wrapper);
}
function positionArms(){
 const bounds=stage.getBoundingClientRect();
 const sceneScale=Math.min(bounds.width/1000,bounds.height/710)||1;
 const sideGap=Math.max(0,(bounds.width-1000*sceneScale)/2);
 // The source paths start outside their "<svg id=\"scene\" viewBox=\"0 0 1000 710\" xmlns=\"http://www.w3.org/2000/svg\">\n<defs>\n<path id=\"star\" d=\"M0 -24 Q2 -26 4 -21 L10 -8 L25 -6 Q28 -5 25 -2 L14 9 L16 23 Q17 27 13 25 L0 18 L-13 25 Q-17 27 -16 23 L-14 9 L-25 -2 Q-28 -5 -25 -6 L-10 -8 L-4 -21 Q-2 -26 0 -24Z\"/>\n<g id=\"branch\">\n<path d=\"M0 0 C-12 -18 -48 -19 -64 -50 C-77 -75 -76 -96 -68 -116\" fill=\"none\" stroke=\"#ffb800\" stroke-width=\"5\" stroke-linecap=\"round\"/>\n<g fill=\"#ffbf00\">\n<path d=\"M-69 -105 C-84 -121 -77 -140 -61 -149 C-53 -131 -56 -114 -69 -105Z\"/>\n<path d=\"M-72 -82 C-93 -86 -99 -105 -92 -118 C-74 -111 -68 -97 -72 -82Z M-72 -82 C-69 -103 -54 -113 -39 -111 C-40 -93 -55 -82 -72 -82Z\"/>\n<path d=\"M-65 -55 C-87 -53 -104 -69 -105 -84 C-84 -85 -67 -72 -65 -55Z M-65 -55 C-73 -76 -60 -88 -47 -92 C-38 -75 -47 -59 -65 -55Z\"/>\n<path d=\"M-42 -29 C-66 -21 -85 -33 -90 -47 C-70 -54 -52 -43 -42 -29Z M-42 -29 C-57 -46 -49 -63 -37 -70 C-24 -55 -28 -39 -42 -29Z\"/>\n</g>\n</g>\n</defs>\n\n<!-- Original curved motion paths. These guide the hands, but are not painted. -->\n<g fill=\"none\" stroke=\"none\">\n<path id=\"p0\" d=\"\n        M122.50 -91.61\n        C107.50 38.94 16.67 133.98 50.83 222.16\n        C75.00 281.71 156.67 225.60 152.50 168.34\n        C146.67 95.05 84.17 139.71 86.67 246.21\n        C89.17 380.19 133.33 458.06 192.50 428.29\"/>\n<path id=\"p1\" d=\"M1216.67 495.85\n        C992.50 435.16 996.67 325.23 933.33 317.21\n        C881.67 310.34 833.33 405.39 886.67 422.56\n        C951.67 446.61 994.17 309.19 963.33 227.89\n        C934.17 145.44 896.67 166.05 852.50 190.10\n        C809.17 214.15 785.83 196.97 771.67 150.02\"/>\n<path id=\"p2\" d=\"M-216.67 474.10\n        C48.33 427.15 68.33 559.98 125.83 597.77\n        C168.33 627.55 205.83 589.76 232.50 549.68\"/>\n<path id=\"p3\" d=\"M1216.67 629.84\n        C981.67 535.94 950.83 530.21 910.00 597.77\n        C868.33 667.63 831.67 666.48 791.67 602.35\"/>\n</g>\n<g id=\"m0\">\n<g id=\"o0\" transform=\"translate(55 -5)\">\n<path d=\"M-19 -11 C-36 7 -19 45 -4 72 L13 65 C-1 40 -15 10 -5 -3Z\" fill=\"#5144ce\"/>\n<path d=\"M-19 -11 C11 -30 33 -14 30 11 C27 31 11 56 -2 76 L-19 67 C-4 42 10 17 11 6 Q12 -8 -5 -3Z\" fill=\"#7965f5\"/>\n<path d=\"M-10 91 L-35 141 L-17 135 L-8 151 L12 102Z M10 91 L35 141 L17 135 L8 151 L-12 102Z\" fill=\"#7965f5\" stroke=\"#7965f5\" stroke-width=\"3\" stroke-linejoin=\"round\"/>\n<circle cy=\"94\" r=\"35\" fill=\"#e8a000\"/>\n<circle cy=\"91\" r=\"34\" fill=\"#ffbc00\"/>\n<circle cy=\"91\" r=\"27\" fill=\"none\" stroke=\"#fff8dc\" stroke-width=\"2.6\"/>\n<use href=\"#star\" transform=\"translate(0 91) scale(.66)\" fill=\"#fffdf7\"/>\n</g>\n</g>\n<g id=\"m1\">\n<g id=\"o1\" transform=\"translate(-55 -30) rotate(-9)\">\n<path d=\"M-53 -82 C-107 -100 -117 -31 -27 -31 M53 -82 C107 -100 117 -31 27 -31\" fill=\"none\" stroke=\"#f4ad00\" stroke-width=\"11\" stroke-linecap=\"round\"/>\n<path d=\"M-60 -100 Q-62 -106 -54 -106 H54 Q62 -106 60 -99 C59 -58 43 -31 15 -21 H-15 C-43 -31 -59 -58 -60 -100Z\" fill=\"#ffbf00\"/>\n<path d=\"M-15 -25 H15 C7 -4 7 28 24 57 H-24 C-7 28 -7 -4 -15 -25Z\" fill=\"#e7a000\"/>\n<path d=\"M-4 -20 H8 C4 5 9 33 22 55 H-4Z\" fill=\"#ffd238\"/>\n<path d=\"M-25 53 H25 Q38 53 39 66 H-39 Q-38 53 -25 53Z\" fill=\"#ffc500\"/>\n<rect x=\"-44\" y=\"65\" width=\"88\" height=\"11\" rx=\"3\" fill=\"#dc9800\"/>\n<use href=\"#star\" transform=\"translate(0 -65) scale(.82)\" fill=\"#fffdf5\"/>\n<path d=\"M45 -93 Q50 -76 46 -62\" fill=\"none\" stroke=\"#fff9df\" stroke-width=\"5\" stroke-linecap=\"round\"/>\n<circle cx=\"44\" cy=\"-52\" r=\"2.7\" fill=\"#fff9df\"/>\n</g>\n</g>\n<g id=\"m2\">\n<g id=\"o2\" transform=\"translate(55 -58) rotate(-6)\">\n<rect x=\"-82\" y=\"-56\" width=\"164\" height=\"112\" rx=\"9\" fill=\"#7765ef\"/>\n<rect x=\"-73\" y=\"-47\" width=\"146\" height=\"94\" rx=\"6\" fill=\"#fffdf8\"/>\n<path d=\"M-60 -27V-36Q-50 -36 -50 -40 M60 -27V-36Q50 -36 50 -40 M-60 27V36Q-50 36 -50 40 M60 27V36Q50 36 50 40\" stroke=\"#d0c0f4\" stroke-width=\"3\" fill=\"none\" stroke-linecap=\"round\"/>\n<path d=\"M-47 -16H3 M-47 1H0 M-47 18H-9\" stroke=\"#c8b9f3\" stroke-width=\"6\" stroke-linecap=\"round\"/>\n<path d=\"M29 3 L20 34 L31 29 L36 37 L42 7Z M43 3 L54 34 L44 29 L39 37 L33 7Z\" fill=\"#ff6c50\" stroke=\"#fffdf8\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/>\n<circle cx=\"37\" cy=\"-9\" r=\"19\" fill=\"#ffbc00\"/>\n<circle cx=\"37\" cy=\"-9\" r=\"19\" fill=\"none\" stroke=\"#ffbc00\" stroke-width=\"4\" stroke-dasharray=\"3 3\"/>\n<use href=\"#star\" transform=\"translate(37 -9) scale(.43)\" fill=\"#fffdf5\"/>\n</g>\n</g>\n<g id=\"m3\">\n<g id=\"o3\" transform=\"translate(-57 -45) scale(.83)\">\n<use href=\"#branch\"/>\n<use href=\"#branch\" transform=\"scale(-1 1)\"/>\n<path d=\"M0 -3 Q-5 41 0 91\" stroke=\"#e5a000\" stroke-width=\"12\" stroke-linecap=\"round\" fill=\"none\"/>\n<path d=\"M0 -3 Q-4 41 0 89\" stroke=\"#ffbf00\" stroke-width=\"8\" stroke-linecap=\"round\" fill=\"none\"/>\n<use href=\"#star\" transform=\"translate(0 -83) scale(1.18)\" fill=\"#ffb500\"/>\n</g>\n</g>\n</svg>" viewBox. Account for the extra
 // side space in wide screens so the arm also starts outside the real frame.
 const outward=Math.max(95,sideGap/sceneScale-160*armScale+25);
 wrappers.forEach((wrapper,i)=>{
  const x=i%2?1000*(1-armScale)+outward:-outward;
  const y=anchors[i]*(1-armScale)+(i===1?45:0);
  wrapper.setAttribute('transform',`translate(${x} ${y}) scale(${armScale})`);
 });
}
positionArms();window.addEventListener('resize',positionArms,{passive:true});
const grip='C 15 -14 20 -35 31 -47 C 40 -57 51 -55 61 -48 C 68 -51 79 -48 82 -41 C 86 -34 81 -28 77 -26 C 88 -25 90 -13 81 -9 C 88 -6 88 4 80 8 C 85 14 80 22 72 24 C 55 29 37 22 24 18 C 15 15 8 14 0 14';
const gripLines='M61 -47 C56 -43 53 -38 47 -33 Q42 -27 48 -23 Q57 -17 65 -27 L70 -31 M47 -33 Q43 -26 35 -26 C40 -11 37 1 28 7 M78 -26 Q66 -22 57 -24 M81 -9 Q67 -5 56 -9 M80 8 Q67 12 57 8';
const cfg=[
{x:208,y:193,edge:190,s:1,r:14,amp:67,color:'#ffba00',shape:'C 14 -14 22 -28 38 -34 C 53 -40 66 -34 76 -24 C 83 -16 85 -6 80 -2 Q76 2 72 -5 L63 -17 Q74 3 68 10 Q62 15 56 4 Q61 20 52 20 Q46 20 42 8 Q35 -3 24 5 C 14 12 8 14 0 14',lines:'M25 -8 Q42 -16 52 6 M44 -25 Q61 -16 66 7 M57 -31 Q73 -20 78 -3',rays:'M94 -38L97 -53 M108 -31L119 -42 M116 -16L130 -23'},
{x:742,y:211,edge:218,s:-1,r:14,amp:60,color:'#19cbb0',shape:grip,lines:gripLines,rays:'M42 -157L31 -170 M62 -166L58 -183 M82 -164L89 -180'},
{x:208,y:568,edge:584,s:1,r:15,amp:68,color:'#7765ef',shape:'C 14 -15 22 -23 35 -25 L47 -28 Q59 -30 59 -21 Q58 -16 43 -10 Q57 -4 75 -11 L89 -17 Q98 -20 101 -13 Q103 -8 93 -2 L108 -8 Q117 -11 119 -4 Q120 3 108 10 C 83 25 52 29 29 22 C 17 17 8 15 0 15',lines:'M28 -8 Q41 -13 49 -6 Q65 0 91 -12 M63 14 Q87 8 107 -3',rays:'M121 -119L124 -134 M136 -113L147 -125 M145 -99L159 -106'},
{x:743,y:593,edge:583,s:-1,r:14,amp:66,color:'#ff654b',shape:grip,lines:gripLines,rays:'M34 -184L25 -198 M57 -190V-207 M80 -184L89 -198'}];

const arms=cfg.map((a,i)=>{const g=svg.getElementById('m'+i);const art=g.firstElementChild;const shape=make('path',{fill:a.color});g.appendChild(shape);const lines=make('path',{d:a.lines,fill:'none',stroke:'#fffaf3','stroke-width':2.3,'stroke-linecap':'round','stroke-linejoin':'round'});const rays=make('path',{d:a.rays,fill:'none',stroke:i%2?'#7957f4':'#ffb900','stroke-width':5,'stroke-linecap':'round'});const detail=make('g',{});detail.append(lines,rays);g.append(detail);const path=svg.getElementById("p"+i);return {...a,i,g,art,profile:a.shape,shape,detail,rays,path,length:path.getTotalLength(),delay:[0,220,380,620][i],duration:[2350,2550,2300,2450][i]}});
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>x*x*x*(10+x*(-15+6*x));
// Construct one closed silhouette from the revealed curve and the hand profile.
function outline(a,d,p,endY){
  const cut=Math.max(0,d-100);
  const q=a.path.getPointAtLength(cut);
  const q2=a.path.getPointAtLength(Math.min(d,cut+2));
  const vx=q2.x-q.x,vy=q2.y-q.y,norm=Math.hypot(vx,vy)||1;
  const h=Math.min(32,(d-cut)*.32);
  const b={x:q.x+vx/norm*h,y:q.y+vy/norm*h};
  const c={x:p.x-a.s*h,y:endY};
  const pts=[];
  const n=Math.max(2,Math.ceil(cut/5));
  for(let j=0;j<=n;j++){
    const v=a.path.getPointAtLength(cut*j/n);
    pts.push([(v.x-p.x)*a.s,v.y-endY]);
  }
  for(let j=1;j<=24;j++){
    const t=j/24,u=1-t;
    const x=u*u*u*q.x+3*u*u*t*b.x+3*u*t*t*c.x+t*t*t*p.x;
    const y=u*u*u*q.y+3*u*u*t*b.y+3*u*t*t*c.y+t*t*t*endY;
    pts.push([(x-p.x)*a.s,y-endY]);
  }
  const top=[],bottom=[];
  for(let j=0;j<pts.length;j++){
    const prev=pts[Math.max(0,j-1)],next=pts[Math.min(pts.length-1,j+1)];
    const dx=next[0]-prev[0],dy=next[1]-prev[1],len=Math.hypot(dx,dy)||1;
    const [x,y]=pts[j];
    top.push([x+dy/len*a.r,y-dx/len*a.r]);
    bottom.push([x-dy/len*a.r,y+dx/len*a.r]);
  }
  top[top.length-1]=[0,-a.r];bottom[bottom.length-1]=[0,a.r];
  const xy=v=>v.map(n=>n.toFixed(2)).join(' ');
  return 'M '+xy(top[0])+' L '+top.slice(1).map(xy).join(' L ')+' '+a.profile+' L '+bottom.reverse().slice(1).map(xy).join(' L ')+' Z';
}

// Draw each arm once as it enters, then gently float the finished artwork.
let start=performance.now();
function render(elapsed){
  const t=elapsed;
  for(const a of arms){
    const enter=clamp((t-a.delay)/a.duration);
    const progress=ease(enter);
    if(progress<.0001){a.g.style.visibility='hidden';continue;}
    a.g.style.visibility='visible';
    const idle=ease(clamp((t-a.delay-a.duration)/550));
    if(enter<1||!a.finalPoint){
      const d=progress*a.length,p=a.path.getPointAtLength(d);
      a.shape.setAttribute('transform',`scale(${a.s} 1)`);
      a.shape.setAttribute('d',outline(a,d,p,p.y));
      a.detail.setAttribute('transform',`scale(${a.s} 1)`);
      if(enter===1)a.finalPoint={x:p.x,y:p.y};
      a.g.setAttribute('transform',`translate(${p.x} ${p.y})`);
    }else{
      // A small, staggered sway keeps each hand visibly alive without
      // rebuilding the long arm paths after the entrance has settled.
      const sway=Math.sin(t/1050+a.i*1.35)*4.5*idle;
      const bob=Math.sin(t/1350+a.i*1.35)*3*idle;
      a.g.setAttribute('transform',`translate(${a.finalPoint.x+sway} ${a.finalPoint.y+bob})`);
    }
    a.rays.style.opacity=idle;
  }
}

const media=matchMedia('(prefers-reduced-motion: reduce)');let frame=0,visible=false,disposed=false;
let lastPaint=0;
function tick(now){if(disposed||!visible||media.matches)return;if(now-lastPaint>=33){render(now-start);lastPaint=now;}frame=requestAnimationFrame(tick);}
function update(){cancelAnimationFrame(frame);start=performance.now();arms.forEach(a=>{a.finalPoint=null;});if(media.matches)render(3500);else if(visible){render(0);frame=requestAnimationFrame(tick);}else render(0);}
const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;update();},{threshold:0});observer.observe(stage);media.addEventListener('change',update);render(media.matches?3500:0);
return ()=>{disposed=true;cancelAnimationFrame(frame);observer.disconnect();media.removeEventListener('change',update);window.removeEventListener('resize',positionArms);layer.remove();};
}
