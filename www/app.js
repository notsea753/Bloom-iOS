
/* BLOOM 11.0 — unified puzzle and memory album */
"use strict";
(()=>{
const $=id=>document.getElementById(id);
const readStorage=(k,f)=>{
 try{return JSON.parse(localStorage.getItem(k))??f;}
 catch{return f;}
};
const writeStorage=(k,v)=>{
 try{localStorage.setItem(k,JSON.stringify(v));return true;}
 catch{return false;}
};

const languageKey='bloom.v3.language';
const language=readStorage(languageKey,/^tr/i.test(navigator.language)?'tr':'en');
const en=language==='en';
const word=(tr,english)=>en?english:tr;
document.documentElement.lang=language;

const AVAILABLE_MEMORIES=2034;
const DEV_UNLIMITED_HELP=true;
const SETTINGS_KEY='bloom.v2.settings';
const KEY='bloom.v7.level';
const ALBUM_KEY='bloom.v9.lifeAlbum';

let settings={
 sound:true,
 music:true,
 haptics:true,
 ...readStorage(SETTINGS_KEY,{})
};

let data=readStorage(KEY,{
 level:1,
 hints:3,
 merges:2,
 round:null
});

let session=null;
let loading=false;
let finished=false;
let unlimitedHelp=DEV_UNLIMITED_HELP;
let clock=null;
let resultFrame=0;

data.level=Math.max(1,Number(data.level)||1);
data.hints=Math.max(0,Number(data.hints??3)||0);
data.merges=Math.max(0,Number(data.merges??2)||0);

const save=()=>{
 if(!writeStorage(KEY,data)){
   $('save-warning').hidden=false;
 }
};

const photoPath=n=>
 'assets/bloom10/bloom_'+String(n).padStart(3,'0')+'.webp';

const photos=Array.from(
 {length:AVAILABLE_MEMORIES},
 (_,i)=>photoPath(i+1)
);

function memoryId(src){
 try{
   const u=new URL(src,location.href);
   const m=u.pathname.match(
     /\/assets\/bloom10\/bloom_(\d+)\.webp$/i
   );
   return m?Number(m[1]):0;
 }catch{return 0;}
}

const albumSaved=readStorage(ALBUM_KEY,[]);
const memories=new Set(
 Array.isArray(albumSaved)
 ?albumSaved.filter(n=>Number.isInteger(n)&&n>0)
 :[]
);

function renderAlbum(){
 const album=$('life-album');
 const grid=$('life-album-grid');
 if(!album||!grid)return;

 $('life-album-title').textContent=
   word("Sophia'nın Hayatı","Sophia's Life");

 const paragraphs=album.querySelectorAll('p');

 if(paragraphs[0]){
   paragraphs[0].textContent=
     word('Hatıra Koleksiyonu','Memory Collection');
 }

 if(paragraphs[1]){
   paragraphs[1].textContent=
     memories.size+' / '+Math.max(
       AVAILABLE_MEMORIES,memories.size
     );
 }

 $('life-chapters')?.remove();
 $('life-chapter-title')?.remove();

 grid.replaceChildren();

 const unlocked=[...memories];
 const total=Math.max(
   AVAILABLE_MEMORIES,
   unlocked.length
 );

 for(let i=0;i<total;i++){
   const cell=document.createElement('div');
   cell.className='life-memory';

   const number=String(i+1).padStart(3,'0');

   if(i>=unlocked.length){
     cell.textContent='🔒 '+number;
     grid.append(cell);
     continue;
   }

   const b=document.createElement('button');
   b.type='button';
   b.style.cssText=
     'position:relative;width:100%;height:100%;'+
     'padding:0;border:0;background:transparent;'+
     'overflow:hidden;border-radius:8px';

   const img=document.createElement('img');
   img.src=photoPath(unlocked[i]);
   img.alt=word('Hatıra ','Memory ')+number;
   img.loading='lazy';
   img.decoding='async';
   img.style.cssText=
     'width:100%;height:100%;object-fit:cover;display:block';

   const label=document.createElement('span');
   label.textContent=number;
   label.style.cssText=
     'position:absolute;bottom:5px;right:5px;'+
     'background:#0009;color:white;padding:3px 7px;'+
     'border-radius:6px;font-size:11px';

   b.append(img,label);
   cell.style.placeContent='stretch';
   cell.append(b);
   grid.append(cell);

   b.onclick=()=>{
     $('result-image').src=img.src;
     if(!$('result-preview').open){
       $('result-preview').showModal();
     }
   };
 }
}

function rememberCompleted(list){
 let changed=false;

 for(const src of list||[]){
   const n=memoryId(src);

   if(n&&!memories.has(n)){
     memories.add(n);
     changed=true;
   }
 }

 if(changed){
   if(!writeStorage(ALBUM_KEY,[...memories])){
     $('save-warning').hidden=false;
   }
   if($('life-album')?.open)renderAlbum();
 }
}

function rememberSnapshot(round,state){
 if(!round||!state||
    !Array.isArray(round.photos)||
    !Array.isArray(state.order)||
    !Array.isArray(state.queue)||
    !Number.isInteger(state.done))return;

 const remaining=new Set(
   [...state.order,...state.queue]
   .filter(Number.isInteger)
   .map(id=>Math.floor(id/4))
 );

 const complete=round.photos.filter(
   (_,i)=>!remaining.has(i)
 );

 if(complete.length===state.done){
   rememberCompleted(complete);
 }
}

/* Preserve completed memories from older versions. */
if(data.round){
 rememberSnapshot(data.round,data.round.state);
}
if(data.result){
 rememberCompleted(data.result.photos);
}

/* Migrate unfinished older boards without deleting the album. */
if(data.round&&(
 data.round.size!==4||
 !Array.isArray(data.round.photos)||
 !data.round.photos.length||
 data.round.photos.some(p=>!photos.includes(p))
)){
 data.round=null;
}

data.version=11;

function show(name){
 document.querySelectorAll('.screen').forEach(s=>{
   s.hidden=s.id!==name;
 });
 if(name==='home')refreshStats();
}

function refreshStats(){
 $('level').textContent=
   word('Seviye ','Level ')+data.level;

 $('home-level').textContent=
   word('Seviye ','Level ')+data.level;

 $('hint-count').textContent=
   unlimitedHelp?'∞':data.hints;

 $('merge-count').textContent=
   unlimitedHelp?'∞':data.merges;

 const q=data.round?.state?.queue?.length||0;

 for(let i=0;i<4;i++){
   const n=data.round?.state?.decks?.[i]?.length
     ??(Math.floor(q/4)+(i<q%4?1:0));

   const deck=$('deck-'+i);
   deck.dataset.count=n;
   deck.classList.toggle('empty',!n);
 }
}

function playHaptic(name){
 if(!settings.haptics||document.hidden||
    !['correct','complete'].includes(name))return;

 try{
   const cap=window.Capacitor;
   if(!cap?.isNativePlatform?.()||
      !cap.isPluginAvailable?.('Haptics'))return;

   const plugin=cap.Plugins?.Haptics;
   if(!plugin)return;

   const task=name==='complete'
     ?plugin.notification({type:'SUCCESS'})
     :plugin.impact({style:'LIGHT'});

   Promise.resolve(task).catch(()=>{});
 }catch{}
}

function playSound(name){
 playHaptic(name);
 if(!settings.sound)return;
 try{window.BloomAudio?.play(name);}catch{}
}

function applyAudioSettings(){
 try{
   window.BloomAudio?.configure({
     sound:settings.sound,
     music:settings.music
   });
 }catch{}
}

function unlockAudio(){
 try{window.BloomAudio?.unlock();}catch{}
}

document.addEventListener(
 'pointerdown',unlockAudio,{passive:true}
);

document.addEventListener('click',event=>{
 const button=event.target.closest('button');

 if(button&&!button.disabled&&
    !button.classList.contains('puzzle-tile')){
   playSound('button');
 }
});

/* Unlimited Help / native iOS purchases */

const store=document.createElement('dialog');
store.style.cssText=
 'width:min(85vw,360px);max-height:80vh;'+
 'overflow:auto;border:4px solid white;'+
 'border-radius:28px;background:#fff4de;'+
 'color:#214364;padding:22px;text-align:center;'+
 'box-sizing:border-box;box-shadow:0 7px #d5b47a';

const storeTitle=document.createElement('h2');
storeTitle.textContent=
 word('Sınırsız Yardım','Unlimited Help');

const storeDescription=document.createElement('p');
storeDescription.textContent=word(
 '💡 Sınırsız ipucu\n🪄 Sınırsız birleştirme\nTek ödeme · Süresiz erişim',
 '💡 Unlimited hints\n🪄 Unlimited merges\nOne payment · Lifetime access'
);
storeDescription.style.whiteSpace='pre-line';
storeDescription.style.lineHeight='1.9';

const storeMessage=document.createElement('p');
storeMessage.setAttribute('role','status');

function storeButton(label){
 const b=document.createElement('button');
 b.type='button';
 b.textContent=label;
 b.style.cssText=
   'display:block;width:100%;margin:10px 0;'+
   'padding:12px;border:2px solid #d4b67d;'+
   'border-radius:12px;background:#fff;'+
   'color:#214364;font:inherit;font-weight:bold';
 return b;
}

const buy=storeButton(word('Satın al','Buy'));
const restore=storeButton(word(
 'Satın alımları geri yükle','Restore purchases'
));
const closeStore=storeButton(word('Kapat','Close'));

store.append(
 storeTitle,storeDescription,storeMessage,
 buy,restore,closeStore
);
document.body.append(store);

const nativeStore=()=>
 window.Capacitor?.isNativePlatform?.()
 ?window.Capacitor.Plugins?.BloomStoreKit
 :null;

let storeBusy=false;
let storeAvailable=false;
let storePrice='';

function applyEntitlement(result){
 unlimitedHelp=
   DEV_UNLIMITED_HELP||result?.active===true;
 refreshStats();
}

function updateStoreButtons(){
 buy.disabled=
   storeBusy||!storeAvailable||unlimitedHelp;

 restore.disabled=storeBusy||!nativeStore();
 closeStore.disabled=storeBusy;

 buy.textContent=unlimitedHelp
   ?word('Etkin','Active')
   :word('Satın al','Buy')+
     (storePrice?' · '+storePrice:'');
}

async function syncEntitlement(){
 const plugin=nativeStore();
 if(!plugin)return;

 try{
   applyEntitlement(await plugin.status());
 }catch(e){console.warn(e);}
}

async function openStore(){
 if(store.open||storeBusy)return;

 if($('settings-dialog').open){
   $('settings-dialog').close();
 }

 store.showModal();
 storeBusy=true;
 storeAvailable=false;
 storePrice='';

 storeMessage.textContent=
   word('Mağaza yükleniyor…','Loading store…');

 updateStoreButtons();

 try{
   const plugin=nativeStore();

   if(!plugin){
     storeMessage.textContent=word(
       'Satın alma yalnızca iOS uygulamasında kullanılabilir.',
       'Purchases are available in the iOS app only.'
     );
     return;
   }

   await syncEntitlement();

   if(unlimitedHelp){
     storeMessage.textContent=word(
       'Sınırsız yardım etkin.',
       'Unlimited help is active.'
     );
     return;
   }

   const product=await plugin.product();

   storeAvailable=
     product.available===true&&!!product.price;

   storePrice=product.price||'';

   storeMessage.textContent=storeAvailable?'':word(
     'Ürün şu anda kullanılamıyor.',
     'Product currently unavailable.'
   );

 }catch(e){
   storeMessage.textContent=word(
     'Mağazaya ulaşılamadı.',
     'Could not reach the store.'
   );
 }finally{
   storeBusy=false;
   updateStoreButtons();
 }
}

async function storeAction(method){
 const plugin=nativeStore();
 if(!plugin||storeBusy)return;

 storeBusy=true;
 updateStoreButtons();

 try{
   const result=await plugin[method]();
   applyEntitlement(result);

   storeMessage.textContent=unlimitedHelp
     ?word('Sınırsız yardım etkin!','Unlimited help activated!')
     :result.state==='pending'
     ?word('Ödeme onayı bekleniyor.','Payment pending.')
     :result.state==='cancelled'
     ?word('Satın alma iptal edildi.','Purchase cancelled.')
     :word('Etkin satın alma bulunamadı.','No active purchase found.');

 }catch(e){
   storeMessage.textContent=word(
     'İşlem tamamlanamadı. Tekrar dene.',
     'Could not complete the request. Try again.'
   );
 }finally{
   storeBusy=false;
   updateStoreButtons();
 }
}

buy.onclick=()=>storeAction('purchase');
restore.onclick=()=>storeAction('restore');
closeStore.onclick=()=>store.close();

store.addEventListener('cancel',e=>{
 if(storeBusy)e.preventDefault();
});

const tutorialButton=$('tutorial-button');

tutorialButton.onclick=()=>{
 $('settings-dialog').close();
 alert(word(
   'Parçaları sürükleyerek yer değiştir. Aynı görselin dört parçasını birleştir. Tüm görselleri tamamlayarak yeni seviyeye geç. Her 10 seviyede 2 ipucu kazanırsın.',
   'Drag pieces to swap. Join four pieces of each image. Complete all images to advance. Earn 2 hints every 10 levels.'
 ));
};

const helpStoreButton=storeButton(
 word('Sınırsız Yardım','Unlimited Help')
);
helpStoreButton.style.background=
 'linear-gradient(#fff0b9,#f2ce78)';
tutorialButton.after(helpStoreButton);
helpStoreButton.onclick=openStore;

const plugin=nativeStore();

if(plugin){
 try{
   Promise.resolve(
     plugin.addListener('entitlementChanged',result=>{
       applyEntitlement(result);
       updateStoreButtons();
     })
   ).catch(console.warn);
 }catch(e){console.warn(e);}

 syncEntitlement();
}

/* Round timing */

function tickRound(){
 if(clock!==null&&data.round){
   data.round.ms=(data.round.ms||0)+
     Math.max(0,performance.now()-clock);
 }
 clock=null;
}

function resumeRound(){
 if(!document.hidden&&
    !$('game').hidden&&
    !$('settings-dialog').open&&
    data.round&&!finished&&!loading&&clock===null){
   clock=performance.now();
 }
}

/* Result screen */

function renderResult(result){
 $('result-level').textContent=
   word('Seviye ','Level ')+result.level+
   word(' Tamamlandı',' Completed');

 const seconds=Math.floor((result.ms||0)/1000);

 $('result-time').textContent=
   String(Math.floor(seconds/60)).padStart(2,'0')+
   ':'+String(seconds%60).padStart(2,'0');

 $('result-moves').textContent=result.moves||0;
 $('result-photos').textContent=result.photos.length;
 $('result-reward').textContent=result.reward||'';
 $('result-note').hidden=!result.partialStats;

 const track=$('result-track');
 track.replaceChildren();

 for(let copy=0;copy<2;copy++){
   const group=document.createElement('div');
   group.className='result-group';

   if(copy)group.setAttribute('aria-hidden','true');

   for(const src of result.photos){
     const b=document.createElement('button');
     b.type='button';

     if(copy)b.tabIndex=-1;

     b.setAttribute('aria-label',word(
       'Fotoğrafı büyüt','Enlarge photo'
     ));

     const img=document.createElement('img');
     img.src=src;
     img.alt='';

     b.append(img);
     group.append(b);

     b.onclick=()=>{
       $('result-image').src=src;
       $('result-preview').showModal();
     };
   }
   track.append(group);
 }

 show('result');
 cancelAnimationFrame(resultFrame);

 let offset=0;
 let last=0;

 function slide(now){
   if($('result').hidden)return;

   const width=
     track.firstElementChild?.getBoundingClientRect().width||0;

   if(last&&width&&
      !$('result-preview').open&&
      !document.hidden&&
      !matchMedia('(prefers-reduced-motion: reduce)').matches){

     offset=(offset+Math.min(now-last,100)*0.032)%width;

     track.style.transform=
       `translate3d(${-offset}px,0,0)`;
   }

   last=now;
   resultFrame=requestAnimationFrame(slide);
 }

 track.style.transform='translate3d(0,0,0)';
 resultFrame=requestAnimationFrame(slide);
}

/* Fixed 4x4 difficulty curve */

function countFor(level){
 if(level<=3)return 4;
 if(level<=9)return 5;
 if(level<=19)return 6;
 if(level<=29)return 7;
 if(level<=49)return 8;
 return 10;
}

function makeRound(){
 const pool=photos.filter(p=>
   !memories.has(memoryId(p))
 );

 if(!pool.length)return null;

 for(let i=pool.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1));
   [pool[i],pool[j]]=[pool[j],pool[i]];
 }

 return {
   size:4,
   photos:pool.slice(
     0,Math.min(pool.length,countFor(data.level))
   ),
   state:null,
   ms:0,
   moves:0
 };
}

