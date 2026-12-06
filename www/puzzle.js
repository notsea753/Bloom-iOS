/* BLOOM 7.4 — original BLOOM movement, multi-photo cards */
"use strict";
(()=>{
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function start({board,photos,size,state,onChange,onSound,onComplete,en}){
const columns=size,rows=size,pieces=size*size,tiles=[],bonds=new Set(state?.bonds||[]);
let order=state?.order?.slice()||[],queue=state?.queue?.slice()||[],done=state?.done||0;
let destroyed=false,completed=false,introducing=true,hintBusy=false,drag=null,tileWidth=0,tileHeight=0,timer;
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
const sound=n=>onSound?.(n), snapshot=()=>({order:[...order],queue:[...queue],bonds:[...bonds],done});
const notifyChange=k=>onChange?.(snapshot(),k);
const bondKey=(a,b)=>`${Math.min(a,b)}:${Math.max(a,b)}`;
const match=(a,b,dx,dy)=>a!=null&&b!=null&&Math.floor(a/4)===Math.floor(b/4)&&b%2-a%2===dx&&Math.floor(b%4/2)-Math.floor(a%4/2)===dy;
if(!state){const ids=Array.from({length:photos.length*4},(_,i)=>i);const initial=Math.min(pieces,ids.length);order=shuffle(ids.slice(0,initial));while(order.length<pieces)order.push(null);queue=ids.slice(initial);}
board.replaceChildren();board.classList.remove('completed');
function groupsFor(layout,potential=false){const seen=new Set(),groups=[];for(let p=0;p<pieces;p++){if(layout[p]==null||seen.has(p))continue;const g=[p];seen.add(p);for(let k=0;k<g.length;k++){const s=g[k];for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=s%columns+dx,y=Math.floor(s/columns)+dy,q=y*columns+x;if(x<0||x>=columns||y<0||y>=rows||seen.has(q))continue;if(match(layout[s],layout[q],dx,dy)&&(potential||bonds.has(bondKey(layout[s],layout[q])))){seen.add(q);g.push(q);}}}groups.push(g);}return groups;}
function pruneBonds(){for(const key of bonds){const [a,b]=key.split(':').map(Number),p=order.indexOf(a),q=order.indexOf(b);if(p<0||q<0||!match(a,b,q%columns-p%columns,Math.floor(q/columns)-Math.floor(p/columns)))bonds.delete(key);}}
function joinMoved(ids){const moved=new Set(ids);let n=0;for(let p=0;p<pieces;p++){const a=order[p];for(const [dx,dy] of [[1,0],[0,1]]){const x=p%columns+dx,y=Math.floor(p/columns)+dy;if(x>=columns||y>=rows)continue;const b=order[y*columns+x];if(!match(a,b,dx,dy)||(!moved.has(a)&&!moved.has(b)))continue;const key=bondKey(a,b);if(!bonds.has(key)){bonds.add(key);n++;}}}return n;}
function positionFor(p){return {x:p%columns*tileWidth,y:Math.floor(p/columns)*tileHeight};}
function create(id){if(tiles[id])return tiles[id];const t=document.createElement('button');t.type='button';t.className='puzzle-tile';t.dataset.tile=id;t.setAttribute('aria-label',en?'Photo piece':'Fotoğraf parçası');t.style.backgroundImage=`url(${JSON.stringify(photos[Math.floor(id/4)])})`;t.style.backgroundSize='200% 200%';t.style.backgroundPosition=`${id%2*100}% ${Math.floor(id%4/2)*100}%`;for(const [e,f] of [['pointerdown',pointerDown],['pointermove',pointerMove],['pointerup',pointerUp],['pointercancel',pointerCancel],['lostpointercapture',pointerCancel]])t.addEventListener(e,f);t.oncontextmenu=e=>e.preventDefault();tiles[id]=t;board.append(t);return t;}
function render(animate=true,duration=150){if(destroyed)return;order.forEach((id,p)=>{if(id==null)return;const t=create(id),pos=positionFor(p);t.style.width=tileWidth+'px';t.style.height=tileHeight+'px';t.style.transition=animate&&!reducedMotion?`transform ${duration}ms cubic-bezier(.25,.65,.35,1)`:'none';t.style.transform=`translate3d(${pos.x}px,${pos.y}px,0)`;t.style.zIndex='1';});for(const g of groupsFor(order)){const s=new Set(g);for(const p of g){const edges=[];if(!s.has(p-columns))edges.push('inset 0 1px #ffffffaa');if(!s.has(p+columns))edges.push('inset 0 -1px #ffffffaa');if(p%columns===0||!s.has(p-1))edges.push('inset 1px 0 #ffffffaa');if(p%columns===columns-1||!s.has(p+1))edges.push('inset -1px 0 #ffffffaa');tiles[order[p]].style.boxShadow=edges.join(',')||'none';}}}
function resize(){if(destroyed)return;if(drag)cancelDrag();const w=Math.min(600,board.parentElement.clientWidth-12,Math.max(120,(window.visualViewport?.height||innerHeight)-board.getBoundingClientRect().top-12)*.75);tileWidth=w/columns;tileHeight=w/.75/rows;board.style.setProperty('--cell-w',100/columns+'%');board.style.setProperty('--cell-h',100/rows+'%');board.style.width=w+'px';board.style.height=w/.75+'px';render(false);}
function dealAnimation(ids,initial=false){
const rect=board.getBoundingClientRect();
ids.forEach((id,i)=>{const t=tiles[id],slot=order.indexOf(id);if(!t||slot<0)return;const pos=positionFor(slot);const deck=document.getElementById('deck-'+(slot%columns%4));const d=deck?.getBoundingClientRect();
t.style.setProperty('--deal-x',((d?d.left+d.width/2:rect.left+rect.width/2)-rect.left-pos.x-tileWidth/2)+'px');
t.style.setProperty('--deal-y',((d?d.top+d.height/2:rect.top-60)-rect.top-pos.y-tileHeight/2)+'px');
t.style.setProperty('--deal-delay',Math.min(i*85,425)+'ms');t.classList.remove('bloom-deal');void t.offsetWidth;t.classList.add('bloom-deal');t.addEventListener('animationend',function end(e){if(e.animationName==='bloom-flight'){t.removeEventListener('animationend',end);setTimeout(()=>t.classList.remove('bloom-deal'),320);}});
});sound('shuffle');}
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

      const moved=d.group.filter(p=>next.indexOf(order[p])!==p && (p%columns+Math.round((event.clientX-d.startX)/tileWidth))>=0 && (p%columns+Math.round((event.clientX-d.startX)/tileWidth))<columns && (Math.floor(p/columns)+Math.round((event.clientY-d.startY)/tileHeight))>=0 && (Math.floor(p/columns)+Math.round((event.clientY-d.startY)/tileHeight))<rows).map(p=>order[p]);order=next;pruneBonds();const joined=joinMoved(moved);settleGravity();render(true);notifyChange('move');
      const correctPlacement = false;
      sound(joined || correctPlacement ? 'correct' : 'swap');
      checkComplete();
    }
    function releaseDrag(){if(!drag)return;const d=drag;drag=null;d.frame?.remove();tiles.forEach(t=>{t.style.opacity="";});try{if(d.tile.hasPointerCapture(d.pointerId))d.tile.releasePointerCapture(d.pointerId);}catch{}}
    function cancelDrag(){if(!drag)return;releaseDrag();render(true);}
    function pointerCancel(event){if(drag&&event.pointerId===drag.pointerId)cancelDrag();}


function settleGravity(){
 let changed=true;
 while(changed){changed=false;
 const groups=groupsFor(order).sort((a,b)=>Math.max(...b)-Math.max(...a));
 for(const group of groups){const own=new Set(group);
 if(!group.every(p=>p+columns<pieces&&(order[p+columns]==null||own.has(p+columns))))continue;
 const ids=group.map(p=>order[p]);group.forEach(p=>order[p]=null);group.forEach((p,i)=>order[p+columns]=ids[i]);changed=true;
 }
 }
 pruneBonds();
}
function refill(){const fresh=[];for(let row=rows-1;row>=0;row--)for(let col=0;col<columns;col++){const p=row*columns+col;if(order[p]==null&&queue.length){order[p]=queue.shift();fresh.push(order[p]);}}return fresh;}
function checkComplete(){if(destroyed||hintBusy||completed)return;const g=groupsFor(order).find(g=>g.length===4);if(!g){if(done===photos.length){completed=true;onComplete?.(snapshot());}return;}hintBusy=true;const ids=g.map(p=>order[p]),x=Math.min(...g.map(p=>p%columns)),y=Math.min(...g.map(p=>Math.floor(p/columns)));const overlay=document.createElement('div');overlay.className='bloom-celebrate';overlay.style.cssText=`left:${x*tileWidth}px;top:${y*tileHeight}px;width:${2*tileWidth}px;height:${2*tileHeight}px;background-image:url(${JSON.stringify(photos[Math.floor(ids[0]/4)])})`;const label=document.createElement('span');label.textContent=(en?['Bravo!','Amazing!','Great!']:['Bravo!','Harika!','Muhteşem!'])[Math.floor(Math.random()*3)];overlay.append(label);board.append(overlay);ids.forEach(id=>tiles[id].style.opacity='0');sound('correct');timer=setTimeout(()=>{if(destroyed)return;overlay.remove();for(const p of g){const id=order[p];tiles[id].remove();delete tiles[id];order[p]=null;}done++;pruneBonds();settleGravity();render(true,560);timer=setTimeout(()=>{if(destroyed)return;const fresh=refill();for(const id of fresh){const t=create(id),pos=positionFor(order.indexOf(id));t.style.width=tileWidth+'px';t.style.height=tileHeight+'px';t.style.transition='none';t.style.transform=`translate3d(${pos.x}px,${pos.y}px,0)`;}dealAnimation(fresh);notifyChange('photo');timer=setTimeout(()=>{render(false);hintBusy=false;checkComplete();},reducedMotion?0:Math.max(340,fresh.length?940+Math.min((fresh.length-1)*85,425):340));},reducedMotion?0:220);},reducedMotion?0:800);}
function hint(){if(destroyed||completed||introducing||hintBusy||drag)return false;for(let p=0;p<pieces;p++){const a=order[p];if(a==null)continue;for(let q=0;q<pieces;q++){const b=order[q];if(!match(a,b,1,0)&&!match(a,b,0,1))continue;if(bonds.has(bondKey(a,b)))continue;hintBusy=true;for(const id of [a,b])tiles[id].classList.add('bloom-hint');timer=setTimeout(()=>{for(const id of [a,b])tiles[id]?.classList.remove('bloom-hint');hintBusy=false;},1000);return true;}}return false;}
function merge(){if(destroyed||completed||introducing||hintBusy||drag)return false;for(let f=0;f<photos.length;f++){const ids=[0,1,2,3].map(i=>f*4+i);if(!ids.every(id=>order.includes(id)))continue;const target=[0,1,columns,columns+1];const next=[...order];for(let i=0;i<4;i++){const p=next.indexOf(ids[i]),q=target[i];[next[p],next[q]]=[next[q],next[p]];}order=next;pruneBonds();joinMoved(ids);render(true);notifyChange('merge');checkComplete();return true;}return false;}
function destroy(){if(destroyed)return;cancelDrag();destroyed=true;clearTimeout(timer);removeEventListener('resize',resize);window.visualViewport?.removeEventListener('resize',resize);board.replaceChildren();}
pruneBonds();settleGravity();refill();resize();addEventListener('resize',resize);window.visualViewport?.addEventListener('resize',resize);if(!state){dealAnimation(order.filter(id=>id!=null),true);await wait(reducedMotion?0:1400);}introducing=false;return {snapshot,hint,merge,destroy,checkComplete};
}
window.BloomPuzzle={start};})();
