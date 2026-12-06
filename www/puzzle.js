/* BLOOM 10.2 — original BLOOM movement, multi-photo cards */
"use strict";
(()=>{
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
function buildDeal(photoCount,capacity){
 const total=photoCount*4,initial=Math.min(capacity,total);
 const groups=shuffle(Array.from({length:photoCount},(_,p)=>shuffle([p*4,p*4+1,p*4+2,p*4+3])));
 const visible=[];
 const minimum=Math.max(1,initial-3*photoCount);
 const full=Math.min(photoCount,Math.floor(initial/4),Math.max(minimum,Math.random()<.5?1:2));
 for(let i=0;i<full;i++)visible.push(...groups[i].splice(0,4));
 while(visible.length<initial){
  const eligible=groups.filter(g=>g.length>1);
  if(!eligible.length)throw new Error('Invalid deal capacity');
  const g=eligible[Math.floor(Math.random()*eligible.length)];visible.push(g.shift());
 }
 const queue=[];
 while(groups.some(g=>g.length)){
  const available=groups.filter(g=>g.length);
  const partial=available.filter(g=>g.length<4);
  const candidates=partial.length?partial:available;
  const target=candidates[Math.floor(Math.random()*candidates.length)];
  const batch=target.splice(0);
  while(batch.length<4){const rest=groups.filter(g=>g.length);if(!rest.length)break;batch.push(rest[Math.floor(Math.random()*rest.length)].shift());}
  queue.push(...shuffle(batch));
 }
 shuffle(visible);while(visible.length<capacity)visible.push(null);
 return {order:visible,queue};
}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function start({board,photos,size,state,onChange,onSound,onComplete,en}){
const columns=size,rows=size,pieces=size*size,tiles=[],bonds=new Set(state?.bonds||[]);
let order=state?.order?.slice()||[],queue=state?.queue?.slice()||[],done=state?.done||0;
let decks;
let destroyed=false,completed=false,introducing=true,hintBusy=false,drag=null,tileWidth=0,tileHeight=0,timer,celebration;
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
const sound=n=>onSound?.(n), snapshot=()=>({order:[...order],queue:decks.flat(),decks:decks.map(d=>[...d]),bonds:[...bonds],done});
const notifyChange=k=>onChange?.(snapshot(),k);
const bondKey=(a,b)=>`${Math.min(a,b)}:${Math.max(a,b)}`;
const match=(a,b,dx,dy)=>a!=null&&b!=null&&Math.floor(a/4)===Math.floor(b/4)&&b%2-a%2===dx&&Math.floor(b%4/2)-Math.floor(a%4/2)===dy;
if(!state){({order,queue}=buildDeal(photos.length,pieces));}
decks=Array.isArray(state?.decks)&&state.decks.length===4?state.decks.map(d=>[...d]):Array.from({length:4},(_,i)=>queue.filter((_,j)=>j%4===i));
board.replaceChildren();board.classList.remove('completed');
function groupsFor(layout,potential=false){const seen=new Set(),groups=[];for(let p=0;p<pieces;p++){if(layout[p]==null||seen.has(p))continue;const g=[p];seen.add(p);for(let k=0;k<g.length;k++){const s=g[k];for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=s%columns+dx,y=Math.floor(s/columns)+dy,q=y*columns+x;if(x<0||x>=columns||y<0||y>=rows||seen.has(q))continue;if(match(layout[s],layout[q],dx,dy)&&(potential||bonds.has(bondKey(layout[s],layout[q])))){seen.add(q);g.push(q);}}}groups.push(g);}return groups;}
function pruneBonds(){for(const key of bonds){const [a,b]=key.split(':').map(Number),p=order.indexOf(a),q=order.indexOf(b);if(p<0||q<0||!match(a,b,q%columns-p%columns,Math.floor(q/columns)-Math.floor(p/columns)))bonds.delete(key);}}
function joinMoved(ids){const moved=new Set(ids);let n=0;for(let p=0;p<pieces;p++){const a=order[p];for(const [dx,dy] of [[1,0],[0,1]]){const x=p%columns+dx,y=Math.floor(p/columns)+dy;if(x>=columns||y>=rows)continue;const b=order[y*columns+x];if(!match(a,b,dx,dy)||(!moved.has(a)&&!moved.has(b)))continue;const key=bondKey(a,b);if(!bonds.has(key)){bonds.add(key);n++;}}}return n;}
function positionFor(p){return {x:p%columns*tileWidth,y:Math.floor(p/columns)*tileHeight};}
function create(id){if(tiles[id])return tiles[id];const t=document.createElement('button');t.type='button';t.className='puzzle-tile';t.dataset.tile=id;t.setAttribute('aria-label',en?'Photo piece':'Fotoğraf parçası');t.style.backgroundImage=`url(${JSON.stringify(photos[Math.floor(id/4)])})`;t.style.backgroundSize='200% 200%';t.style.backgroundPosition=`${id%2*100}% ${Math.floor(id%4/2)*100}%`;for(const [e,f] of [['pointerdown',pointerDown],['pointermove',pointerMove],['pointerup',pointerUp],['pointercancel',pointerCancel],['lostpointercapture',pointerCancel]])t.addEventListener(e,f);t.oncontextmenu=e=>e.preventDefault();tiles[id]=t;board.append(t);return t;}
function render(animate=true,duration=150){if(destroyed)return;order.forEach((id,p)=>{if(id==null)return;const t=create(id),pos=positionFor(p);t.style.width=tileWidth+'px';t.style.height=tileHeight+'px';t.style.transition=animate&&!reducedMotion?`transform ${duration}ms cubic-bezier(.25,.65,.35,1)`:'none';t.style.transform=`translate3d(${pos.x}px,${pos.y}px,0)`;t.style.zIndex='1';});for(const g of groupsFor(order)){const s=new Set(g);for(const p of g){const top=!s.has(p-columns),bottom=!s.has(p+columns),left=p%columns===0||!s.has(p-1),right=p%columns===columns-1||!s.has(p+1);const t=tiles[order[p]],edges=[];if(top)edges.push('inset 0 1.5px #fff9e9');if(bottom)edges.push('inset 0 -1.5px #fff9e9');if(left)edges.push('inset 1.5px 0 #fff9e9');if(right)edges.push('inset -1.5px 0 #fff9e9');t.style.boxShadow=edges.join(',')||'none';t.style.borderRadius=[top&&left,top&&right,bottom&&right,bottom&&left].map(v=>v?'5px':'0').join(' ');t.style.clipPath=`inset(${top?1:0}px ${right?1:0}px ${bottom?1:0}px ${left?1:0}px round ${t.style.borderRadius})`;}}}
function resize(){if(destroyed)return;if(drag)cancelDrag();const w=Math.min(600,board.parentElement.clientWidth-12,Math.max(120,(window.visualViewport?.height||innerHeight)-board.getBoundingClientRect().top-12)*.75);tileWidth=w/columns;tileHeight=w/.75/rows;board.style.setProperty('--cell-w',100/columns+'%');board.style.setProperty('--cell-h',100/rows+'%');board.style.width=w+'px';board.style.height=w/.75+'px';render(false);}
async function dealAnimation(ids,initial=false){
 if(!ids.length)return;
 const flights=ids.map((id,i)=>{const t=tiles[id],slot=order.indexOf(id);if(!t||slot<0)return Promise.resolve();
 t.style.visibility='hidden';
 const target=t.getBoundingClientRect(), deck=document.getElementById('deck-'+(slot%columns%4)), d=deck?.getBoundingClientRect();
 const card=document.createElement('div');card.className='bloom-flight-card';
 const x=(d?d.left+d.width/2:target.left+target.width/2)-target.width/2,y=(d?d.top+d.height/2:target.top-70)-target.height/2;
 Object.assign(card.style,{left:x+'px',top:y+'px',width:target.width+'px',height:target.height+'px',visibility:'hidden'});
 const back=document.createElement('div');back.className='bloom-flight-back';back.textContent='✿';
 const face=document.createElement('div');face.className='bloom-flight-face';face.style.backgroundImage=t.style.backgroundImage;face.style.backgroundSize=t.style.backgroundSize;face.style.backgroundPosition=t.style.backgroundPosition;card.append(back,face);document.body.append(card);
 return (async()=>{try{await wait(i*(initial?105:120));if(destroyed)return;card.style.visibility='visible';sound('card-deal');
 const motion=card.animate([{transform:'translate3d(0,0,0)'},{transform:`translate3d(${target.left-x}px,${target.top-y}px,0)`}],{duration:850,easing:'cubic-bezier(.25,.12,.35,1)',fill:'forwards'});await motion.finished.catch(()=>{});
 if(destroyed)return;sound('card-flip');await back.animate([{transform:'scaleX(1)'},{transform:'scaleX(0)'}],{duration:170,fill:'forwards'}).finished.catch(()=>{});back.style.visibility='hidden';face.style.visibility='visible';await face.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:180,fill:'forwards'}).finished.catch(()=>{});
 if(!destroyed)sound('card-land');
 }finally{card.remove();t.style.visibility='';}})();});await Promise.all(flights);
}
    function proposal(group, dx, dy, anchor = null) {
      if(!dx&&!dy) return null;
      const map=new Map(), targets=new Set();
      for(const p of group){
        const x=p%columns+dx,y=Math.floor(p/columns)+dy;
        if(x<0||x>=columns||y<0||y>=rows) {
          if(anchor === null || p === anchor) return null;
          continue;
        }
        const q=y*columns+x; map.set(p,q);targets.add(q);
      }
      const next=[...order];
      for(const [p,q] of map) next[q]=order[p];
      for(const p of map.keys()) if(!targets.has(p)) {
        let q=p; while(map.has(q)) q=map.get(q);
        next[p]=order[q];
      }
      return next;
    }
    function pointerDown(event) {
      if(destroyed||completed||introducing||hintBusy||drag||!event.isPrimary||event.button!==0)return;
      event.preventDefault();
      const tile=event.currentTarget, slot=order.indexOf(Number(tile.dataset.tile));
      const group=groupsFor(order).find(g=>g.includes(slot));
      drag={tile,slot,group,pointerId:event.pointerId,startX:event.clientX,startY:event.clientY};
      const selected = new Set(group);
      const frame = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      frame.setAttribute("width", String(tileWidth * columns));
      frame.setAttribute("height", String(tileHeight * rows));
      frame.style.cssText = "position:absolute;left:0;top:0;overflow:visible;pointer-events:none;z-index:31;filter:drop-shadow(0 2px 2px rgba(20,40,60,.65))";
      let path = "";
      for (const p of group) {
        const {x,y} = positionFor(p), w = tileWidth, h = tileHeight;
        if (p < columns || !selected.has(p-columns)) path += `M${x},${y}h${w}`;
        if (p % columns === columns-1 || !selected.has(p+1)) path += `M${x+w},${y}v${h}`;
        if (p >= pieces-columns || !selected.has(p+columns)) path += `M${x},${y+h}h${w}`;
        if (p % columns === 0 || !selected.has(p-1)) path += `M${x},${y}v${h}`;
      }
      for (const [color,width] of [["#65491c",5],["#ffda70",3]]) {
        const edge = document.createElementNS("http://www.w3.org/2000/svg", "path");
        edge.setAttribute("d",path); edge.setAttribute("fill","none");
        edge.setAttribute("stroke",color); edge.setAttribute("stroke-width",String(width));
        edge.setAttribute("stroke-linecap","round"); frame.appendChild(edge);
      }
      drag.frame = frame;
      board.appendChild(frame);
      order.forEach((id,p)=>{const t=tiles[id]; if(!t)return; if(selected.has(p)){t.style.zIndex='30';t.style.transition='none';}else{t.style.opacity='0.72';}});
      try{tile.setPointerCapture(event.pointerId);}catch{}
      sound('pickup');
    }
    function pointerMove(event){
      if(!drag||event.pointerId!==drag.pointerId)return;
      event.preventDefault();
      const dx=event.clientX-drag.startX,dy=event.clientY-drag.startY;
      drag.frame.style.transform=`translate3d(${dx}px,${dy}px,0)`;
      for(const p of drag.group){const pos=positionFor(p);tiles[order[p]].style.transform=`translate3d(${pos.x+dx}px,${pos.y+dy}px,0)`;}
    }
    function pointerUp(event){
      if(!drag||event.pointerId!==drag.pointerId)return;
      const d=drag;event.preventDefault();
      const next=proposal(d.group,Math.round((event.clientX-d.startX)/tileWidth),Math.round((event.clientY-d.startY)/tileHeight),d.slot);
      releaseDrag();
      if(!next){render(true);return;}

      const moved=d.group.filter(p=>next.indexOf(order[p])!==p && (p%columns+Math.round((event.clientX-d.startX)/tileWidth))>=0 && (p%columns+Math.round((event.clientX-d.startX)/tileWidth))<columns && (Math.floor(p/columns)+Math.round((event.clientY-d.startY)/tileHeight))>=0 && (Math.floor(p/columns)+Math.round((event.clientY-d.startY)/tileHeight))<rows).map(p=>order[p]);order=next;pruneBonds();const joined=joinMoved(moved);render(true);notifyChange('move');
      const correctPlacement = false;
      sound(joined || correctPlacement ? 'correct' : 'swap');
      joinMoved(order.filter(id=>id!=null));
      if(hinted.length && bonds.has(bondKey(...hinted)))clearHint();
      if(groupsFor(order).some(g=>g.length===4)){checkComplete();return;}
      hintBusy=true;timer=setTimeout(async()=>{if(destroyed)return;await animateGravity();if(destroyed)return;await refillAnimated();if(destroyed)return;notifyChange('gravity');hintBusy=false;checkComplete();},160);
    }
    function releaseDrag(){if(!drag)return;const d=drag;drag=null;d.frame?.remove();tiles.forEach(t=>{t.style.opacity="";});try{if(d.tile.hasPointerCapture(d.pointerId))d.tile.releasePointerCapture(d.pointerId);}catch{}}
    function cancelDrag(){if(!drag)return;releaseDrag();render(true);}
    function pointerCancel(event){if(drag&&event.pointerId===drag.pointerId)cancelDrag();}


