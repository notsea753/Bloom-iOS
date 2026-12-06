"use strict";
window.BloomSolitaire = (() => {
 const key='bloom.solitaire.v1';
 const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
 function start({screen,photos,en,back,store,premium,sound}){
 const w=(a,b)=>en?b:a;
 let s;try{s=JSON.parse(localStorage.getItem(key));}catch{};
 if(!s||s.version!==1)s={version:1,level:1,hint:2,merge:2};
 const save=()=>{try{localStorage.setItem(key,JSON.stringify(s));}catch{}};
 const count=l=>l===1?3:l<=5?4:l<=10?6:l<=20?8:l<=35?10:l<=50?12:l<=75?15:l<=100?18:Math.min(30,20+Math.floor((l-101)/10));
 function deal(){const n=Math.min(count(s.level),photos.length);s.images=shuffle([...new Set(photos)]).slice(0,n);s.board=Array(16).fill(null);s.queue=[];s.done=0;s.finished=false;s.reward='';
 // Each batch contains a complete photo. Hard deals retain three incomplete photos and release one missing piece per completion.
 const ids=s.images.map((_,i)=>i);const tiles=i=>[0,1,2,3].map(p=>i*4+p);
 let initial=[];if(n>=5&&s.level>=6&&Math.random()<Math.min(.8,.25+s.level/150)){
 initial=tiles(0);for(let i=1;i<=4;i++)initial.push(...tiles(i).slice(0,3));
 for(let i=1;i<=4;i++){s.queue.push(i*4+3);if(i+4<n)s.queue.push(...tiles(i+4).slice(0,3));else if(i===4){/* remaining pieces already queued */}}
 // Guarantee the chain by supplying missing pieces for every later photo in order.
 for(let i=5;i<n;i++){if(i>=9)s.queue.push(...tiles(i).slice(0,3));s.queue.push(i*4+3);}
 // Use a verified simpler rolling deal: one complete image plus four partial images; refill in completion order.
 s.queue=[];for(let i=1;i<n;i++){if(i<=4)s.queue.push(i*4+3);else s.queue.push(...tiles(i));}
 }else{const all=ids.flatMap(tiles);initial=all.slice(0,16);s.queue=all.slice(16);}
 shuffle(initial).forEach((v,i)=>s.board[i]=v);save();}
 if(!Array.isArray(s.board)||!s.images?.length)deal();
 screen.innerHTML=`<div class="bs-head"><button class="bs-back">‹</button><strong class="bs-level"></strong><button class="bs-merge"></button><button class="bs-hint"></button></div><div class="bs-decks"></div><div class="bs-progress"></div><div class="bs-board"></div><p class="bs-note" role="status"></p><button class="button primary bs-next" hidden></button>`;
 const q=x=>screen.querySelector(x),board=q('.bs-board');let selected=null,drag=null,busy=false,marked=[];
 const pos=(i)=>[i%4,Math.floor(i/4)];const pic=v=>Math.floor(v/4);const part=v=>v%4;
 function adjacent(a,b){if(s.board[a]==null||s.board[b]==null||pic(s.board[a])!==pic(s.board[b]))return false;const [x,y]=pos(a),[u,v]=pos(b),p=part(s.board[a]),r=part(s.board[b]);return Math.abs(x-u)+Math.abs(y-v)===1&&u-x===r%2-p%2&&v-y===Math.floor(r/2)-Math.floor(p/2);}
 function group(i){const out=[i];for(let k=0;k<out.length;k++)for(let j=0;j<16;j++)if(!out.includes(j)&&adjacent(out[k],j))out.push(j);return out;}
 function render(){q('.bs-level').textContent=w('Seviye ','Level ')+s.level;q('.bs-merge').textContent='🪄 '+(premium()?'∞':s.merge);q('.bs-hint').textContent='💡 '+(premium()?'∞':s.hint);q('.bs-progress').textContent=`${s.done} / ${s.images.length} ${w('fotoğraf','photos')}`;q('.bs-decks').replaceChildren(...Array.from({length:4},(_,i)=>{const d=document.createElement('div');d.textContent=Math.max(0,Math.ceil((s.queue.length-i)/4));return d;}));board.replaceChildren();s.board.forEach((v,i)=>{const b=document.createElement('button');b.type='button';b.dataset.slot=i;b.className='bs-tile';if(v!=null){b.style.backgroundImage=`url(${JSON.stringify(s.images[pic(v)])})`;b.style.backgroundPosition=`${part(v)%2*100}% ${Math.floor(part(v)/2)*100}%`;for(const [j,edge] of [[i-1,'Left'],[i+1,'Right'],[i-4,'Top'],[i+4,'Bottom']])if(j>=0&&j<16&&adjacent(i,j))b.style['border'+edge+'Color']='transparent';}else b.classList.add('empty');if(selected===i||marked.includes(i))b.classList.add('marked');board.append(b);});q('.bs-next').hidden=!s.finished;q('.bs-next').textContent=w('Sonraki seviye','Next level');if(s.finished)q('.bs-note').textContent=w('Tebrikler! ','Congratulations! ')+s.reward;}
 function complete(){if(busy||s.finished)return;const g=s.board.map((v,i)=>v!=null?i:-1).filter(i=>i>=0).map(group).find(a=>a.length===4);if(!g)return;busy=true;g.forEach(i=>board.children[i]?.classList.add('solved'));sound('correct');setTimeout(()=>{g.forEach(i=>s.board[i]=null);s.done++;for(let i=0;i<16&&s.queue.length;i++)if(s.board[i]==null)s.board[i]=s.queue.shift();if(s.done===s.images.length){s.finished=true;const r=Math.random();if(r<.15){s.hint++;s.reward='+1 💡';}else if(r<.25){s.merge++;s.reward='+1 🪄';}sound('complete');}busy=false;save();render();complete();},350);}
 function move(a,b){if(busy||s.finished||a===b||s.board[a]==null)return;const g=group(a),[x,y]=pos(a),[u,v]=pos(b);const targets=g.map(i=>{const [p,r]=pos(i),nx=p+u-x,ny=r+v-y;return nx<0||nx>3||ny<0||ny>3?-1:ny*4+nx;});if(targets.includes(-1))return;const old=[...s.board],free=g.filter(i=>!targets.includes(i)),displaced=targets.filter(i=>!g.includes(i));g.forEach(i=>s.board[i]=null);targets.forEach((i,k)=>s.board[i]=old[g[k]]);free.forEach((i,k)=>s.board[i]=old[displaced[k]]);selected=null;marked=[];save();render();sound('move');complete();}
 board.onpointerdown=e=>{const b=e.target.closest('[data-slot]');if(!b||busy)return;drag={i:+b.dataset.slot,x:e.clientX,y:e.clientY};board.setPointerCapture(e.pointerId);};board.onpointercancel=()=>drag=null;board.onpointerup=e=>{if(!drag)return;const a=drag.i;const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-slot]');const moved=Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>8;drag=null;if(!b)return;const i=+b.dataset.slot;if(moved)move(a,i);else if(selected!==null&&selected!==i)move(selected,i);else{selected=s.board[i]==null?null:i;render();}};
 function help(kind){if(busy||s.finished)return;if(!premium()&&s[kind]<=0){store();return;}const ids=s.board.filter(v=>v!=null);const full=s.images.findIndex((_,i)=>[0,1,2,3].every(p=>ids.includes(i*4+p)));if(full<0)return;const a=[0,1,2,3].map(p=>s.board.indexOf(full*4+p));if(kind==='hint'){marked=a.filter((_,i)=>i<2);if(!premium())s.hint--;save();render();setTimeout(()=>{marked=[];render();},1800);return;}const target=[0,1,4,5],old=[...s.board],free=a.filter(i=>!target.includes(i)),displaced=target.filter(i=>!a.includes(i));a.forEach(i=>s.board[i]=null);target.forEach((i,p)=>s.board[i]=full*4+p);free.forEach((i,k)=>s.board[i]=old[displaced[k]]);if(!premium())s.merge--;save();render();complete();}
 q('.bs-back').onclick=()=>{save();back();};q('.bs-hint').onclick=()=>help('hint');q('.bs-merge').onclick=()=>help('merge');q('.bs-next').onclick=()=>{if(!s.finished)return;s.level++;deal();selected=null;marked=[];q('.bs-note').textContent='';render();complete();};q('.bs-note').textContent=w('Parçaları sürükle veya iki karta dokun.','Drag pieces or tap two cards.');render();complete();return {refresh:render};
 }
 return {start};
})();

