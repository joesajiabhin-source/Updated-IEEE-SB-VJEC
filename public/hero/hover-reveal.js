export function mountHero(c,mountEntrance){
const g=c.getContext('2d'),W=1000,H=500;
if(!g)return ()=>{};
const media=matchMedia('(prefers-reduced-motion: reduce)');
const events=new AbortController();
let frameId=0,touchTimer=0,disposed=false,sx=1,sy=1,ox=0,oy=0,entering=Boolean(mountEntrance),disposeEntrance;
function resize(){
 const dpr=Math.min(devicePixelRatio||1,2),w=c.clientWidth,h=c.clientHeight;
 c.width=Math.round(w*dpr);c.height=Math.round(h*dpr);
 sx=c.width/1600*1.42;sy=c.height/900*1.42;
 ox=c.width/1600*28;oy=c.height/900*90;
 wake();
}
// Trace and video use the same 960 × 540 source coordinates from the
// supplied video documentation. A shared transform prevents the revealed
// footage from drifting away from the resting black silhouette.
const videoScaleX=1000/960,videoScaleY=284/271,videoY=162-141*videoScaleY;
const word=new Path2D();
word.addPath(new Path2D('M80 160 Q75 160 76 169 L160 395 Q163 403 171 403 H224 Q231 403 234 395 L330 170 Q334 160 322 160 H264 Q256 160 251 170 L210 279 L161 171 Q156 160 148 160Z M360 172 Q360 161 371 161 H433 Q443 161 443 171 V335 Q443 411 372 411 Q276 411 274 347 Q274 310 299 306 Q314 305 337 324 Q360 330 360 302Z M461 154 Q461 147 470 147 H638 Q645 147 645 155 V204 H535 V249 H636 V311 H535 V349 H640 Q645 349 645 356 V394 Q645 401 638 401 H469 Q461 401 461 393Z M885 219 L815 250 Q801 216 778 216 Q729 216 729 276 Q729 337 778 337 Q802 337 813 305 L886 323 Q891 325 886 337 Q846 412 778 412 Q645 412 645 276 Q645 141 778 141 Q849 141 885 219Z'),new DOMMatrix([videoScaleX,0,0,videoScaleY,0,videoY]));
// Each illustration is aligned to the same letter bounds before blending.
// Keep the image clock paused off-hover so returning never skips to a new frame.
const crops=[[110,270,1420,461],[80,240,1510,490],[90,264,1485,460],[77,252,1505,475],[120,211,1537,473]];
let artworkTime=0,artworksReady=false;
const artworks=crops.map((crop,index)=>({image:new Image(),crop,index}));
Promise.all(artworks.map(({image,index})=>new Promise(resolve=>{
 image.onload=()=>resolve(true);image.onerror=()=>resolve(false);
 image.src=`/hero/artworks/vjec-${index+1}.webp`;
}))).then(()=>{if(!disposed){artworksReady=true;c.dataset.artworkState='ready';wake();}});
document.addEventListener('visibilitychange',()=>{last=0;wake();},{signal:events.signal});
const alt=document.createElement('canvas');alt.width=W;alt.height=H;
const k=alt.getContext('2d',{willReadFrequently:true}),lc=document.createElement('canvas'),q=lc.getContext('2d');
let radius=134,actual=83.75,t=0,last=0,hover=false,extent=0,stretch=0,angle=0,placed=false,px=500,py=300,x=500,y=300,vx=0,vy=0;
const trail=[];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function smooth(a,b,v){let z=clamp((v-a)/(b-a),0,1);return z*z*(3-2*z)}
function base(a){
 a.clearRect(0,0,W,H);
 const dark=document.documentElement.classList.contains('dark');
 if(a===k){a.fillStyle=dark?'#0c1421':'#f8f8fa';a.fillRect(0,0,W,H);}
 a.fillStyle=dark?'#f1f5fc':'#080808';a.fill(word);
}
function artwork(){
 base(k);
 if(!artworksReady)return;
 const ready=artworks.filter(({image})=>image.complete&&image.naturalWidth);
 if(!ready.length)return;
 const cycle=6,hold=2,phase=media.matches?0:artworkTime/cycle;
 const index=Math.floor(phase)%ready.length,next=(index+1)%ready.length;
 const progress=clamp(((phase%1)*cycle-hold)/(cycle-hold),0,1);
 // Quintic easing keeps the start and end of every colour dissolve imperceptible.
 const blend=progress*progress*progress*(progress*(progress*6-15)+10);
 const draw=({image,crop})=>k.drawImage(image,...crop,79,162,852,284);
 k.save();
 draw(ready[index]);
 if(blend>0){k.globalAlpha=blend;draw(ready[next]);}
 k.restore();
 c.dataset.artworkIndex=String(ready[index].index+1);
 c.dataset.artworkBlend=blend.toFixed(3);
}
// A short, fading liquid ribbon follows the pointer across the wordmark.
function drawTrail(now){
 while(trail.length&&now-trail[0].time>1450)trail.shift();
 if(trail.length<2||media.matches)return;
 g.save();g.lineCap='round';g.lineJoin='round';
 for(let i=1;i<trail.length;i++){
  const a=trail[i-1],b=trail[i],age=Math.max(0,1-(now-b.time)/1450);
  const width=(5+14*age)*Math.min(1,i/4),dx=b.x-a.x,dy=b.y-a.y,dist=Math.hypot(dx,dy)||1;
  const nx=-dy/dist,ny=dx/dist;
  g.globalAlpha=age*.86;
  g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);
  g.strokeStyle='#160e10';g.lineWidth=width+5;g.stroke();
  const amber=g.createLinearGradient(b.x+nx*width,b.y+ny*width,b.x-nx*width,b.y-ny*width);
  amber.addColorStop(0,'#f75500');amber.addColorStop(.34,'#ffb52a');amber.addColorStop(.6,'#ff6900');amber.addColorStop(1,'#171012');
  g.strokeStyle=amber;g.lineWidth=width;g.stroke();
  g.beginPath();g.moveTo(a.x+nx*width*.23,a.y+ny*width*.23);g.lineTo(b.x+nx*width*.23,b.y+ny*width*.23);
  g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=Math.max(1,width*.16);g.stroke();
  if(i%5===0){
   const side=(i%2?1:-1),offset=width*(.8+(i%3)*.4),r=1.5+age*2.5;
   const sx=b.x+nx*offset*side,sy=b.y+ny*offset*side;
   const bead=g.createRadialGradient(sx-r*.3,sy-r*.3,0,sx,sy,r);
   bead.addColorStop(0,'#fff');bead.addColorStop(.35,'#ffbb37');bead.addColorStop(.8,'#ed5900');bead.addColorStop(1,'#2b1712');
   g.fillStyle=bead;g.beginPath();g.arc(sx,sy,r,0,Math.PI*2);g.fill();
  }
 }
 g.restore();
}
function lens(dt,on){
  if(on&&!placed){x=px;y=py;vx=vy=0;placed=true}
  if(media.matches){x=px;y=py;vx=vy=0;stretch=0;angle=0;extent=Number(on);}
  let steps=Math.max(1,Math.ceil(dt/.008)),h=dt/steps;
  for(let i=0;i<steps;i++){vx+=(px-x)*170*h;vy+=(py-y)*170*h;vx*=Math.exp(-19*h);vy*=Math.exp(-19*h);x+=vx*h;y+=vy*h}
  let speed=Math.hypot(vx,vy);stretch+=(Math.min(.48,speed/940)-stretch)*(1-Math.exp(-dt*11));
  if(speed>8){let a=Math.atan2(vy,vx);angle+=Math.atan2(Math.sin(a-angle),Math.cos(a-angle))*(1-Math.exp(-dt*13))}
  extent+=(Number(on)-extent)*(1-Math.exp(-dt*(on?13:8)));
  if(extent<.012){if(!on)placed=false;return}
  let R=actual*Math.max(.06,extent),rx=R*(1+stretch),ry=R/(1+stretch*.52),ca=Math.cos(angle),sa=Math.sin(angle);
  let pad=Math.ceil(R*2.1+10),x0=Math.floor(x-pad),y0=Math.floor(y-pad),size=pad*2+1;
  let src=k.getImageData(x0,y0,size,size).data;
  if(lc.width!==size||lc.height!==size){lc.width=size;lc.height=size}
  let im=q.createImageData(size,size),data=im.data;
  function sample(X,Y,ch){X=clamp(X,Math.max(0,-x0),Math.min(size-1,W-1-x0));Y=clamp(Y,Math.max(0,-y0),Math.min(size-1,H-1-y0));let i=Math.floor(X),j=Math.floor(Y),u=X-i,v=Y-j,i2=Math.min(i+1,size-1),j2=Math.min(j+1,size-1);return (src[(j*size+i)*4+ch]*(1-u)+src[(j*size+i2)*4+ch]*u)*(1-v)+(src[(j2*size+i)*4+ch]*(1-u)+src[(j2*size+i2)*4+ch]*u)*v;}
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    let X=i+x0-x,Y=j+y0-y,u=(X*ca+Y*sa)/rx,v=(-X*sa+Y*ca)/ry,theta=Math.atan2(v,u);
    let contour=1+.055*Math.sin(theta*3+t*2.4)+.035*Math.sin(theta*5-t*2.1)+.025*stretch*Math.cos(theta*2+t*5);
    let r=Math.hypot(u,v)/contour;if(r>1.025)continue;
    let z=clamp(r,0,1),edge=Math.pow(z,9),dome=Math.sqrt(Math.max(0,1-z*z)),factor=.76+.12*z*z+.48*Math.pow(z,8);
    let sx=x-x0+X*factor,sy=y-y0+Y*factor,disp=2*edge*extent,dirX=X/Math.max(1,Math.hypot(X,Y)),dirY=Y/Math.max(1,Math.hypot(X,Y));
    let reflection=Math.pow(Math.max(0,u*.84*-.48+v*.84*-.58+dome*.66),52)*.9;
    let reflection2=Math.pow(Math.max(0,u*.84*.48+v*.84*.62+dome*.59),85)*.55;
    let rim=Math.exp(-Math.pow((z-.965)*45,2)),shade=1-.23*edge+.07*dome,glint=rim*Math.pow(Math.max(0,Math.cos(theta+2.1)),7)*.48,at=(j*size+i)*4;
    for(let ch=0;ch<3;ch++){let o=(ch-1)*disp;data[at+ch]=clamp(sample(sx+dirX*o,sy+dirY*o,ch)*shade+255*(reflection+reflection2+glint)+rim*(ch===2?13:ch===0?6:0),0,255)}
    data[at+3]=255*(1-smooth(.982,1.025,r))*Math.min(1,extent*2.5);
  }
  q.putImageData(im,0,0);
  // Tiny droplets separate from the lens and fade as they drift outward.
  // Draw only a handful of simple gradients to keep scrolling and hover smooth.
  if(on&&!media.matches){
    g.save();
    for(let i=0;i<5;i++){
      const phase=(t*.48+i*.21)%1, direction=i*2.4+Math.sin(t*.45+i)*.25;
      const distance=R*(.92+phase*.55), drop=R*(.055+(i%3)*.014)*(1-phase*.35);
      const dx=x+Math.cos(direction)*distance,dy=y+Math.sin(direction)*distance;
      const shine=g.createRadialGradient(dx-drop*.3,dy-drop*.35,drop*.08,dx,dy,drop);
      shine.addColorStop(0,'rgba(255,255,255,.95)');shine.addColorStop(.38,'rgba(255,187,57,.8)');shine.addColorStop(.82,'rgba(239,93,0,.7)');shine.addColorStop(1,'rgba(30,20,20,.8)');
      g.globalAlpha=Math.min(1,extent*2)*Math.sin(Math.PI*phase)*.8;
      g.fillStyle=shine;g.beginPath();g.ellipse(dx,dy,drop*(1+.15*Math.sin(t+i)),drop,0,0,Math.PI*2);g.fill();
    }
    g.restore();
  }
  g.save();g.shadowColor='rgba(20,20,30,.14)';g.shadowBlur=R*.13;g.shadowOffsetY=R*.045;g.drawImage(lc,x0,y0);g.restore();
}
// One shared design grid keeps the supplied word and video aligned
// with the existing poster at every responsive canvas size.
function frame(ms){
 frameId=0;if(disposed||document.hidden){last=0;return;}
 let dt=Math.min(.04,last?(ms-last)/1000:.016);last=ms;
 if(!media.matches)t+=dt;
 if(!media.matches&&hover&&artworksReady&&!entering)artworkTime+=dt;
 actual+=(radius*.625-actual)*(1-Math.exp(-dt*12));
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);
 g.setTransform(sx,0,0,sy,ox,oy);if(!entering)base(g);
 if(!entering)drawTrail(ms);
 if(!entering&&(hover||extent>.012)){artwork();lens(dt,hover);}
 c.dataset.hoverReady='true';
 if(!media.matches&&(hover||extent>.012||trail.length))frameId=requestAnimationFrame(frame);
 else last=0;
}
function wake(){if(!disposed&&!frameId)frameId=requestAnimationFrame(frame);}
function move(e){
 if(entering)return;
 const r=c.getBoundingClientRect();
 px=((e.clientX-r.left)*c.width/r.width-ox)/sx;
 py=((e.clientY-r.top)*c.height/r.height-oy)/sy;
 const wasHover=hover;
 hover=px>45&&px<940&&py>145&&py<450;
 if(hover&&!media.matches){
  if(!wasHover)trail.length=0;
  const previous=trail[trail.length-1];
  if(!previous||Math.hypot(px-previous.x,py-previous.y)>5){trail.push({x:px,y:py,time:performance.now()});if(trail.length>48)trail.shift();}
 }
 wake();
}
function release(){hover=false;wake();}
c.addEventListener('pointermove',move,{passive:true,signal:events.signal});
c.addEventListener('pointerdown',e=>{clearTimeout(touchTimer);move(e);},{passive:true,signal:events.signal});
c.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')release();},{signal:events.signal});
c.addEventListener('pointercancel',release,{signal:events.signal});
c.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse'){clearTimeout(touchTimer);touchTimer=setTimeout(release,1500);}},{signal:events.signal});
c.addEventListener('blur',release,{signal:events.signal});
c.addEventListener('keydown',e=>{
 if(entering)return;
 if(['Enter',' ','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){
  e.preventDefault();
  if(!hover){px=500;py=305;placed=false;}
  if(e.key==='ArrowLeft')px=clamp(px-45,80,900);
  if(e.key==='ArrowRight')px=clamp(px+45,80,900);
  if(e.key==='ArrowUp')py=clamp(py-35,170,425);
  if(e.key==='ArrowDown')py=clamp(py+35,170,425);
  hover=true;wake();
 }else if(e.key==='Escape'){e.preventDefault();release();}
},{signal:events.signal});
function reduced(){t=0;vx=vy=0;stretch=0;angle=0;wake();}
media.addEventListener('change',reduced);
const themeObserver=new MutationObserver(()=>wake());
themeObserver.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
const observer=new ResizeObserver(resize);observer.observe(c);
resize();
if(mountEntrance)disposeEntrance=mountEntrance(c,()=>{entering=false;wake();});
return ()=>{disposed=true;disposeEntrance?.();artworks.forEach(({image})=>{image.onload=null;image.onerror=null;});cancelAnimationFrame(frameId);clearTimeout(touchTimer);events.abort();observer.disconnect();themeObserver.disconnect();media.removeEventListener('change',reduced);delete c.dataset.hoverReady;delete c.dataset.artworkState;delete c.dataset.artworkIndex;delete c.dataset.artworkBlend;};
}
