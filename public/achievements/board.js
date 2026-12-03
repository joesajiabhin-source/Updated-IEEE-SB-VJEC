// Paper-curl projection adapted from the supplied rounded_3d_paper_board source.
// The boards are grouped by year (see achievements.tsx): each page receives its
// own {year, items} group, draws up to five corkboard cards, and binds its
// accordion entries to that group's milestones.
export function mountAchievementBoards(section, groups) {
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const modal=document.createElement('dialog');modal.className='achievement-detail-dialog';modal.setAttribute('aria-labelledby','achievement-detail-title');
 const panel=document.createElement('article');panel.className='achievement-detail-panel';
 const close=document.createElement('button');close.type='button';close.className='achievement-detail-close';close.setAttribute('aria-label','Close achievement details');close.textContent='×';
 const visual=document.createElement('div');visual.className='achievement-detail-visual';const poster=document.createElement('img');poster.className='achievement-detail-poster';poster.alt='';visual.append(poster);
 const copy=document.createElement('div');copy.className='achievement-detail-copy';const year=document.createElement('span');year.className='achievement-detail-year';const title=document.createElement('h2');title.id='achievement-detail-title';const description=document.createElement('p');description.className='achievement-detail-description';const people=document.createElement('div');people.className='achievement-detail-people';const footer=document.createElement('div');footer.className='achievement-detail-footer';const label=document.createElement('span');label.textContent='IEEE SB VJEC / MILESTONE';const done=document.createElement('button');done.type='button';done.textContent='Done';footer.append(label,done);copy.append(year,title,description,people,footer);panel.append(close,visual,copy);modal.append(panel);section.append(modal);let returnFocus=null;
 function openAchievement(item,trigger){returnFocus=trigger;year.textContent=String(item.year);title.textContent=item.title;description.textContent=item.description;poster.src=item.image||'';poster.alt=item.image_kind==='illustration'?'Illustrative achievement image':'';visual.hidden=!item.image;people.replaceChildren();(item.people||[]).forEach(person=>{const chip=document.createElement('div');chip.className='achievement-person';const image=document.createElement('img');image.src=person.image;image.alt='';image.loading='lazy';const text=document.createElement('span');text.textContent=person.name;const role=document.createElement('small');role.textContent=person.role;const words=document.createElement('div');words.append(text,role);chip.append(image,words);people.append(chip);});modal.showModal();document.body.classList.add('achievement-detail-open');if(!reduced.matches){copy.animate([{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'none'}],{duration:420,easing:'cubic-bezier(.2,.8,.2,1)'});if(item.image)poster.animate([{transform:'scale(.94)',opacity:.5},{transform:'scale(1)',opacity:1}],{duration:480,easing:'cubic-bezier(.2,.8,.2,1)'});}}
 function closeAchievement(){if(modal.open)modal.close();}
 close.addEventListener('click',closeAchievement);done.addEventListener('click',closeAchievement);modal.addEventListener('click',event=>{if(event.target===modal)closeAchievement();});modal.addEventListener('close',()=>{document.body.classList.remove('achievement-detail-open');returnFocus?.focus({preventScroll:true});});
 // Entry → milestone binding runs per page with that page's own group, so the
 // modal always opens the achievement the reader actually tapped.
 function bindEntries(element,items){element.querySelectorAll('.achievement-entry').forEach((entry,index)=>{const item=items[index];if(!item)return;entry.querySelector('summary')?.addEventListener('click',event=>{event.preventDefault();openAchievement(item,event.currentTarget);});});}
 const W=960,H=620,CW=204,CH=220,P=850,radius=18;
 const positions=[[166,115,-11],[480,155,-7],[789,115,11],[292,365,-9],[670,365,9]];
 const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
 const ease=v=>{v=clamp(v);return v*v*v*(v*(v*6-15)+10);};
 const pages=[];
 const round=(ctx,x,y,w,h,r,color)=>{ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=color;ctx.fill();};
 const polygon=(ctx,points,color)=>{ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();ctx.fillStyle=color;ctx.fill();};
 function wrap(ctx,value,x,y,maxWidth,lineHeight,maxLines){
  const words=value.split(/\s+/);let line='',count=0;
  for(const word of words){const next=line?line+' '+word:word;if(ctx.measureText(next).width>maxWidth&&line){ctx.fillText(line,x,y+count*lineHeight);count++;line=word;if(count===maxLines-1)break;}else line=next;}
  if(line&&count<maxLines)ctx.fillText(line,x,y+count*lineHeight);
 }
 function texture(item,image){
  const canvas=document.createElement('canvas');canvas.width=CW*3;canvas.height=CH*3;const c=canvas.getContext('2d');c.scale(3,3);
  const blue=c.createLinearGradient(0,0,CW,CH);blue.addColorStop(0,'#2577ff');blue.addColorStop(1,'#0643c8');round(c,0,0,CW,CH,radius,blue);
  c.save();c.beginPath();c.roundRect(10,10,184,155,13);c.clip();c.fillStyle='#f9fbff';c.fillRect(10,10,184,155);
  if(image&&image.complete&&image.naturalWidth){const scale=Math.max(184/image.naturalWidth,155/image.naturalHeight);const w=image.naturalWidth*scale,h=image.naturalHeight*scale;c.drawImage(image,10+(184-w)/2,10+(155-h)/2,w,h);if(item.image_kind==='illustration'){c.fillStyle='rgba(10,25,55,.66)';c.fillRect(10,10,184,20);c.fillStyle='#fff';c.font='700 8px Arial';c.fillText('ILLUSTRATIVE PHOTO',17,23);}c.fillStyle='rgba(11,30,73,.6)';c.fillRect(10,103,184,62);}
  else{c.fillStyle='#e6eeff';c.fillRect(10,10,184,155);c.strokeStyle='#bbcdf8';c.lineWidth=1;for(let x=10;x<194;x+=18){c.beginPath();c.moveTo(x,10);c.lineTo(x,165);c.stroke();}for(let y=10;y<165;y+=18){c.beginPath();c.moveTo(10,y);c.lineTo(194,y);c.stroke();}c.fillStyle='#0c52d7';c.font='800 42px Arial';c.fillText('✦',24,63);}
  c.fillStyle=image&&image.complete&&image.naturalWidth?'#fff':'#132c58';c.font='700 13px Arial';wrap(c,item.title,21,image&&image.complete&&image.naturalWidth?122:88,162,17,3);c.restore();
  c.fillStyle='#fff';c.font='700 18px Arial';c.fillText(item.year,16,195);c.font='600 11px Arial';c.textAlign='right';c.fillText('IEEE SB VJEC',188,195);return canvas;
 }
 function inset(y){const t=Math.min(y,CH-y);return t<radius?radius-Math.sqrt(Math.max(0,radius*radius-(radius-t)*(radius-t))):0;}
 function surface(card,u){const p=ease((u-.22)/1.48),age=Math.max(0,u-1.7);const vibration=u>1.7?.085*Math.exp(-age*7)*Math.sin(age*15):0;const bend=2.65*(1-p)+.075+card.lift+vibration;let y=-14,z=0;const rows=[],N=32,step=CH/N;
  for(let j=0;j<=N;j++){const v=j/N;if(j){const m=(j-.5)/N,a=bend*Math.pow(clamp((m-.065)/.935),1.4);y+=step*Math.cos(a);z+=step*Math.sin(a);}const zoom=P/(P-z);rows.push({y:y*zoom,w:CW*zoom,half:(CW/2-inset(v*CH))*zoom,z,theta:bend*Math.pow(clamp((v-.065)/.935),1.4)});}return rows;
 }
 function drawCard(c,card,u){if(u<0)return;const rows=surface(card,u),N=rows.length-1;c.save();c.translate(card.x,card.y);c.rotate((card.a+card.swing)*Math.PI/180);c.globalAlpha=ease(u/.13);const outline=rows.map(r=>[-r.half,r.y]).concat(rows.slice().reverse().map(r=>[r.half,r.y]));c.save();c.shadowColor='rgba(25,31,49,.30)';c.shadowBlur=12;c.shadowOffsetX=5;c.shadowOffsetY=10;polygon(c,outline,'rgba(25,35,61,.16)');c.restore();polygon(c,outline.map(p=>[p[0]+1.5,p[1]+2.5]),'#103d96');
  const order=Array.from({length:N},(_,j)=>j).sort((a,b)=>(rows[a].z+rows[a+1].z)-(rows[b].z+rows[b+1].z));
  for(const j of order){const A=rows[j],B=rows[j+1],y=Math.min(A.y,B.y),h=Math.max(.08,Math.abs(B.y-A.y)),w=(A.w+B.w)/2,light=Math.cos((A.theta+B.theta)*.5);if(B.y>=A.y){c.drawImage(card.texture,0,j*card.texture.height/N,card.texture.width,card.texture.height/N,-w/2,y-.23,w,h+.46);if(light<.97){c.fillStyle=`rgba(6,22,59,${(1-light)*.18})`;c.fillRect(-w/2,y,w,h);}}else{c.fillStyle='#2463be';c.fillRect(-w/2,y-.23,w,h+.46);}}c.restore();
 }
 function pin(c,card,u){if(u<0)return;const p=ease(u/.28);c.save();c.globalAlpha=ease(u/.1);c.translate(card.x,card.y-(1-p)*65);c.rotate(-.24);c.shadowColor='#172f6555';c.shadowBlur=5;c.shadowOffsetY=5;c.fillStyle='#0b3f9b';c.beginPath();c.ellipse(0,-2,11,6,0,0,Math.PI*2);c.fill();round(c,-6,-29,12,27,5,'#2567dc');c.beginPath();c.ellipse(0,-29,13,8,0,0,Math.PI*2);c.fillStyle='#1051bf';c.fill();c.beginPath();c.ellipse(-4,-32,5,2,0,0,Math.PI*2);c.fillStyle='#9bc6ff';c.fill();c.restore();}
 function draw(page,dt){const c=page.ctx;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,page.canvas.width,page.canvas.height);c.setTransform(1.5,0,0,1.5,0,0);
  [[0,1],[1,2],[2,4],[4,3]].forEach(([a,b],i)=>{const first=page.cards[a],second=page.cards[b];if(!first||!second)return;const progress=ease((page.time-Math.max(first.delay,second.delay)-1.52)/.65);c.save();c.strokeStyle='#252c40';c.lineWidth=2;c.setLineDash([900*progress,900]);c.beginPath();c.moveTo(first.x,first.y);const cy=[60,60,235,320][i],dx=second.x-first.x;c.bezierCurveTo(first.x+dx*.27,cy,second.x-dx*.27,cy,second.x,second.y);c.stroke();c.restore();});
  page.cards.forEach(card=>{if(dt){card.vel+=(-85*card.swing-10*card.vel)*dt;card.swing+=card.vel*dt;card.lift+=(card.target-card.lift)*(1-Math.exp(-dt*9));}drawCard(c,card,page.time-card.delay);});page.cards.forEach(card=>pin(c,card,page.time-card.delay));
 }
 section.querySelectorAll('.achievement-page').forEach((element,pageIndex)=>{
  const group=groups[pageIndex]||{items:[]};
  const items=group.items;
  const boardItems=items.slice(0,5);
  const canvas=element.querySelector('canvas');const page={element,canvas,ctx:canvas.getContext('2d'),time:0,last:0,frame:0,visible:false,initialized:false,cards:[]};
  page.cards=boardItems.map((item,i)=>{const [x,y,a]=positions[i],card={x,y,a,delay:.08+i*.56,swing:0,vel:0,lift:0,target:0,texture:texture(item,null)};if(item.image){const image=new Image();image.onload=()=>{const prepare=()=>{card.texture=texture(item,image);if(page.visible&&!page.frame)draw(page,0);};if('requestIdleCallback' in window)requestIdleCallback(prepare,{timeout:1200});else setTimeout(prepare,0);};image.src=item.image;}return card;});
  bindEntries(element,items);
  function tick(now){page.frame=0;if(!page.visible||reduced.matches)return;const elapsed=page.last?Math.min(.12,(now-page.last)/1000):0,dt=Math.min(.033,elapsed);page.last=now;page.time=Math.min(5.4,page.time+elapsed*1.9);draw(page,dt);const moving=page.cards.some(card=>Math.abs(card.vel)>.01||Math.abs(card.swing)>.01||Math.abs(card.lift-card.target)>.001);if(page.time<5.4||moving)page.frame=requestAnimationFrame(tick);else page.last=0;}
  page.start=()=>{cancelAnimationFrame(page.frame);page.last=0;if(reduced.matches){page.time=5.4;draw(page,0);}else if(page.visible){page.frame=requestAnimationFrame(tick);}};
  canvas.addEventListener('pointermove',event=>{const rect=canvas.getBoundingClientRect(),x=(event.clientX-rect.left)*W/rect.width,y=(event.clientY-rect.top)*H/rect.height;const active=page.cards.findIndex(card=>Math.abs(x-card.x)<CW*.48&&y>card.y-12&&y<card.y+CH-14&&page.time>card.delay+1.8);let changed=false;page.cards.forEach((card,index)=>{const next=index===active?.18:0;if(next!==card.target){changed=true;if(next)card.vel+=index%2?7:-7;card.target=next;}});if(changed&&!page.frame)page.start();canvas.style.cursor=active<0?'default':'pointer';page.active=active;});
  canvas.addEventListener('pointerleave',()=>{page.cards.forEach(card=>card.target=0);if(!page.frame)page.start();});canvas.addEventListener('click',event=>{if(page.active>=0){const item=items[page.active];if(item)openAchievement(item,event.currentTarget);}});
  pages.push(page);draw(page,0);
 });
 let visible=false,scrollFrame=0;
 // On phones the boards become stacked accordions (see board.css); every
 // page must stay active and clickable instead of being scroll-swapped.
 const stacked=matchMedia('(max-width:700px)');
 section.classList.add('achievement-ready');
 function update(){scrollFrame=0;const bounds=section.getBoundingClientRect(),stage=section.querySelector('.achievement-sticky'),distance=Math.max(1,section.offsetHeight-(stage?.offsetHeight||innerHeight));const progress=clamp(-bounds.top/distance);const index=Math.min(pages.length-1,Math.floor(progress*pages.length));
  pages.forEach((page,i)=>{const active=stacked.matches||reduced.matches||i===index;page.element.classList.toggle('is-active',active);page.element.inert=!active;page.element.setAttribute('aria-hidden',String(!active));const nowVisible=visible&&active&&page.canvas.offsetParent!==null;if(nowVisible!==page.visible){page.visible=nowVisible;if(nowVisible&&!reduced.matches&&!page.initialized){page.initialized=true;page.time=1.4;}page.start();}});
 }
 function schedule(){if(!scrollFrame)scrollFrame=requestAnimationFrame(update);}
 const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;schedule();},{rootMargin:'600px 0px',threshold:0});observer.observe(section);
 const onMotion=()=>{pages.forEach(page=>{page.visible=false;cancelAnimationFrame(page.frame);});schedule();};reduced.addEventListener('change',onMotion);stacked.addEventListener('change',schedule);
 window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule,{passive:true});update();
 return ()=>{observer.disconnect();cancelAnimationFrame(scrollFrame);window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);reduced.removeEventListener('change',onMotion);stacked.removeEventListener('change',schedule);closeAchievement();modal.remove();pages.forEach(page=>{cancelAnimationFrame(page.frame);page.element.inert=false;page.element.removeAttribute('aria-hidden');});section.classList.remove('achievement-ready');};
}
