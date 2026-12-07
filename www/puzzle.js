
/* BLOOM 11.1 — guaranteed playable card distribution */
"use strict";
(()=>{
const shuffle=a=>{
 for(let i=a.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));
  [a[i],a[j]]=[a[j],a[i]];
 }
 return a;
};

const photoIds=f=>[f*4,f*4+1,f*4+2,f*4+3];
const wait=ms=>new Promise(r=>setTimeout(r,ms));

function buildDeal(photoCount,capacity){
 const groups=shuffle(
  Array.from({length:photoCount},(_,f)=>photoIds(f))
 );

 const initial=Math.min(capacity,photoCount*4);
 const visible=[];
 const full=Math.min(
  groups.length,
  Math.floor(initial/4),
  Math.random()<.5?1:2
 );

 for(let i=0;i<full;i++){
  visible.push(...groups.shift());
 }

 const remaining=shuffle(groups.flat());

 while(visible.length<initial&&remaining.length){
  visible.push(remaining.shift());
 }

 shuffle(visible);

 while(visible.length<capacity){
  visible.push(null);
 }

 return {
  order:visible,
  queue:remaining
 };
}

async function start({
 board,photos,size,state,onChange,
 onSound,onComplete,en
}){

const columns=size;
const rows=size;
const pieces=size*size;
const tiles=[];
const bonds=new Set(state?.bonds||[]);

let order=state?.order?.slice()||[];
let queue=state?.queue?.slice()||[];
let done=state?.done||0;
let decks;

let destroyed=false;
let completed=false;
let introducing=true;
let hintBusy=false;
let drag=null;
let tileWidth=0;
let tileHeight=0;
let timer;
let celebration;
let hinted=[];

const flights=new Set();

const reducedMotion=matchMedia(
 '(prefers-reduced-motion: reduce)'
).matches;

const sound=n=>onSound?.(n);

const snapshot=()=>({
 order:[...order],
 queue:decks.flat(),
 decks:decks.map(d=>[...d]),
 bonds:[...bonds],
 done
});

const notifyChange=k=>{
 if(!destroyed)onChange?.(snapshot(),k);
};

const bondKey=(a,b)=>
 `${Math.min(a,b)}:${Math.max(a,b)}`;

const match=(a,b,dx,dy)=>
 a!=null&&b!=null&&
 Math.floor(a/4)===Math.floor(b/4)&&
 b%2-a%2===dx&&
 Math.floor(b%4/2)-Math.floor(a%4/2)===dy;

if(!state){
 ({order,queue}=buildDeal(photos.length,pieces));
}

decks=Array.isArray(state?.decks)&&
 state.decks.length===4
 ?state.decks.map(d=>[...d])
 :Array.from(
   {length:4},
   (_,i)=>queue.filter((_,j)=>j%4===i)
 );

board.replaceChildren();
board.classList.remove('completed');

/* CONNECTED GROUPS */

function groupsFor(layout,potential=false){
 const seen=new Set();
 const groups=[];

 for(let p=0;p<pieces;p++){
  if(layout[p]==null||seen.has(p))continue;

  const g=[p];
  seen.add(p);

  for(let k=0;k<g.length;k++){
   const s=g[k];

   for(const [dx,dy] of [
    [1,0],[-1,0],[0,1],[0,-1]
   ]){
    const x=s%columns+dx;
    const y=Math.floor(s/columns)+dy;
    const q=y*columns+x;

    if(x<0||x>=columns||
       y<0||y>=rows||seen.has(q))continue;

    if(match(layout[s],layout[q],dx,dy)&&
       (potential||bonds.has(
        bondKey(layout[s],layout[q])
       ))){
     seen.add(q);
     g.push(q);
    }
   }
  }

  groups.push(g);
 }

 return groups;
}

function pruneBonds(){
 for(const key of bonds){
  const [a,b]=key.split(':').map(Number);
  const p=order.indexOf(a);
  const q=order.indexOf(b);

  if(p<0||q<0||!match(
   a,b,
   q%columns-p%columns,
   Math.floor(q/columns)-Math.floor(p/columns)
  )){
   bonds.delete(key);
  }
 }
}

function joinMoved(ids){
 const moved=new Set(ids);
 let n=0;

 for(let p=0;p<pieces;p++){
  const a=order[p];

  for(const [dx,dy] of [[1,0],[0,1]]){
   const x=p%columns+dx;
   const y=Math.floor(p/columns)+dy;

   if(x>=columns||y>=rows)continue;

   const b=order[y*columns+x];

   if(!match(a,b,dx,dy)||
      (!moved.has(a)&&!moved.has(b)))continue;

   const key=bondKey(a,b);

   if(!bonds.has(key)){
    bonds.add(key);
    n++;
   }
  }
 }

 return n;
}

/* TILE RENDERING */

function positionFor(p){
 return {
  x:p%columns*tileWidth,
  y:Math.floor(p/columns)*tileHeight
 };
}

function create(id){
 if(tiles[id])return tiles[id];

 const t=document.createElement('button');
 t.type='button';
 t.className='puzzle-tile';
 t.dataset.tile=id;

 t.setAttribute(
  'aria-label',
  en?'Photo piece':'Fotoğraf parçası'
 );

 t.style.backgroundImage=
  `url(${JSON.stringify(photos[Math.floor(id/4)])})`;

 t.style.backgroundSize='200% 200%';

 t.style.backgroundPosition=
  `${id%2*100}% ${Math.floor(id%4/2)*100}%`;

 for(const [e,f] of [
  ['pointerdown',pointerDown],
  ['pointermove',pointerMove],
  ['pointerup',pointerUp],
  ['pointercancel',pointerCancel],
  ['lostpointercapture',pointerCancel]
 ]){
  t.addEventListener(e,f);
 }

 t.oncontextmenu=e=>e.preventDefault();

 tiles[id]=t;
 board.append(t);

 return t;
}

function render(animate=true,duration=150){
 if(destroyed)return;

 order.forEach((id,p)=>{
  if(id==null)return;

  const t=create(id);
  const pos=positionFor(p);

  t.style.width=tileWidth+'px';
  t.style.height=tileHeight+'px';

  t.style.transition=
   animate&&!reducedMotion
   ?`transform ${duration}ms cubic-bezier(.25,.65,.35,1)`
   :'none';

  t.style.transform=
   `translate3d(${pos.x}px,${pos.y}px,0)`;

  t.style.zIndex='1';
 });

 for(const g of groupsFor(order)){
  const s=new Set(g);

  for(const p of g){
   const top=!s.has(p-columns);
   const bottom=!s.has(p+columns);

   const left=p%columns===0||
    !s.has(p-1);

   const right=p%columns===columns-1||
    !s.has(p+1);

   const t=tiles[order[p]];
   const edges=[];

   if(top)edges.push('inset 0 1.5px #fff9e9');
   if(bottom)edges.push('inset 0 -1.5px #fff9e9');
   if(left)edges.push('inset 1.5px 0 #fff9e9');
   if(right)edges.push('inset -1.5px 0 #fff9e9');

   t.style.boxShadow=edges.join(',')||'none';

   t.style.borderRadius=[
    top&&left,
    top&&right,
    bottom&&right,
    bottom&&left
   ].map(v=>v?'5px':'0').join(' ');

   t.style.clipPath=
    `inset(${top?1:0}px ${right?1:0}px ${bottom?1:0}px ${left?1:0}px round ${t.style.borderRadius})`;
  }
 }
}

function resize(){
 if(destroyed)return;
 if(drag)cancelDrag();

 const w=Math.min(
  600,
  board.parentElement.clientWidth-12,
  Math.max(
   120,
   (window.visualViewport?.height||innerHeight)-
   board.getBoundingClientRect().top-12
  )*.75
 );

 tileWidth=w/columns;
 tileHeight=w/.75/rows;

 board.style.setProperty(
  '--cell-w',100/columns+'%'
 );

 board.style.setProperty(
  '--cell-h',100/rows+'%'
 );

 board.style.width=w+'px';
 board.style.height=w/.75+'px';

 render(false);
}

/* CARD ANIMATIONS */

async function dealAnimation(ids,initial=false){
 if(!ids.length||destroyed)return;

 if(reducedMotion){
  render(false);
  return;
 }

 const tasks=ids.map((id,i)=>{
  const t=tiles[id];
  const slot=order.indexOf(id);

  if(!t||slot<0)return Promise.resolve();

  t.style.visibility='hidden';

  const target=t.getBoundingClientRect();

  const deck=document.getElementById(
   'deck-'+(slot%columns%4)
  );

  const d=deck?.getBoundingClientRect();

  const card=document.createElement('div');
  card.className='bloom-flight-card';

  const x=(d
   ?d.left+d.width/2
   :target.left+target.width/2
  )-target.width/2;

  const y=(d
   ?d.top+d.height/2
   :target.top-70
  )-target.height/2;

  Object.assign(card.style,{
   left:x+'px',
   top:y+'px',
   width:target.width+'px',
   height:target.height+'px',
   visibility:'hidden'
  });

  const back=document.createElement('div');
  back.className='bloom-flight-back';
  back.textContent='✿';

  const face=document.createElement('div');
  face.className='bloom-flight-face';

  face.style.backgroundImage=t.style.backgroundImage;
  face.style.backgroundSize=t.style.backgroundSize;
  face.style.backgroundPosition=t.style.backgroundPosition;

  card.append(back,face);
  document.body.append(card);
  flights.add(card);

  return (async()=>{
   try{
    await wait(i*(initial?105:120));

    if(destroyed)return;

    card.style.visibility='visible';
    sound('card-deal');

    await card.animate([
     {transform:'translate3d(0,0,0)'},
     {
      transform:
      `translate3d(${target.left-x}px,${target.top-y}px,0)`
     }
    ],{
     duration:850,
     easing:'cubic-bezier(.25,.12,.35,1)',
     fill:'forwards'
    }).finished.catch(()=>{});

    if(destroyed)return;

    sound('card-flip');

    await back.animate([
     {transform:'scaleX(1)'},
     {transform:'scaleX(0)'}
    ],{
     duration:170,
     fill:'forwards'
    }).finished.catch(()=>{});

    if(destroyed)return;

    back.style.visibility='hidden';
    face.style.visibility='visible';

    await face.animate([
     {transform:'scaleX(0)'},
     {transform:'scaleX(1)'}
    ],{
     duration:180,
     fill:'forwards'
    }).finished.catch(()=>{});

    if(!destroyed)sound('card-land');

   }finally{
    card.remove();
    flights.delete(card);
    t.style.visibility='';
   }
  })();
 });

 await Promise.all(tasks);
}

/* ORIGINAL BLOOM MOVEMENT */

function proposal(group,dx,dy,anchor=null){
 if(!dx&&!dy)return null;

 const map=new Map();
 const targets=new Set();

 for(const p of group){
  const x=p%columns+dx;
  const y=Math.floor(p/columns)+dy;

  if(x<0||x>=columns||y<0||y>=rows){
   if(anchor===null||p===anchor)return null;
   continue;
  }

  const q=y*columns+x;
  map.set(p,q);
  targets.add(q);
 }

 const next=[...order];

 for(const [p,q] of map){
  next[q]=order[p];
 }

 for(const p of map.keys()){
  if(targets.has(p))continue;

  let q=p;

  while(map.has(q)){
   q=map.get(q);
  }

  next[p]=order[q];
 }

 return next;
}

function pointerDown(event){
 if(destroyed||completed||introducing||
    hintBusy||drag||!event.isPrimary||
    event.button!==0)return;

 event.preventDefault();

 const tile=event.currentTarget;
 const slot=order.indexOf(Number(tile.dataset.tile));

 const group=groupsFor(order).find(
  g=>g.includes(slot)
 );

 if(!group)return;

 drag={
  tile,
  slot,
  group,
  pointerId:event.pointerId,
  startX:event.clientX,
  startY:event.clientY
 };

 const selected=new Set(group);

 const frame=document.createElementNS(
  'http://www.w3.org/2000/svg','svg'
 );

 frame.setAttribute(
  'width',String(tileWidth*columns)
 );

 frame.setAttribute(
  'height',String(tileHeight*rows)
 );

 frame.style.cssText=
  'position:absolute;left:0;top:0;'+
  'overflow:visible;pointer-events:none;'+
  'z-index:31;filter:drop-shadow(0 2px 2px rgba(20,40,60,.65))';

 let path='';

 for(const p of group){
  const {x,y}=positionFor(p);
  const w=tileWidth;
  const h=tileHeight;

  if(p<columns||!selected.has(p-columns)){
   path+=`M${x},${y}h${w}`;
  }

  if(p%columns===columns-1||!selected.has(p+1)){
   path+=`M${x+w},${y}v${h}`;
  }

  if(p>=pieces-columns||!selected.has(p+columns)){
   path+=`M${x},${y+h}h${w}`;
  }

  if(p%columns===0||!selected.has(p-1)){
   path+=`M${x},${y}v${h}`;
  }
 }

 for(const [color,width] of [
  ['#65491c',5],['#ffda70',3]
 ]){
  const edge=document.createElementNS(
   'http://www.w3.org/2000/svg','path'
  );

  edge.setAttribute('d',path);
  edge.setAttribute('fill','none');
  edge.setAttribute('stroke',color);
  edge.setAttribute('stroke-width',String(width));
  edge.setAttribute('stroke-linecap','round');

  frame.appendChild(edge);
 }

 drag.frame=frame;
 board.appendChild(frame);

 order.forEach((id,p)=>{
  const t=tiles[id];
  if(!t)return;

  if(selected.has(p)){
   t.style.zIndex='30';
   t.style.transition='none';
  }else{
   t.style.opacity='0.72';
  }
 });

 try{
  tile.setPointerCapture(event.pointerId);
 }catch{}

 sound('pickup');
}

function pointerMove(event){
 if(!drag||event.pointerId!==drag.pointerId)return;

 event.preventDefault();

 const dx=event.clientX-drag.startX;
 const dy=event.clientY-drag.startY;

 drag.frame.style.transform=
  `translate3d(${dx}px,${dy}px,0)`;

 for(const p of drag.group){
  const pos=positionFor(p);

  tiles[order[p]].style.transform=
   `translate3d(${pos.x+dx}px,${pos.y+dy}px,0)`;
 }
}

function pointerUp(event){
 if(!drag||event.pointerId!==drag.pointerId)return;

 const d=drag;
 event.preventDefault();

 const dx=Math.round(
  (event.clientX-d.startX)/tileWidth
 );

 const dy=Math.round(
  (event.clientY-d.startY)/tileHeight
 );

 const next=proposal(d.group,dx,dy,d.slot);

 releaseDrag();

 if(!next){
  render(true);
  return;
 }

 order=next;
 pruneBonds();

 const joined=joinMoved(
  order.filter(id=>id!=null)
 );

 render(true);
 notifyChange('move');

 sound(joined?'correct':'swap');

 if(hinted.length&&bonds.has(bondKey(...hinted))){
  clearHint();
 }

 if(groupsFor(order).some(g=>g.length===4)){
  checkComplete();
  return;
 }

 hintBusy=true;

 timer=setTimeout(async()=>{
  try{
   if(destroyed)return;

   await animateGravity();
   if(destroyed)return;

   await refillAnimated();
   if(destroyed)return;

   notifyChange('gravity');

  }catch(error){
   console.error('BLOOM movement:',error);

  }finally{
   hintBusy=false;
   if(!destroyed)checkComplete();
  }
 },160);
}

function releaseDrag(){
 if(!drag)return;

 const d=drag;
 drag=null;

 d.frame?.remove();

 tiles.forEach(t=>{
  t.style.opacity='';
 });

 try{
  if(d.tile.hasPointerCapture(d.pointerId)){
   d.tile.releasePointerCapture(d.pointerId);
  }
 }catch{}
}

function cancelDrag(){
 if(!drag)return;
 releaseDrag();
 render(true);
}

function pointerCancel(event){
 if(drag&&event.pointerId===drag.pointerId){
  cancelDrag();
 }
}

/* GRAVITY */

function settleGravity(){
 while(true){
  let moved=false;

  const groups=groupsFor(order).sort(
   (a,b)=>Math.max(...b)-Math.max(...a)
  );

  for(const group of groups){
   const own=new Set(group);

   if(!group.every(p=>
    p+columns<pieces&&
    (order[p+columns]==null||own.has(p+columns))
   ))continue;

   const ids=group.map(p=>order[p]);

   group.forEach(p=>order[p]=null);

   group.forEach((p,i)=>{
    order[p+columns]=ids[i];
   });

   pruneBonds();
   moved=true;
   break;
  }

  if(moved)continue;

  for(let p=pieces-columns-1;p>=0;p--){
   if(order[p]==null||
      order[p+columns]!=null)continue;

   order[p+columns]=order[p];
   order[p]=null;

   pruneBonds();
   moved=true;
   break;
  }

  if(!moved)break;
 }

 pruneBonds();
}

async function animateGravity(){
 const before=new Map();

 order.forEach((id,p)=>{
  if(id!=null&&tiles[id]){
   before.set(id,p);
  }
 });

 settleGravity();
 render(false);

 if(reducedMotion)return;

 const motions=[];

 order.forEach((id,p)=>{
  if(id==null||
     !before.has(id)||
     before.get(id)===p)return;

  const t=tiles[id];
  const from=positionFor(before.get(id));
  const to=positionFor(p);

  const distance=
   Math.abs(to.y-from.y)/tileHeight;

  const duration=Math.min(
   720,480+distance*65
  );

  const animation=t.animate([
   {
    transform:
    `translate3d(${from.x}px,${from.y}px,0)`
   },
   {
    transform:
    `translate3d(${to.x}px,${to.y}px,0)`
   }
  ],{
   duration,
   easing:'cubic-bezier(.32,.08,.55,1)',
   fill:'none'
  });

  motions.push(
   animation.finished.catch(()=>{})
  );
 });

 if(motions.length)sound('card-fall');

 await Promise.all(motions);

 if(motions.length&&!destroyed){
  sound('card-land');
 }
}

/* GUARANTEED PLAYABLE DISTRIBUTION */

function availablePhotos(){
 const available=new Set([
  ...order.filter(id=>id!=null),
  ...decks.flat()
 ]);

 return Array.from(
  {length:photos.length},
  (_,f)=>photoIds(f)
 ).filter(ids=>
  ids.every(id=>available.has(id))
 );
}

function missingPieces(ids){
 return ids.filter(id=>!order.includes(id));
}

function hasPlayablePhoto(){
 return availablePhotos().some(
  ids=>missingPieces(ids).length===0
 );
}

function takeFromDeck(id){
 for(const deck of decks){
  const index=deck.indexOf(id);

  if(index>=0){
   deck.splice(index,1);
   return id;
  }
 }

 return null;
}

function emptySlots(){
 const slots=[];

 for(let row=rows-1;row>=0;row--){
  for(let col=0;col<columns;col++){
   const p=row*columns+col;

   if(order[p]==null){
    slots.push(p);
   }
  }
 }

 return slots;
}

function refill(){
 const fresh=[];
 const slots=emptySlots();

 if(!slots.length)return fresh;

 /*
  * If no complete photo is available,
  * reserve missing pieces of one photo
  * before filling any remaining cells.
  */

 if(!hasPlayablePhoto()){
  const candidates=shuffle(
   availablePhotos()
  ).sort(
   (a,b)=>
   missingPieces(a).length-
   missingPieces(b).length
  );

  const target=candidates.find(
   ids=>missingPieces(ids).length<=slots.length
  );

  if(target){
   const required=shuffle(
    missingPieces(target)
   );

   for(const id of required){
    if(!slots.length)break;

    const piece=takeFromDeck(id);

    if(piece==null)continue;

    const p=slots.shift();

    order[p]=piece;
    fresh.push(piece);
   }
  }
 }

 /*
  * Fill remaining empty cells.
  * Never replace occupied cells here.
  */

 for(const p of slots){
  if(order[p]!=null)continue;

  const preferred=decks[p%columns%4];

  const deck=preferred.length
   ?preferred
   :decks.find(d=>d.length);

  if(!deck)break;

  const id=deck.shift();

  order[p]=id;
  fresh.push(id);
 }

 return fresh;
}

function prepareFresh(fresh){
 for(const id of fresh){
  const t=create(id);
  const pos=positionFor(order.indexOf(id));

  t.style.width=tileWidth+'px';
  t.style.height=tileHeight+'px';
  t.style.transition='none';

  t.style.transform=
   `translate3d(${pos.x}px,${pos.y}px,0)`;
 }
}

async function refillAnimated(){
 const fresh=refill();

 prepareFresh(fresh);

 if(fresh.length){
  notifyChange('refill');
  await dealAnimation(fresh);

  if(!reducedMotion)await wait(650);
 }

 if(!destroyed)render(false);
}

/* RECOVER OLD BLOCKED SAVES */

function recoverDeal(){
 if(hasPlayablePhoto())return false;

 const candidates=shuffle(
  availablePhotos()
 ).sort(
  (a,b)=>
  missingPieces(a).length-
  missingPieces(b).length
 );

 if(!candidates.length)return false;

 const target=candidates[0];

 clearHint();

 for(const id of missingPieces(target)){
  const deck=decks.find(d=>d.includes(id));

  if(!deck)continue;

  let p=order.indexOf(null);

  if(p<0){
   /*
    * Prefer replacing an unconnected piece.
    * Used only when recovering a blocked board.
    */

   const singles=groupsFor(order)
    .filter(g=>g.length===1)
    .map(g=>g[0]);

   p=singles.find(
    slot=>!target.includes(order[slot])
   )??-1;

   if(p<0){
    p=order.findIndex(
     value=>!target.includes(value)
    );
   }
  }

  if(p<0)continue;

  const index=deck.indexOf(id);
  const old=order[p];

  deck.splice(index,1);

  if(old!=null){
   deck.splice(index,0,old);

   tiles[old]?.remove();
   delete tiles[old];
  }

  order[p]=id;
 }

 pruneBonds();

 return hasPlayablePhoto();
}

/* PHOTO COMPLETION */

function checkComplete(){
 if(destroyed||hintBusy||
    completed||introducing)return;

 pruneBonds();

 if(joinMoved(order.filter(id=>id!=null))){
  render(false);
  notifyChange('auto-join');
 }

 if(hinted.length&&(
  bonds.has(bondKey(...hinted))||
  hinted.some(id=>!order.includes(id))
 )){
  clearHint();
 }

 const g=groupsFor(order).find(
  g=>g.length===4
 );

 if(!g){
  if(done===photos.length){
   completed=true;
   onComplete?.(snapshot());
   return;
  }

  if(!hasPlayablePhoto()&&recoverDeal()){
   render(false);
   notifyChange('recovery');

   timer=setTimeout(checkComplete,0);
  }

  return;
 }

 hintBusy=true;

 const ids=g.map(p=>order[p]);

 const x=Math.min(
  ...g.map(p=>p%columns)
 );

 const y=Math.min(
  ...g.map(p=>Math.floor(p/columns))
 );

 const overlay=document.createElement('div');

 celebration=overlay;
 overlay.className='bloom-completion78';

 const rect=board.getBoundingClientRect();

 const w=2*tileWidth;
 const h=2*tileHeight;

 const left=rect.left+x*tileWidth;
 const top=rect.top+y*tileHeight;

 const scale=Math.min(
  1.24,
  (innerWidth-20)/w,
  (innerHeight-80)/h
 );

 const cx=Math.max(
  w*scale/2+10,
  Math.min(
   innerWidth-w*scale/2-10,
   left+w/2
  )
 );

 const cy=Math.max(
  h*scale/2+35,
  Math.min(
   innerHeight-h*scale/2-20,
   top+h/2-14
  )
 );

 overlay.style.cssText=
  `left:${left}px;top:${top}px;`+
  `width:${w}px;height:${h}px;`+
  `background-image:url(${JSON.stringify(photos[Math.floor(ids[0]/4)])});`+
  `--lift-x:${cx-left-w/2}px;`+
  `--lift-y:${cy-top-h/2}px;`+
  `--lift-scale:${scale}`;

 const label=document.createElement('span');

 const labels=en
  ?['Bravo!','Amazing!','Great!']
  :['Bravo!','Harika!','Muhteşem!'];

 label.textContent=
  labels[Math.floor(Math.random()*3)];

 overlay.append(label);
 document.body.append(overlay);

 ids.forEach(id=>{
  tiles[id].style.opacity='0';
 });

 sound('photo-complete');

 timer=setTimeout(async()=>{
  try{
   if(destroyed)return;

   overlay.remove();
   celebration=null;

   for(const p of g){
    const id=order[p];

    tiles[id]?.remove();
    delete tiles[id];

    order[p]=null;
   }

   done++;
   clearHint();
   pruneBonds();

   /*
    * Save completed photo immediately,
    * before any further animation.
    */

   notifyChange('photo');

   await animateGravity();

   if(destroyed)return;

   await refillAnimated();

   if(destroyed)return;

   notifyChange('gravity');

  }catch(error){
   console.error('BLOOM completion:',error);

  }finally{
   hintBusy=false;

   if(!destroyed){
    render(false);
    checkComplete();
   }
  }
 },reducedMotion?250:1300);
}

/* HINTS */

function clearHint(){
 for(const id of hinted){
  tiles[id]?.querySelector(
   '.bloom-hint-marker'
  )?.remove();
 }

 hinted=[];
}

function hint(){
 if(destroyed||completed||introducing||
    hintBusy||drag||hinted.length)return false;

 const groups=groupsFor(order);

 const playable=new Set(
  availablePhotos()
  .filter(ids=>missingPieces(ids).length===0)
  .flat()
 );

 for(const g of groups){
  for(const p of g){
   for(let q=0;q<pieces;q++){

    const a=order[p];
    const b=order[q];

    if(!playable.has(a)||
       b==null||g.includes(q))continue;

    const dx=b%2-a%2;

    const dy=
     Math.floor(b%4/2)-
     Math.floor(a%4/2);

    if(!match(a,b,dx,dy)||
       Math.abs(dx)+Math.abs(dy)!==1)continue;

    const x=q%columns-dx;
    const y=Math.floor(q/columns)-dy;

    if(x<0||x>=columns||
       y<0||y>=rows)continue;

    const next=proposal(
     g,
     x-p%columns,
     y-Math.floor(p/columns),
     p
    );

    if(!next)continue;

    const u=next.indexOf(a);
    const v=next.indexOf(b);

    if(!match(
     a,b,
     v%columns-u%columns,
     Math.floor(v/columns)-Math.floor(u/columns)
    ))continue;

    hinted=[a,b];

    for(const id of hinted){
     const marker=document.createElement('span');

     marker.className='bloom-hint-marker';

     marker.setAttribute(
      'aria-hidden','true'
     );

     tiles[id].append(marker);
    }

    return true;
   }
  }
 }

 return false;
}

/* MAGIC MERGE */

function merge(){
 if(destroyed||completed||introducing||
    hintBusy||drag)return false;

 /*
  * Merge only a photo whose four pieces
  * are already visible on the board.
  */

 const candidates=availablePhotos().filter(
  ids=>missingPieces(ids).length===0
 );

 if(!candidates.length)return false;

 const ids=candidates[0];

 const target=[
  0,1,columns,columns+1
 ];

 clearHint();

 const next=[...order];

 for(let i=0;i<4;i++){
  const id=ids[i];
  const q=target[i];
  const p=next.indexOf(id);

  if(p<0)return false;

  [next[p],next[q]]=[next[q],next[p]];
 }

 order=next;

 pruneBonds();
 joinMoved(ids);

 render(true);
 notifyChange('merge');
 checkComplete();

 return true;
}

/* CLEANUP */

function destroy(){
 if(destroyed)return;

 cancelDrag();

 destroyed=true;

 clearTimeout(timer);
 celebration?.remove();

 for(const card of flights){
  card.remove();
 }

 flights.clear();

 removeEventListener('resize',resize);

 window.visualViewport?.removeEventListener(
  'resize',resize
 );

 board.replaceChildren();
}

/* INITIALIZE AND REPAIR SAVED BOARD */

pruneBonds();

if(!state||
   !groupsFor(order,true).some(g=>g.length===4)){
 settleGravity();
 refill();
}

let repaired=false;

if(done<photos.length&&!hasPlayablePhoto()){
 repaired=recoverDeal();
}

resize();

addEventListener('resize',resize);

window.visualViewport?.addEventListener(
 'resize',resize
);

if(repaired){
 notifyChange('recovery');
}

if(!state){
 try{
  await dealAnimation(
   order.filter(id=>id!=null),true
  );
 }catch(error){
  console.error('BLOOM initial deal:',error);
  render(false);
 }
}

introducing=false;

timer=setTimeout(checkComplete,0);

return {
 snapshot,
 hint,
 merge,
 destroy,
 checkComplete
};

}

window.BloomPuzzle={start};

})();