function settleGravity(){
 // Preserve whole blocks whenever possible; release unsupported pieces only
 // when no whole block can move. Recompute groups after every movement.
 while(true){
  let moved=false;
  const groups=groupsFor(order).sort((a,b)=>Math.max(...b)-Math.max(...a));
  for(const group of groups){
   const own=new Set(group);
   if(!group.every(p=>p+columns<pieces&&(order[p+columns]==null||own.has(p+columns))))continue;
   const ids=group.map(p=>order[p]);
   group.forEach(p=>order[p]=null);
   group.forEach((p,i)=>order[p+columns]=ids[i]);
   pruneBonds();moved=true;break;
  }
  if(moved)continue;
  for(let p=pieces-columns-1;p>=0;p--){
   if(order[p]==null||order[p+columns]!=null)continue;
   order[p+columns]=order[p];order[p]=null;
   pruneBonds();moved=true;break;
  }
  if(!moved)break;
 }
 pruneBonds();
}
// Animate existing face-up cards independently of CSS transition settings.
async function animateGravity(){
 const before=new Map();
 order.forEach((id,p)=>{if(id!=null&&tiles[id])before.set(id,p);});
 settleGravity();
 render(false);
 const motions=[];
 order.forEach((id,p)=>{
  if(id==null||!before.has(id)||before.get(id)===p)return;
  const t=tiles[id],from=positionFor(before.get(id)),to=positionFor(p);
  const distance=Math.abs(to.y-from.y)/tileHeight;
  const duration=Math.min(720,480+distance*65);
  const animation=t.animate([
   {transform:`translate3d(${from.x}px,${from.y}px,0)`},
   {transform:`translate3d(${to.x}px,${to.y}px,0)`}
  ],{duration,easing:'cubic-bezier(.32,.08,.55,1)',fill:'none'});
  motions.push(animation.finished.catch(()=>{}));
 });
 if(motions.length)sound('card-fall');
 await Promise.all(motions);
 if(motions.length&&!destroyed)sound('card-land');
}
function refill(){const fresh=[];for(let row=rows-1;row>=0;row--)for(let col=0;col<columns;col++){const p=row*columns+col;if(order[p]!=null)continue;const d=decks[col%4].length?decks[col%4]:decks.find(d=>d.length);if(d){order[p]=d.shift();fresh.push(order[p]);}}return fresh;}
async function refillAnimated(){const fresh=refill();for(const id of fresh){const t=create(id),pos=positionFor(order.indexOf(id));t.style.width=tileWidth+'px';t.style.height=tileHeight+'px';t.style.transition='none';t.style.transform=`translate3d(${pos.x}px,${pos.y}px,0)`;}if(fresh.length){notifyChange('refill');await dealAnimation(fresh);await wait(650);}if(!destroyed)render(false);}
function recoverDeal(){
 const available=new Set([...order.filter(id=>id!=null),...decks.flat()]);
 const candidates=Array.from({length:photos.length},(_,f)=>[0,1,2,3].map(i=>f*4+i)).filter(ids=>ids.every(id=>available.has(id))).sort((a,b)=>b.filter(id=>order.includes(id)).length-a.filter(id=>order.includes(id)).length);
 if(!candidates.length||candidates.some(ids=>ids.every(id=>order.includes(id))))return false;
 const ids=candidates[0];clearHint();for(const id of ids){if(order.includes(id))continue;const d=decks.find(d=>d.includes(id)),j=d.indexOf(id);let p=order.indexOf(null);if(p<0)p=order.findIndex(v=>!ids.includes(v));const old=order[p];d.splice(j,1);if(old!=null){d.splice(j,0,old);tiles[old]?.remove();delete tiles[old];}order[p]=id;}pruneBonds();render(false);notifyChange('recovery');return true;
}
function checkComplete(){if(destroyed||hintBusy||completed||introducing)return;pruneBonds();if(joinMoved(order.filter(id=>id!=null))){render(false);notifyChange('auto-join');}if(hinted.length && (bonds.has(bondKey(...hinted))||hinted.some(id=>!order.includes(id))))clearHint();const g=groupsFor(order).find(g=>g.length===4);if(!g){if(done===photos.length){completed=true;onComplete?.(snapshot());}else if(recoverDeal()){timer=setTimeout(checkComplete,0);}return;}hintBusy=true;const ids=g.map(p=>order[p]),x=Math.min(...g.map(p=>p%columns)),y=Math.min(...g.map(p=>Math.floor(p/columns)));const overlay=document.createElement('div');celebration=overlay;overlay.className='bloom-completion78';const rect=board.getBoundingClientRect(),w=2*tileWidth,h=2*tileHeight,left=rect.left+x*tileWidth,top=rect.top+y*tileHeight;const scale=Math.min(1.24,(innerWidth-20)/w,(innerHeight-80)/h);const cx=Math.max(w*scale/2+10,Math.min(innerWidth-w*scale/2-10,left+w/2));const cy=Math.max(h*scale/2+35,Math.min(innerHeight-h*scale/2-20,top+h/2-14));overlay.style.cssText=`left:${left}px;top:${top}px;width:${w}px;height:${h}px;background-image:url(${JSON.stringify(photos[Math.floor(ids[0]/4)])});--lift-x:${cx-left-w/2}px;--lift-y:${cy-top-h/2}px;--lift-scale:${scale}`;const label=document.createElement('span');label.textContent=(en?['Bravo!','Amazing!','Great!']:['Bravo!','Harika!','Muhteşem!'])[Math.floor(Math.random()*3)];overlay.append(label);document.body.append(overlay);ids.forEach(id=>tiles[id].style.opacity='0');sound('photo-complete');timer=setTimeout(()=>{if(destroyed)return;overlay.remove();celebration=null;for(const p of g){const id=order[p];tiles[id].remove();delete tiles[id];order[p]=null;}done++;pruneBonds();const falling=animateGravity();timer=setTimeout(async()=>{if(destroyed)return;await falling;if(destroyed)return;const fresh=refill();for(const id of fresh){const t=create(id),pos=positionFor(order.indexOf(id));t.style.width=tileWidth+'px';t.style.height=tileHeight+'px';t.style.transition='none';t.style.transform=`translate3d(${pos.x}px,${pos.y}px,0)`;}notifyChange('photo');dealAnimation(fresh).then(async()=>{await wait(650);if(destroyed)return;render(false);hintBusy=false;checkComplete();});},120);},1300);}
let hinted=[];
function clearHint(){for(const id of hinted){tiles[id]?.querySelector('.bloom-hint-marker')?.remove();}hinted=[];}
function hint(){if(destroyed||completed||introducing||hintBusy||drag||hinted.length)return false;
const groups=groupsFor(order);
for(const g of groups)for(const p of g)for(let q=0;q<pieces;q++){const a=order[p],b=order[q];if(b==null||g.includes(q))continue;
const dx=b%2-a%2,dy=Math.floor(b%4/2)-Math.floor(a%4/2);if(!match(a,b,dx,dy)||Math.abs(dx)+Math.abs(dy)!==1)continue;
const x=q%columns-dx,y=Math.floor(q/columns)-dy;if(x<0||x>=columns||y<0||y>=rows)continue;
const next=proposal(g,x-p%columns,y-Math.floor(p/columns),p);if(!next)continue;
const u=next.indexOf(a),v=next.indexOf(b);if(!match(a,b,v%columns-u%columns,Math.floor(v/columns)-Math.floor(u/columns)))continue;
hinted=[a,b];for(const id of hinted){const marker=document.createElement('span');marker.className='bloom-hint-marker';marker.setAttribute('aria-hidden','true');tiles[id].append(marker);}return true;}return false;}
function merge(){if(destroyed||completed||introducing||hintBusy||drag)return false;
 const available=new Set([...order.filter(id=>id!=null),...decks.flat()]);
 const candidates=Array.from({length:photos.length},(_,f)=>[0,1,2,3].map(i=>f*4+i)).filter(ids=>ids.every(id=>available.has(id))).sort((a,b)=>b.filter(id=>order.includes(id)).length-a.filter(id=>order.includes(id)).length);
 if(!candidates.length)return false;
 const ids=candidates[0],target=[0,1,columns,columns+1];clearHint();
 const next=[...order];
 for(let i=0;i<4;i++){const id=ids[i],q=target[i],p=next.indexOf(id);if(p>=0){[next[p],next[q]]=[next[q],next[p]];}else{const d=decks.find(d=>d.includes(id));const j=d.indexOf(id),old=next[q];d.splice(j,1);if(old!=null){d.splice(j,0,old);tiles[old]?.remove();delete tiles[old];}next[q]=id;}}
 order=next;pruneBonds();joinMoved(ids);render(true);notifyChange('merge');checkComplete();return true;}
function destroy(){if(destroyed)return;cancelDrag();destroyed=true;clearTimeout(timer);celebration?.remove();removeEventListener('resize',resize);window.visualViewport?.removeEventListener('resize',resize);board.replaceChildren();}
pruneBonds();if(!state || !groupsFor(order,true).some(g=>g.length===4)){settleGravity();refill();}resize();addEventListener('resize',resize);window.visualViewport?.addEventListener('resize',resize);if(!state){await dealAnimation(order.filter(id=>id!=null),true);}introducing=false;timer=setTimeout(checkComplete,0);return {snapshot,hint,merge,destroy,checkComplete};
}
window.BloomPuzzle={start};})();
