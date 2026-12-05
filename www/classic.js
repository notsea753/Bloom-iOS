/* BLOOM Classic — fixed-board jigsaw */
window.BloomClassic = { async start({board,image,pieces,bonds,onChange,onSound,onComplete}) {
  const n=Math.sqrt(pieces), ids=Array.from({length:pieces},(_,i)=>i);
  const img=new Image(); img.src=image; await img.decode();
  const placed=new Set((Array.isArray(bonds)?bonds:[]).filter(i=>Number.isInteger(i)&&i>=0&&i<pieces));
  const history=[]; let drag=null, dead=false;
  const trayOrder=ids.slice(); for(let i=pieces-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[trayOrder[i],trayOrder[j]]=[trayOrder[j],trayOrder[i]];}
  const W=600,H=800,w=W/n,h=H/n,p=Math.min(w,h)*.25;
  const source=document.createElement('canvas'); source.width=W;source.height=H;
  const scale=Math.max(W/img.width,H/img.height);source.getContext('2d').drawImage(img,(W-img.width*scale)/2,(H-img.height*scale)/2,img.width*scale,img.height*scale);
  function edge(ctx,x,y,dx,dy,s){
    const a=Math.min(w,h)*.22, len=Math.hypot(dx,dy), nx=dy/len*a*s,ny=-dx/len*a*s;
    const pt=(t,k)=>[x+dx*t+nx*k,y+dy*t+ny*k];
    if(s){ctx.lineTo(...pt(.34,0));ctx.bezierCurveTo(...pt(.46,0),...pt(.28,1),...pt(.5,1));ctx.bezierCurveTo(...pt(.72,1),...pt(.54,0),...pt(.66,0));}ctx.lineTo(x+dx,y+dy);
  }
  const sign=(r,c)=>((r*7+c*3)%2?1:-1);
  function tile(id, guide=false){const r=Math.floor(id/n),c=id%n,x=c*w,y=r*h;
    const cv=document.createElement('canvas');cv.width=Math.ceil(w+2*p);cv.height=Math.ceil(h+2*p);const ctx=cv.getContext('2d');ctx.translate(p-x,p-y);ctx.beginPath();ctx.moveTo(x,y);
    edge(ctx,x,y,w,0,r?-sign(r-1,c):0);edge(ctx,x+w,y,0,h,c<n-1?sign(r,c+17):0);edge(ctx,x+w,y+h,-w,0,r<n-1?sign(r,c):0);edge(ctx,x,y+h,0,-h,c?-sign(r,c-1+17):0);ctx.closePath();if(guide){ctx.fillStyle='rgba(255,255,255,.18)';ctx.fill();ctx.strokeStyle='rgba(45,86,112,.42)';ctx.lineWidth=1.6;}else{ctx.save();ctx.clip();ctx.drawImage(source,0,0);ctx.restore();ctx.strokeStyle='rgba(255,255,255,.75)';ctx.lineWidth=1.5;}ctx.stroke();return cv;
  }
  const oldStyle=board.getAttribute('style');board.removeAttribute('style');board.classList.add('classic-board');
  const panel=document.createElement('div');panel.className='classic-panel';
  const label=document.createElement('div');label.className='classic-count';
  const tray=document.createElement('div');tray.className='classic-tray';
  const controls=document.createElement('div');controls.className='classic-controls';
  for(const [symbol,dir] of [['‹',-1],['›',1]]){const b=document.createElement('button');b.className='icon-button';b.textContent=symbol;b.setAttribute('aria-label',dir<0?'Previous pieces':'Next pieces');b.onclick=()=>tray.scrollBy({left:dir*tray.clientWidth*.8,behavior:'smooth'});controls.append(b);}
  panel.append(label,tray,controls);board.after(panel);
  const order=()=>placed.size===pieces?ids.slice():ids.map(i=>(i+1)%pieces);
  function render(){if(dead)return;board.replaceChildren();tray.replaceChildren();label.textContent=`🧩 ${placed.size} / ${pieces}`;
    for(const id of ids){if(placed.has(id))continue;const cv=tile(id,true);cv.className="classic-guide";cv.dataset.slot=id;cv.style.cssText=`left:${(id%n*w-p)/W*100}%;top:${(Math.floor(id/n)*h-p)/H*100}%;width:${(w+2*p)/W*100}%;height:${(h+2*p)/H*100}%`;board.append(cv);}
    for(const id of ids){if(!placed.has(id))continue;const cv=tile(id);cv.className='classic-fixed';cv.style.cssText=`left:${(id%n*w-p)/W*100}%;top:${(Math.floor(id/n)*h-p)/H*100}%;width:${(w+2*p)/W*100}%;height:${(h+2*p)/H*100}%`;board.append(cv);}
    for(const id of trayOrder){if(placed.has(id))continue;const cv=tile(id);cv.className='classic-loose';cv.addEventListener('pointerdown',e=>begin(e,id,cv));tray.append(cv);}
    panel.hidden=placed.size===pieces;
  }
  function commit(id,kind){if(dead||placed.has(id))return;history.push([...placed]);placed.add(id);render();onSound?.('correct');onChange?.(order(),kind);if(placed.size===pieces)onComplete?.();}
  function begin(e,id,cv){if(drag||dead||e.button!==0)return;e.preventDefault();const rect=board.getBoundingClientRect();const ghost=tile(id);ghost.className='classic-ghost';ghost.style.width=`${rect.width*(w+2*p)/W}px`;ghost.style.height=`${rect.height*(h+2*p)/H}px`;document.body.append(ghost);drag={id,ghost,pointer:e.pointerId};move(e);}
  function move(e){if(!drag||e.pointerId!==drag.pointer)return;drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px';const r=board.getBoundingClientRect(),x=r.left+(drag.id%n+.5)*r.width/n,y=r.top+(Math.floor(drag.id/n)+.5)*r.height/n;board.querySelector(`[data-slot="${drag.id}"]`)?.classList.toggle('classic-target',Math.abs(e.clientX-x)<r.width/n*.48&&Math.abs(e.clientY-y)<r.height/n*.48);}
  function end(e){if(!drag||e.pointerId!==drag.pointer)return;const {id,ghost}=drag;drag=null;ghost.remove();board.querySelector('.classic-target')?.classList.remove('classic-target');if(e.type==='pointercancel')return;const r=board.getBoundingClientRect(),x=r.left+(id%n+.5)*r.width/n,y=r.top+(Math.floor(id/n)+.5)*r.height/n;if(Math.abs(e.clientX-x)<r.width/n*.48&&Math.abs(e.clientY-y)<r.height/n*.48)commit(id,'move');}
  window.addEventListener('pointermove',move);window.addEventListener('pointerup',end);window.addEventListener('pointercancel',end);render();
  return {getOrder:order,getBonds:()=>[...placed],canUndo:()=>history.length>0&&placed.size<pieces,undo(){if(!history.length||placed.size===pieces)return;placed.clear();history.pop().forEach(i=>placed.add(i));render();onChange?.(order(),'undo');},hint(){const id=trayOrder.find(i=>!placed.has(i));if(id!==undefined)commit(id,'hint');},destroy(){dead=true;drag?.ghost.remove();drag=null;window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',end);window.removeEventListener('pointercancel',end);panel.remove();board.replaceChildren();board.classList.remove('classic-board');if(oldStyle===null)board.removeAttribute('style');else board.setAttribute('style',oldStyle);}};
}};
