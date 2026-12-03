// Chapter content and logos are imported from rohnroy0/IEEE-SB-VJEC-/chapters.html.
export function mountChapters(host, chapters) {
 const events = new AbortController(), signal = events.signal;
 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 const palette={cs:'#ff9b00',cis:'#009ef0',wie:'#8050e7',ras:'#bf3274',pels:'#ef54ac',pes:'#65bd31',ias:'#22bc56',cass:'#16bda3',sps:'#69b642'};
 const topics={cs:['Computing','Technology','Research','Collaboration'],cis:['Artificial intelligence','Machine learning','Neural networks','Intelligent systems'],wie:['Mentorship','Leadership','Engineering','STEM'],ras:['Robotics','Automation','Autonomous systems','Artificial intelligence'],pels:['Power electronics','Energy conversion','Renewable energy','Power management'],pes:['Electric power','Energy systems','Industry standards','Education'],ias:['Industrial automation','Energy systems','Electrical systems','Industry'],cass:['Circuits','Electronics','Signal processing','Systems'],sps:['Signal analysis','Machine learning','Image processing','Communications']};
 const make = (tag, cls, text) => { const el=document.createElement(tag); if(cls)el.className=cls;if(text)el.textContent=text;return el; };
 const stage=make('div','chapter-orbit');stage.setAttribute('aria-label','Rotating chapter logos');
 const hint=make('p','chapter-hint');
 const shortcuts=make('div','chapter-shortcuts');shortcuts.setAttribute('aria-label','Jump to a society');
 const mobile=matchMedia('(max-width:700px)');
 const dialog=make('dialog','chapter-dialog');dialog.setAttribute('aria-labelledby','chapter-dialog-title');
 const close=make('button','chapter-close','×');close.type='button';close.setAttribute('aria-label','Close chapter details');
 const feature=make('div','chapter-feature'),detail=make('div','chapter-detail'),panel=make('div','chapter-dialog-panel'),scenery=make('div','chapter-dialog-scenery');
 const expand=make('button','chapter-expand','View chapter details');expand.type='button';expand.setAttribute('aria-expanded','false');
 scenery.setAttribute('aria-hidden','true');
 /* The close control is a DIRECT child of the dialog — never inside the panel.
   The panel both scrolls (expanded state) and carries a backdrop-filter, and a
   fixed-position child of a filtered/scrolled box is trapped by it (fixed
   behaves like absolute, and the button scrolls out of sight). At dialog level,
   with no filter on the dialog itself, the button stays pinned to the viewport
   corner from any scrolling position, in every state. */
 panel.append(feature,detail,expand);dialog.append(scenery,panel,close);host.append(stage,hint,shortcuts,dialog);
 let angle=.25,last=0,frame=0,width=0,paused=false,hovered=false,visible=false,origin=null;
 let momentum=0,direction=1,gesture=null,lastSweep=null,suppressClickUntil=0,resumeSpin=0;
 const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
 const cards=[];
 /* Portrait phones: a properly sized ring — larger cards, the front society
    presented enlarged, neighbours receding instead of edge-clipped. The same
    perspective language as desktop, scaled to a small stage. */
 function render(){
  const m=mobile.matches;
  const cardWidth=m?Math.min(150,width*.32):Math.min(150,width*.19);
  const cardHeight=cardWidth*1.16;
  const radius=m?Math.min(170,width*.34):Math.min(240,width*.245);
  cards.forEach((card,i)=>{
   const theta=angle+i*Math.PI*2/cards.length,z=Math.cos(theta),x=Math.sin(theta)*radius;
   card.style.width=cardWidth+'px';card.style.height=cardHeight+'px';
   // Turn side cards almost edge-on, preserving the circular layout without
   // a 180-degree flip as they pass the sides of the ring.
   const facing=Math.atan2(Math.sin(theta),Math.abs(Math.cos(theta))+.12)*180/Math.PI;
   if(m){
    const depth=z*.5+.5;                       // 0 back → 1 front
    const front=z>.9;
    const lift=front?1.3:(.5+.5*depth);
    card.style.transform=`translate(-50%,-50%) translate3d(${x*.94}px,${z*54}px,${z*120}px) rotateY(${facing}deg) rotateX(-8deg) scale(${lift})`;
    card.style.opacity=String(.3+.7*depth);
   }else{
    card.style.transform=`translate(-50%,-50%) translate3d(${x}px,${z*78}px,${z*155}px) rotateY(${facing}deg) rotateX(-8deg)`;
    card.style.opacity='';
   }
   card.style.zIndex=String(Math.round((z+1)*100));
  });
 }
 // Chips under the ring: every society reachable with one tap — no hover,
 // no hunting for the swipe. Selecting a chip spins the ring to that society.
 let spinTarget=null;
 function spinTo(i){
  const step=Math.PI*2/cards.length;
  let target=-i*step;
  const k=Math.round((angle-target)/(Math.PI*2));
  target+=k*Math.PI*2;
  spinTarget=target;momentum=0;if(!reduced.matches)paused=false;gesture=null;wake();
 }
 chapters.forEach((chapter,i)=>{
  const chip=make('button','',chapter.id.toUpperCase());chip.type='button';
  chip.style.setProperty('--chip-accent',palette[chapter.id]||'#7457ed');
  chip.title='Show '+chapter.name;
  chip.addEventListener('click',()=>spinTo(i),{signal});
  shortcuts.append(chip);
 });
 const syncHint=()=>{hint.textContent=mobile.matches?'Swipe the ring \u00b7 tap a society for its story':'Drag the ring \u00b7 click a society for its story';};
 syncHint();mobile.addEventListener('change',syncHint,{signal});
 function tick(time){
  const dt=Math.min(time-last||0,50);last=time;
  const keyboardFocus=stage.contains(document.activeElement)&&document.activeElement.matches(':focus-visible');
  if(spinTarget!=null){
   // A chip tap is steering: glide to the chosen society, then release.
   const diff=spinTarget-angle;
   angle+=diff*(1-Math.exp(-dt/150));
   if(Math.abs(spinTarget-angle)<.0006){angle=spinTarget;spinTarget=null;}
   render();
  }else if(visible&&!paused&&!keyboardFocus&&!dialog.open&&!reduced.matches&&!document.hidden&&!gesture?.dragging){
   angle+=dt*(direction*(hovered?.00008:.00032)+momentum);
   momentum*=Math.exp(-dt/1000);if(Math.abs(momentum)<.00001)momentum=0;
   render();
  }
  // Sleep the loop while the ring is off-screen; the intersection observer
  // below restarts it, so an idle tab never burns frames.
  if(visible&&!document.hidden)frame=requestAnimationFrame(tick);
  else{frame=0;last=0;}
 }
 function wake(){if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(tick);}
 function closeDialog(){dialog.close();origin?.focus({preventScroll:true});}
 let expanding=false;
 function expandDialog(){
  if(dialog.classList.contains('is-expanded'))return;
  const before=panel.getBoundingClientRect();
  dialog.classList.add('is-expanded');expand.setAttribute('aria-expanded','true');expand.hidden=true;
  const after=panel.getBoundingClientRect();
  if(!reduced.matches&&before.width&&after.width){
   expanding=true;
   const motion=panel.animate([{transformOrigin:'top left',transform:`translate(${before.left-after.left}px,${before.top-after.top}px) scale(${before.width/after.width},${before.height/after.height})`},{transformOrigin:'top left',transform:'none'}],{duration:600,easing:'cubic-bezier(.22,1,.36,1)'});
   motion.finished.then(()=>{expanding=false;},()=>{expanding=false;});
   detail.animate([{opacity:.65},{opacity:1}],{duration:600,easing:'ease-out'});
  }
 }
 expand.addEventListener('click',expandDialog,{signal});
 /* Desktop-only affordances: the wheel auto-expansion and the upward-swipe
    expansion. On phones the expanded panel scrolls its own body natively, so
    these gestures must never intercept touch scrolling there. */
 const wide=matchMedia('(min-width:701px)');
 dialog.addEventListener('wheel',e=>{if(!wide.matches)return;if(expanding){e.preventDefault();return;}if(e.deltaY>0&&!dialog.classList.contains('is-expanded')){e.preventDefault();expandDialog();}},{passive:false,signal});
 let touchStart=0;
 dialog.addEventListener('touchstart',e=>{touchStart=e.touches[0]?.clientY||0;},{passive:true,signal});
 dialog.addEventListener('touchmove',e=>{if(!wide.matches)return;if(touchStart-(e.touches[0]?.clientY||touchStart)>30)expandDialog();},{passive:true,signal});
 function openChapter(chapter,card){
  origin=card;momentum=0;const from=card.getBoundingClientRect();
  panel.getAnimations().forEach(animation=>animation.cancel());expanding=false;
  dialog.classList.remove('is-expanded');dialog.scrollTop=0;panel.scrollTop=0;expand.hidden=false;expand.setAttribute('aria-expanded','false');
  panel.style.setProperty('--chapter-accent',palette[chapter.id]||'#3655aa');
  scenery.replaceChildren();
  const original=host.closest('section').querySelector('.chapter-hand-scene svg');
  if(original){
   const art=original.cloneNode(true);scenery.append(art);
   for(const id of ['A','B','C','D']){const arm=art.querySelector('#arm'+id),hand=art.querySelector('#hand'+id),length=arm.getTotalLength(),p=arm.getPointAtLength(length),q=arm.getPointAtLength(length-2),angle=Math.atan2(p.y-q.y,p.x-q.x)*180/Math.PI+90;
    arm.style.strokeDasharray='none';arm.style.strokeDashoffset='0';arm.style.opacity='1';hand.style.opacity='1';hand.setAttribute('transform',`translate(${p.x} ${p.y}) rotate(${angle}) scale(.82)`);for(const rays of hand.querySelectorAll('.rays'))rays.style.opacity='1';}
  }
  feature.replaceChildren();detail.replaceChildren();
  const logo=make('img');logo.src=chapter.logo;logo.alt=chapter.name+' logo';feature.append(logo);
  const eyebrow=make('p','chapters-eyebrow',chapter.id==='wie'?'Affinity group / IEEE SB VJEC':'Student chapter / IEEE SB VJEC');
  const title=make('h3');title.id='chapter-dialog-title';title.append(document.createTextNode('IEEE '),make('span','',chapter.name.replace(/^IEEE\s+/,'')));
  const description=make('p','chapter-description',chapter.description);
  detail.append(eyebrow,title,description);
  const topicList=make('div','chapter-topics');topicList.setAttribute('aria-label','Chapter areas of interest');
  (topics[chapter.id]||[]).forEach(topic=>topicList.append(make('span','chapter-topic',topic)));detail.append(topicList);
  if(chapter.team?.length){
   const committee=make('section','chapter-committee');committee.append(make('h4','chapter-team-heading','Executive committee'));
   const list=make('dl','chapter-team');
    chapter.team.forEach(member=>{const item=make('div'),role=make('dt','',member.role),name=make('span','chapter-member-name',member.name),person=make('dd',member.image?'has-photo':'');if(member.image){const photo=make('img','chapter-team-photo');photo.src=member.image;photo.alt='';photo.loading='lazy';person.append(photo,name);}else person.textContent=member.name;item.append(role,person);list.append(item);});committee.append(list);detail.append(committee);
  }
  if(chapter.source){const source=make('a','chapter-source','Explore the chapter source');source.href=chapter.source;source.target='_blank';source.rel='noopener noreferrer';detail.append(source);}
  dialog.showModal();document.body.classList.add('chapter-modal-open');
  if(!reduced.matches){
   const to=feature.getBoundingClientRect();
   feature.animate([{transform:`translate(${from.x-to.x}px,${from.y-to.y}px) scale(${from.width/to.width},${from.height/to.height}) rotateY(-20deg)`,opacity:.65},{transform:'none',opacity:1}],{duration:620,easing:'cubic-bezier(.2,.8,.2,1)'});
   detail.animate([{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'none'}],{duration:450,delay:160,fill:'backwards'});
  }
 }
 chapters.forEach(chapter=>{
  const card=make('button','chapter-card');card.type='button';card.dataset.chapter=chapter.id;
  card.setAttribute('aria-label','Explore '+chapter.name);card.setAttribute('aria-haspopup','dialog');
  card.style.setProperty('--card-accent',palette[chapter.id]||'#7457ed');
  const surface=make('span','chapter-surface');card.append(surface);
  const image=make('img','chapter-face chapter-face--front');image.src=chapter.logo;image.alt='';image.draggable=false;surface.append(image);
  card.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')hovered=true;},{signal});
  card.addEventListener('pointerleave',()=>{hovered=false;card.style.removeProperty('--hover-x');card.style.removeProperty('--hover-y');},{signal});
  card.addEventListener('pointermove',e=>{
   if(e.pointerType==='touch'||reduced.matches)return;
   const r=card.getBoundingClientRect();
   card.style.setProperty('--hover-x',((e.clientX-r.left)/r.width-.5)*10+'deg');
   card.style.setProperty('--hover-y',-((e.clientY-r.top)/r.height-.5)*10+'deg');
  },{signal});
  card.addEventListener('click',()=>openChapter(chapter,card),{signal});stage.append(card);cards.push(card);
 });
 // A horizontal gesture turns the ring directly; release preserves its velocity.
 // Keep vertical touch gestures available for normal page scrolling.
 stage.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  // Touch-to-stop: the instant a pointer lands (a tap, or the start of the next
  // swipe) any spin momentum is seized and the ring holds exactly where it is,
  // so the following tap lands on the card the user is aiming at. A real drag
  // re-engages motion in the move handler below.
  momentum=0;spinTarget=null;
  if(!reduced.matches)paused=true;
  gesture={id:e.pointerId,startX:e.clientX,startY:e.clientY,x:e.clientX,time:e.timeStamp,dragging:false};lastSweep=null;
 },{signal});
 stage.addEventListener('pointermove',e=>{
  if(gesture&&gesture.id===e.pointerId){
   const totalX=e.clientX-gesture.startX,totalY=e.clientY-gesture.startY;
   if(!gesture.dragging&&Math.abs(totalX)>8&&Math.abs(totalX)>Math.abs(totalY)*1.15){
    gesture.dragging=true;stage.setPointerCapture(e.pointerId);stage.classList.add('is-dragging');
    momentum=0;if(!reduced.matches)paused=false;
   }
   if(gesture.dragging){
    const dx=e.clientX-gesture.x,dt=Math.max(8,e.timeStamp-gesture.time);
    angle+=dx*.006;momentum=clamp(dx/dt*.006,-.018,.018);if(dx)direction=Math.sign(dx);
    suppressClickUntil=performance.now()+450;render();e.preventDefault();
   }
   gesture.x=e.clientX;gesture.time=e.timeStamp;return;
  }
  // A quick mouse strike across the cards also gives the wheel a push.
  if(e.pointerType==='mouse'&&!e.buttons&&!paused&&!reduced.matches&&lastSweep){
   const dt=e.timeStamp-lastSweep.time,dx=e.clientX-lastSweep.x,dy=e.clientY-lastSweep.y;
   if(dt>0&&dt<100&&Math.abs(dx)>5&&Math.abs(dx)>Math.abs(dy)*1.2&&Math.abs(dx/dt)>.55){
    const push=clamp(dx/dt*.003,-.012,.012);momentum=momentum*.4+push*.6;direction=Math.sign(dx);
   }
  }
  lastSweep={x:e.clientX,y:e.clientY,time:e.timeStamp};
 },{signal});
 function endGesture(e){
  if(!gesture||gesture.id!==e.pointerId)return;
  if(gesture.dragging){
   if(e.type==='pointercancel'||e.timeStamp-gesture.time>120||reduced.matches)momentum=0;
   suppressClickUntil=performance.now()+450;
   if(stage.hasPointerCapture(e.pointerId))stage.releasePointerCapture(e.pointerId);
  }else if(e.pointerType!=='touch'&&!reduced.matches){
   // A pure mouse tap froze the ring for selection; ambient motion politely
   // returns a few seconds later so the section never reads as dead.
   clearTimeout(resumeSpin);resumeSpin=setTimeout(()=>{paused=false;},4500);
  }
  gesture=null;lastSweep=null;stage.classList.remove('is-dragging');hovered=false;
 }
 stage.addEventListener('pointerup',endGesture,{signal});stage.addEventListener('pointercancel',endGesture,{signal});
 stage.addEventListener('lostpointercapture',endGesture,{signal});
 stage.addEventListener('pointerleave',()=>{lastSweep=null;},{signal});
 stage.addEventListener('click',e=>{if(performance.now()<suppressClickUntil){e.preventDefault();e.stopImmediatePropagation();}},{capture:true,signal});
 stage.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault();angle+=(e.key==='ArrowLeft'?-1:1)*Math.PI*2/cards.length;render();
  }
 },{signal});
 close.addEventListener('click',closeDialog,{signal});
 dialog.addEventListener('click',e=>{if(e.target===dialog)closeDialog();},{signal});
 dialog.addEventListener('close',()=>{document.body.classList.remove('chapter-modal-open');origin?.focus({preventScroll:true});},{signal});
 const observer=new ResizeObserver(()=>{width=stage.clientWidth;render();});observer.observe(stage);
 const intersection=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible){momentum=0;if(!reduced.matches)paused=false;spinTarget=null;}wake();});intersection.observe(stage);
 reduced.addEventListener('change',()=>{paused=reduced.matches;momentum=0;},{signal});
 paused=reduced.matches;frame=requestAnimationFrame(tick);host.dataset.chaptersReady='true';
 return ()=>{clearTimeout(resumeSpin);cancelAnimationFrame(frame);observer.disconnect();intersection.disconnect();events.abort();document.body.classList.remove('chapter-modal-open');host.replaceChildren();delete host.dataset.chaptersReady;};
}