async function launch(){
 if(loading)return;

 if(data.result){
   renderResult(data.result);
   return;
 }

 loading=true;
 finished=false;

 $('next-level').hidden=true;
 $('game-settings').disabled=true;

 session?.destroy();
 session=null;

 try{
   if(!data.round){
     data.round=makeRound();

     if(!data.round){
       show('home');
       alert(word(
         'Mevcut tüm hatıraları tamamladın! Yeni görseller eklendiğinde devam edebilirsin.',
         'You have completed all available memories! You can continue when new images are added.'
       ));
       return;
     }
     save();
   }

   show('game');
   refreshStats();

   const r=data.round;

   if(r.state&&r.ms==null){
     r.partialStats=true;
   }

   session=await window.BloomPuzzle.start({
     board:$('puzzle-board'),
     photos:r.photos,
     size:4,
     state:r.state,
     en,
     onSound:playSound,

     onChange(state,kind){
       if(data.round!==r||finished)return;

       tickRound();

       if(kind==='move'){
         r.moves=(r.moves||0)+1;
       }

       r.state=state;
       rememberSnapshot(r,state);

       if(kind==='merge'&&!unlimitedHelp){
         data.merges=Math.max(0,data.merges-1);
       }

       resumeRound();
       save();
       refreshStats();
     },

     onComplete(){
       if(finished||data.round!==r)return;

       tickRound();
       finished=true;

       rememberCompleted(r.photos);

       const completedLevel=data.level;
       let reward='';

       /* Only reward: two hints every ten levels. */
       if(completedLevel%10===0){
         data.hints+=2;
         reward=word(
           '+2 💡 İpucu kazandın!',
           '+2 💡 Hints earned!'
         );
       }

       data.level=completedLevel+1;
       data.round=null;

       data.result={
         level:completedLevel,
         photos:[...r.photos],
         ms:r.ms||0,
         moves:r.moves||0,
         reward,
         partialStats:!!r.partialStats
       };

       save();
       refreshStats();
       playSound('complete');
       renderResult(data.result);
     }
   });

   if(data.round===r&&!finished){
     r.state=session.snapshot();
     rememberSnapshot(r,r.state);
     save();
     refreshStats();
     session.checkComplete();
   }

 }catch(e){
   console.error(e);
   session?.destroy();
   session=null;
   show('home');

   alert(word(
     'Oyun yüklenemedi. Tekrar dene.',
     'Could not load game. Try again.'
   ));

 }finally{
   loading=false;
   $('game-settings').disabled=false;
   resumeRound();
 }
}

