/* BLOOM Classic — fixed-board jigsaw */
window.BloomClassic = { async start({board,image,pieces,bonds,onChange,onSound,onComplete}) {
  const n=Math.sqrt(pieces), ids=Array.from({length:pieces},(_,i)=>i);
  const img=new Image(); img.src=image; await img.decode();
  const placed=new Set((Array.isArray(bonds)?bonds:[]).filter(i=>Number.isInteger(i)&&i>=0&&i<pieces));
  const loose=new Map(); let groups=[];
  if(bonds && !Array.isArray(bonds)){ for(const id of bonds.fixed||[]) if(ids.includes(id)) placed.add(id); for(const [id,x,y] of bonds.loose||[]) if(ids.includes(id)&&!placed.has(id)&&Number.isFinite(x)&&Number.isFinite(y)) loose.set(id,[x,y]); groups=(bonds.groups||[]).filter(g=>Array.isArray(g)&&g.every(id=>loose.has(id))); }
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
  const home=id=>[id%n*w,Math.floor(id/n)*h];
  const snapshot=()=>({fixed:[...placed],loose:[...loose].map(([id,[x,y]])=>[id,x,y]),groups:groups.map(g=>g.slice())});
  function restore(s){placed.clear();s.fixed.forEach(id=>placed.add(id));loose.clear();s.loose.forEach(([id,x,y])=>loose.set(id,[x,y]));groups=s.groups.map(g=>g.slice());}
  const group=id=>groups.find(g=>g.includes(id))||[id];
  function unlink(g){groups=groups.filter(a=>!a.some(id=>g.includes(id)));}
  function position(cv,x,y){cv.style.cssText=`left:${(x-p)/W*100}%;top:${(y-p)/H*100}%;width:${(w+2*p)/W*100}%;height:${(h+2*p)/H*100}%`;}
  function render(){if(dead)return;const scroll=tray.scrollLeft;board.replaceChildren();tray.replaceChildren();label.textContent=`🧩 ${placed.size} / ${pieces}`;
    if(placed.size===pieces){
      const final=source.cloneNode();final.getContext('2d').drawImage(source,0,0);
      final.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;';
      board.append(final);panel.hidden=true;
      if(final.animate)final.animate([{opacity:.65},{opacity:1}],{duration:300,easing:'ease-out'});
      return;
    }
    for(const id of ids){if(placed.has(id))continue;const cv=tile(id,true);cv.className='classic-guide';position(cv,...home(id));board.append(cv);}
    for(const id of placed){const cv=tile(id);cv.className='classic-fixed';position(cv,...home(id));board.append(cv);}
    for(const [id,pos] of loose){const cv=tile(id);cv.className='classic-fixed';cv.dataset.classicPiece=String(id);position(cv,...pos);cv.style.pointerEvents='auto';cv.style.touchAction='none';cv.addEventListener('pointerdown',e=>begin(e,id,cv));board.append(cv);}
    for(const id of trayOrder){if(placed.has(id)||loose.has(id))continue;const cv=tile(id);cv.className='classic-loose';cv.dataset.classicPiece=String(id);cv.addEventListener('pointerdown',e=>begin(e,id,cv));tray.append(cv);}tray.scrollLeft=scroll;panel.hidden=placed.size===pieces;
  }
  function changed(kind,correct){render();if(correct)onSound?.('correct');onChange?.(order(),kind);if(placed.size===pieces)onComplete?.();}
  function begin(e,id,cv){if(drag||dead||e.button!==0)return;e.preventDefault();const r=board.getBoundingClientRect(),g=group(id).slice(),base=loose.get(id)||home(id), ghosts=[];for(const k of g){const pos=loose.get(k)||base,ghost=tile(k);ghost.className='classic-ghost';ghost.style.width=`${r.width*(w+2*p)/W}px`;ghost.style.height=`${r.height*(h+2*p)/H}px`;document.body.append(ghost);ghosts.push({ghost,dx:pos[0]-base[0],dy:pos[1]-base[1]});}const hidden=[...board.querySelectorAll('[data-classic-piece]'),...tray.querySelectorAll('[data-classic-piece]')].filter(el=>g.includes(Number(el.dataset.classicPiece)));hidden.forEach(el=>el.style.visibility='hidden');drag={id,g,ghosts,hidden,pointer:e.pointerId};move(e);}
  function move(e){if(!drag||e.pointerId!==drag.pointer)return;const r=board.getBoundingClientRect();for(const a of drag.ghosts){a.ghost.style.left=e.clientX+a.dx*r.width/W+'px';a.ghost.style.top=e.clientY+a.dy*r.height/H+'px';}}
  function end(e){if(!drag||e.pointerId!==drag.pointer)return;const {id,g,ghosts,hidden}=drag;drag=null;ghosts.forEach(a=>a.ghost.remove());hidden.forEach(el=>el.style.visibility='');if(e.type==='pointercancel')return;const r=board.getBoundingClientRect(),t=panel.getBoundingClientRect();if(e.clientX>=t.left&&e.clientX<=t.right&&e.clientY>=t.top&&e.clientY<=t.bottom){if(!loose.has(id))return;history.push(snapshot());unlink(g);g.forEach(k=>loose.delete(k));changed('move',false);return;}
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)return;
    let x=(e.clientX-r.left)/r.width*W-w/2,y=(e.clientY-r.top)/r.height*H-h/2;
    const offsets=g.map((k,i)=>[k,ghosts[i].dx,ghosts[i].dy]);const minX=-Math.min(...offsets.map(a=>a[1])),maxX=W-w-Math.max(...offsets.map(a=>a[1])),minY=-Math.min(...offsets.map(a=>a[2])),maxY=H-h-Math.max(...offsets.map(a=>a[2]));x=Math.max(minX,Math.min(maxX,x));y=Math.max(minY,Math.min(maxY,y));
    const near=(a,b)=>Math.abs(a[0]-b[0])<w*.23&&Math.abs(a[1]-b[1])<h*.23;
    const adjacent=(a,b)=>Math.abs(a%n-b%n)+Math.abs(Math.floor(a/n)-Math.floor(b/n))===1;
    let merged=g.slice(),correct=near([x,y],home(id));if(correct){[x,y]=home(id);}else{outer:for(const [k,dx,dy] of offsets){for(const [j,pos] of loose){if(g.includes(j)||!adjacent(k,j))continue;const hk=home(k),hj=home(j),target=[pos[0]+hk[0]-hj[0]-dx,pos[1]+hk[1]-hj[1]-dy];if(near([x,y],target)&&target[0]>=minX&&target[0]<=maxX&&target[1]>=minY&&target[1]<=maxY){[x,y]=target;merged.push(...group(j));break outer;}}}}
    const candidates=offsets.map(([k,dx,dy])=>[k,x+dx,y+dy]);const overlap=(a,b)=>Math.abs(a[0]-b[0])<w*.90&&Math.abs(a[1]-b[1])<h*.90;
    for(const [k,px,py] of candidates){for(const j of placed)if(overlap([px,py],home(j)))return;for(const [j,pos] of loose)if(!g.includes(j)&&overlap([px,py],pos))return;}
    history.push(snapshot());unlink(merged);for(const [k,px,py] of candidates){if(correct){loose.delete(k);placed.add(k);}else loose.set(k,[px,py]);}if(!correct&&merged.length>1)groups.push(merged);changed('move',correct||merged.length>g.length);
  }
  function cancelDrag(){if(!drag)return;drag.ghosts.forEach(a=>a.ghost.remove());drag.hidden.forEach(el=>el.style.visibility='');drag=null;}
  function visibility(){if(document.hidden)cancelDrag();}
  window.addEventListener('blur',cancelDrag);document.addEventListener('visibilitychange',visibility);
  window.addEventListener('pointermove',move);window.addEventListener('pointerup',end);window.addEventListener('pointercancel',end);render();
  return {getOrder:order,getBonds:snapshot,canUndo:()=>history.length>0&&placed.size<pieces,undo(){if(!history.length||placed.size===pieces)return;restore(history.pop());changed('undo',false);},hint(){const id=trayOrder.find(i=>!placed.has(i));if(id===undefined)return;history.push(snapshot());const target=home(id);for(const [j,pos] of [...loose])if(j===id||(Math.abs(pos[0]-target[0])<w*.9&&Math.abs(pos[1]-target[1])<h*.9)){const g=group(j);unlink(g);g.forEach(k=>loose.delete(k));}placed.add(id);changed('hint',true);},destroy(){dead=true;cancelDrag();window.removeEventListener('blur',cancelDrag);document.removeEventListener('visibilitychange',visibility);window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',end);window.removeEventListener('pointercancel',end);panel.remove();board.replaceChildren();board.classList.remove('classic-board');if(oldStyle===null)board.removeAttribute('style');else board.setAttribute('style',oldStyle);}};
}};