$('start-button').onclick=launch;
$('next-level').onclick=launch;

$('result-next').onclick=()=>{
 if(loading)return;

 cancelAnimationFrame(resultFrame);

 data.result=null;
 save();
 launch();
};

$('result-close').onclick=()=>{
 $('result-preview').close();
};

$('hint-button').onclick=()=>{
 if(loading||finished||!session)return;

 if(!unlimitedHelp&&data.hints<=0){
   return openStore();
 }

 if(session.hint()){
   if(!unlimitedHelp){
     data.hints=Math.max(0,data.hints-1);
   }

   save();
   refreshStats();
 }
};

$('merge-button').onclick=()=>{
 if(loading||finished||!session)return;

 if(!unlimitedHelp&&data.merges<=0){
   return openStore();
 }

 session.merge();
};

/* Settings and saving */

function openSettings(){
 tickRound();
 save();

 for(const k of ['sound','music','haptics']){
   $(k+'-toggle').checked=settings[k];
 }

 $('settings-dialog').showModal();
}

$('settings-dialog').addEventListener(
 'close',resumeRound
);

$('settings-button').onclick=
 $('game-settings').onclick=openSettings;

$('close-settings').onclick=()=>{
 $('settings-dialog').close();
};

$('home-button').onclick=()=>{
 if(loading)return;

 tickRound();
 save();

 $('settings-dialog').close();

 session?.destroy();
 session=null;

 show('home');
};

for(const k of ['sound','music','haptics']){
 $(k+'-toggle').onchange=()=>{
   settings[k]=$(k+'-toggle').checked;
   writeStorage(SETTINGS_KEY,settings);
   applyAudioSettings();
 };
}

$('language-select').value=language;

$('language-select').onchange=()=>{
 writeStorage(
   languageKey,$('language-select').value
 );
 location.reload();
};

window.addEventListener('pagehide',()=>{
 tickRound();
 save();
});

document.addEventListener('visibilitychange',()=>{
 if(document.hidden){
   tickRound();
   save();
 }else{
   resumeRound();
   applyAudioSettings();
   window.BloomAudio?.recover?.();
   syncEntitlement();
 }
});

/* Remove old story interface and chapter categories. */

for(const el of document.querySelectorAll('[data-en]')){
 if(en)el.textContent=el.dataset.en;
}

$('story-dialog')?.remove();

$('life-album-button').textContent=
 word("📖 Sophia'nın Hayatı","📖 Sophia's Life");

$('life-album-button').addEventListener(
 'click',renderAlbum
);

const version=document.querySelector(
 '#settings-dialog .version'
);

if(version)version.textContent='BLOOM · 11.0';

$('result-reward').style.cssText=
 'color:#ffe49a;font-weight:900;font-size:18px;'+
 'text-shadow:0 2px 3px #001b48';

renderAlbum();
applyAudioSettings();
save();

if(data.result&&
 Array.isArray(data.result.photos)&&
 data.result.photos.length){
 renderResult(data.result);
}else{
 data.result=null;
 save();
 show('home');
}

})();
