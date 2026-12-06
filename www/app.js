/* BLOOM — 150 memories level controller */
"use strict";
(()=>{
const $=id=>document.getElementById(id), readStorage=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}},writeStorage=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
const languageKey='bloom.v3.language',language=readStorage(languageKey,/^tr/i.test(navigator.language)?'tr':'en'),en=language==='en',word=(tr,english)=>en?english:tr;
document.documentElement.lang=language;

const AVAILABLE_MEMORIES=150;
const DEV_UNLIMITED_HELP=true;
const SETTINGS_KEY='bloom.v2.settings',KEY='bloom.v7.level';
let settings={sound:true,music:true,haptics:true,...readStorage(SETTINGS_KEY,{})};
let data=readStorage(KEY,{level:1,hints:2,merges:2,round:null}),session=null,loading=false,unlimitedHelp=DEV_UNLIMITED_HELP,photos=[],finished=false;
const save=()=>{if(!writeStorage(KEY,data))$('save-warning').hidden=false;};

const ALBUM_KEY='bloom.v9.lifeAlbum';
const albumSaved=readStorage(ALBUM_KEY,[]);
const memories=new Set(Array.isArray(albumSaved)?albumSaved.filter(n=>Number.isInteger(n)&&n>=1&&n<=300):[]);

function memoryId(src){
  try{
    const u=new URL(src,location.href);
    const m=u.pathname.match(/\/assets\/bloom10\/bloom_(\d{3})\.webp$/i);
    const n=m?Number(m[1]):0;
    return n>=1&&n<=300?n:0;
  }catch{return 0;}
}

const chapters=[
 ['Çocukluk','Childhood'],
 ['Gençlik','Youth'],
 ['Genç yetişkinlik','Young adulthood'],
 ['Yetişkinlik','Adulthood'],
 ['Olgunluk','Maturity'],
 ['Yaşlılık','Later life']
];

const chapterCount=c=>Array.from({length:50},(_,i)=>c*50+i+1).filter(n=>memories.has(n)).length;
const activeChapter=()=>{const c=chapters.findIndex((_,i)=>chapterCount(i)<50);return c<0?6:c;};
const availableChapter=()=>Math.min(5,Math.ceil(AVAILABLE_MEMORIES/50)-1);
const albumChapter=()=>Math.min(availableChapter(),activeChapter());

let selectedChapter=albumChapter();

function renderChapterNav(){
 const nav=$('life-chapters');
 if(!nav)return;
 nav.replaceChildren();
 chapters.forEach((names,i)=>{
   const b=document.createElement('button');
   b.type='button';
   b.disabled=i>activeChapter()||i>availableChapter();
   b.setAttribute('aria-pressed',String(i===selectedChapter));
   b.textContent=(b.disabled?'🔒 ':'')+names[en?1:0]+' · '+chapterCount(i)+'/50';
   b.onclick=()=>{selectedChapter=i;renderAlbum();};
   nav.append(b);
 });
 $('life-chapter-title').textContent=chapters[selectedChapter][en?1:0]+' · '+chapterCount(selectedChapter)+' / 50';
}

function renderAlbum(){
 const album=$('life-album'),grid=$('life-album-grid');
 if(!album||!grid)return;
 renderChapterNav();
 const counter=album.querySelectorAll('p')[1];
 if(counter)counter.textContent=memories.size+' / 300';
 for(let i=0;i<grid.children.length;i++){
   const cell=grid.children[i],n=selectedChapter*50+i+1;
   cell.replaceChildren();
   cell.style.placeContent='';
   if(!memories.has(n)){
     cell.textContent='🔒 '+String(n).padStart(3,'0');
     continue;
   }
   const b=document.createElement('button');
   b.type='button';
   b.style.cssText='width:100%;height:100%;padding:0;border:0;background:transparent;overflow:hidden;border-radius:8px';
   const img=document.createElement('img');
   img.src='assets/bloom10/bloom_'+String(n).padStart(3,'0')+'.webp';
   img.alt=word('Hatıra ','Memory ')+n;
   img.loading='lazy';
   img.style.cssText='width:100%;height:100%;object-fit:cover;display:block';
   b.append(img);
   cell.style.placeContent='stretch';
   cell.append(b);
   b.onclick=()=>{
     $('result-image').src=img.src;
     if(!$('result-preview').open)$('result-preview').showModal();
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
   if(!writeStorage(ALBUM_KEY,[...memories]))$('save-warning').hidden=false;
   renderAlbum();
 }
}

function rememberSnapshot(round,state){
 if(!state||!Array.isArray(state.order)||!Array.isArray(state.queue)||!Number.isInteger(state.done))return;
 const remaining=new Set([...state.order,...state.queue].filter(Number.isInteger).map(id=>Math.floor(id/4)));
 const complete=round.photos.filter((_,i)=>!remaining.has(i));
 if(complete.length===state.done)rememberCompleted(complete);
}

$('life-album-button')?.addEventListener('click',()=>{
 selectedChapter=albumChapter();
 renderAlbum();
});

if(data.round)rememberSnapshot(data.round,data.round.state);
if(data.result)rememberCompleted(data.result.photos);
renderAlbum();

function show(name){
 document.querySelectorAll('.screen').forEach(s=>s.hidden=s.id!==name);
 if(name==='home')refreshStats();
}

function refreshStats(){
 $('level').textContent=word('Seviye ','Level ')+data.level;
 $('home-level').textContent=word('Seviye ','Level ')+data.level;
 $('hint-count').textContent=unlimitedHelp?'∞':data.hints;
 $('merge-count').textContent=unlimitedHelp?'∞':data.merges;
 const q=data.round?.state?.queue?.length||0;
 for(let i=0;i<4;i++){
   const n=data.round?.state?.decks?.[i]?.length??(Math.floor(q/4)+(i<q%4?1:0));
   $('deck-'+i).dataset.count=n;
   $('deck-'+i).classList.toggle('empty',!n);
 }
}

function playHaptic(name){
 if(!settings.haptics||document.hidden||!["correct","complete"].includes(name))return;
 try{
   const cap=window.Capacitor;
   if(!cap?.isNativePlatform?.()||!cap.isPluginAvailable?.("Haptics"))return;
   const plugin=cap.Plugins?.Haptics;
   if(!plugin)return;
   const task=name==="complete"
     ?plugin.notification({type:"SUCCESS"})
     :plugin.impact({style:"LIGHT"});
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

document.addEventListener("pointerdown",unlockAudio,{passive:true});

document.addEventListener("click",event=>{
 const button=event.target.closest("button");
 if(button&&!button.disabled&&!button.classList.contains("puzzle-tile")){
   playSound("button");
 }
});

const tutorialButton=$('tutorial-button');
tutorialButton.onclick=()=>{
 $('settings-dialog').close();
 alert(word('Parçaları sürükleyerek yer değiştir. Aynı fotoğrafın dört parçasını birleştir. Desteler boşaldığında ve tüm fotoğraflar tamamlandığında yeni seviyeye geç.','Drag pieces to swap. Join four pieces of the same photo. Clear all decks and photos to advance.'));
};

const store=document.createElement("dialog");
store.style.cssText="width:min(85vw,360px);max-height:80vh;overflow:auto;border:3px solid #fff;border-radius:24px;background:#fff4de;color:#214364;padding:22px;text-align:center;box-sizing:border-box";

const storeTitle=document.createElement("h2");
storeTitle.textContent=word("Sınırsız Yardım","Unlimited Help");

const storeDescription=document.createElement("p");
storeDescription.textContent=word("Her parçanın keyfini çıkar.","Enjoy every piece.");

const benefits=document.createElement("div");
benefits.className="bloom-benefits";

for(const [symbol,label] of [
 ["💡",word("Sınırsız ipucu","Unlimited hints")],
 ["🖼️",word("Sınırsız birleştirme","Unlimited merges")],
 ["✓",word("Tek ödeme · Süresiz erişim","One payment · Lifetime access")]
]){
 const row=document.createElement("div"),icon=document.createElement("span"),text=document.createElement("span");
 icon.textContent=symbol;
 icon.setAttribute("aria-hidden","true");
 text.textContent=label;
 row.append(icon,text);
 benefits.append(row);
}

const gem=document.createElement("div");
gem.className="bloom-gem";
gem.textContent="💎";
gem.setAttribute("aria-hidden","true");

const storeMessage=document.createElement("p");
storeMessage.setAttribute("role","status");

function storeButton(label){
 const b=document.createElement("button");
 b.type="button";
 b.textContent=label;
 b.style.cssText="display:block;width:100%;margin:10px 0;padding:12px;border:2px solid #d4b67d;border-radius:12px;background:#fff;color:#214364;font:inherit;font-weight:bold";
 return b;
}

const buy=storeButton(word("Satın al","Buy"));
const restore=storeButton(word("Satın alımları geri yükle","Restore purchases"));
const closeStore=storeButton(word("Kapat","Close"));

store.append(gem,storeTitle,storeDescription,benefits,storeMessage,buy,restore,closeStore);
document.body.append(store);

const nativeStore=()=>window.Capacitor?.isNativePlatform?.()?window.Capacitor.Plugins?.BloomStoreKit:null;
let storeBusy=false,storeAvailable=false,storePrice="";

function applyEntitlement(result){
 unlimitedHelp=DEV_UNLIMITED_HELP||result?.active===true;
 refreshStats();
}

function updateStoreButtons(){
 buy.disabled=storeBusy||!storeAvailable||unlimitedHelp;
 restore.disabled=storeBusy||!nativeStore();
 closeStore.disabled=storeBusy;
 buy.textContent=unlimitedHelp?word("Etkin","Active"):word("Satın al","Buy")+(storePrice?" · "+storePrice:"");
}

async function syncEntitlement(){
 const plugin=nativeStore();
 if(!plugin)return;
 try{applyEntitlement(await plugin.status());}
 catch(e){console.warn("Store status",e);}
}

async function openStore(){
 if(store.open||storeBusy)return;
 if($("settings-dialog").open)$("settings-dialog").close();
 store.showModal();
 storeAvailable=false;
 storePrice="";
 const plugin=nativeStore();
 storeMessage.textContent=word("Mağaza yükleniyor…","Loading store…");
 storeBusy=true;
 updateStoreButtons();
 try{
   if(!plugin){
     storeMessage.textContent=word("Satın alma yalnızca iOS uygulamasında kullanılabilir.","Purchases are available in the iOS app only.");
     return;
   }
   await syncEntitlement();
   if(unlimitedHelp){
     storeMessage.textContent=word("Sınırsız yardım etkin.","Unlimited help is active.");
     return;
   }
   const product=await plugin.product();
   storeAvailable=product.available===true&&!!product.price;
   storePrice=product.price||"";
   storeMessage.textContent=storeAvailable?"":word("Ürün şu anda kullanılamıyor.","Product currently unavailable.");
 }catch(e){
   storeMessage.textContent=word("Mağazaya ulaşılamadı.","Could not reach the store.");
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
     ?word("Sınırsız yardım etkin!","Unlimited help activated!")
     :result.state==="pending"
     ?word("Ödeme onayı bekleniyor.","Payment pending.")
     :result.state==="cancelled"
     ?word("Satın alma iptal edildi.","Purchase cancelled.")
     :word("Etkin satın alma bulunamadı.","No active purchase found.");
 }catch(e){
   storeMessage.textContent=word("İşlem tamamlanamadı. Tekrar dene.","Could not complete the request. Try again.");
 }finally{
   storeBusy=false;
   updateStoreButtons();
 }
}

buy.onclick=()=>storeAction("purchase");
restore.onclick=()=>storeAction("restore");
closeStore.onclick=()=>store.close();
store.addEventListener("cancel",e=>{if(storeBusy)e.preventDefault();});
store.addEventListener("close",()=>{});

const helpStoreButton=storeButton(word("Sınırsız Yardım","Unlimited Help"));
tutorialButton.after(helpStoreButton);
helpStoreButton.onclick=openStore;

store.classList.add("bloom-premium-store");
store.setAttribute("aria-label",storeTitle.textContent);
buy.classList.add("bloom-primary");
restore.classList.add("bloom-secondary");
closeStore.classList.add("bloom-quiet");
helpStoreButton.classList.add("bloom-gold");

const premiumStyle=document.createElement("style");
premiumStyle.textContent=`
.bloom-premium-store,.bloom-premium-tutorial,#settings-dialog,#confirm-dialog{background:linear-gradient(160deg,#fffdf6,#fff0d2)!important;border:4px solid #fff!important;border-radius:28px!important;box-shadow:0 7px 0 #d5b47a,0 18px 42px #153b6550!important;max-height:85dvh!important;overflow:auto!important}
.bloom-premium-store,.bloom-premium-tutorial{width:min(90vw,380px)!important;padding:18px!important}
.bloom-premium-store h2,.bloom-premium-tutorial h2,#settings-dialog h2,#confirm-dialog h2{font-size:clamp(23px,6vw,29px)!important;font-weight:900!important;letter-spacing:-.6px;line-height:1.15;text-shadow:0 2px #fff}
.bloom-premium-store p,.bloom-premium-tutorial p{font-size:15px;line-height:1.45;font-weight:650;margin:8px 0}
.bloom-gem{display:grid;place-items:center;width:62px;height:62px;margin:0 auto 12px;border-radius:22px;background:linear-gradient(#fff9d9,#f5d48a);border:2px solid white;box-shadow:0 4px #c99d54;font-size:34px}
.bloom-benefits{display:grid;gap:7px;margin:14px 0;text-align:left}
.bloom-benefits>div{display:flex;align-items:center;gap:10px;background:#fffdf8;border:1px solid #ead8b2;border-radius:13px;padding:9px;font-size:14px;font-weight:800;line-height:1.3}
.bloom-benefits>div>span:first-child{display:grid;place-items:center;width:30px;height:30px;flex:none;border-radius:9px;background:#e9f5d8;color:#478b25;font-size:18px}
.bloom-premium-store [role=status]{font-size:12px;color:#52667c;background:#eaf3f8;border-radius:10px;padding:8px;font-weight:650}
.bloom-premium-store [role=status]:empty{display:none}
button.bloom-primary,button.bloom-secondary,button.bloom-gold,button.bloom-quiet{font-family:inherit!important;font-weight:850!important;font-size:15px!important;line-height:1.25!important;border-radius:16px!important;padding:12px 14px!important;min-height:44px;transition:transform .12s,box-shadow .12s}
button.bloom-primary{background:linear-gradient(#a5e74f,#65b51f)!important;color:white!important;border:3px solid #d5f5a4!important;box-shadow:0 5px #418a1b!important;text-shadow:0 1px 2px #396b22}
button.bloom-secondary{background:linear-gradient(#fff,#fff0d0)!important;color:#214364!important;border:2px solid white!important;box-shadow:0 4px #d5b47a!important}
button.bloom-gold{background:linear-gradient(#fff0b9,#f2ce78)!important;color:#62451b!important;border:2px solid #fff8df!important;box-shadow:0 4px #bc934c!important}
button.bloom-quiet{background:transparent!important;border:0!important;color:#52667c!important;box-shadow:none!important}
button.bloom-primary:disabled,button.bloom-secondary:disabled{opacity:.55!important;box-shadow:none!important;cursor:default}
button.bloom-primary:not(:disabled):active,button.bloom-secondary:not(:disabled):active,button.bloom-gold:active{transform:translateY(3px);box-shadow:none!important}
#settings-dialog .setting-row{background:linear-gradient(#fff,#fffaf0);border:1px solid #f0dfbd;box-shadow:0 2px #e7d5b4;min-height:54px;padding:10px 12px;font-weight:800}
#settings-dialog select{border:2px solid #e4c78e!important;background:linear-gradient(#fffdf5,#fff0d0)!important;font-weight:800!important;box-shadow:0 2px #d5b47a}
#settings-dialog .bloom-secondary,#settings-dialog .bloom-gold{width:100%!important;margin:12px 0!important}
#settings-dialog .version{margin-top:18px}
`;
document.head.append(premiumStyle);

const plugin=nativeStore();
if(plugin){
 Promise.resolve(plugin.addListener("entitlementChanged",result=>{
   applyEntitlement(result);
   updateStoreButtons();
 })).catch(console.warn);
 syncEntitlement();
 document.addEventListener("visibilitychange",()=>{
   if(!document.hidden)syncEntitlement();
 });
}

let clock=null;

function tickRound(){
 if(clock!==null&&data.round){
   data.round.ms=(data.round.ms||0)+Math.max(0,performance.now()-clock);
 }
 clock=null;
}

function resumeRound(){
 if(!document.hidden&&!$('game').hidden&&data.round&&!finished&&!loading&&clock===null){
   clock=performance.now();
 }
}

let resultFrame=0;

function renderResult(result){
 $('result-level').textContent=word('Seviye ','Level ')+result.level+word(' Tamamlandı',' Completed');
 const seconds=Math.floor(result.ms/1000);
 $('result-time').textContent=String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
 $('result-moves').textContent=result.moves;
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
     b.setAttribute('aria-label',word('Fotoğrafı büyüt','Enlarge photo'));
     const img=document.createElement('img');
     img.src=src;
     img.alt='';
     b.append(img);
     b.onclick=()=>{
       $('result-image').src=src;
       $('result-preview').showModal();
     };
     group.append(b);
   }
   track.append(group);
 }

 show('result');
 cancelAnimationFrame(resultFrame);

 let offset=0,last=0;
 function slide(now){
   if($('result').hidden)return;
   const width=track.firstElementChild?.getBoundingClientRect().width||0;
   if(last&&width&&!$('result-preview').open&&!document.hidden&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
     offset=(offset+Math.min(now-last,100)*0.032)%width;
     track.style.transform=`translate3d(${-offset}px,0,0)`;
   }
   last=now;
   resultFrame=requestAnimationFrame(slide);
 }

 track.style.transform='translate3d(0,0,0)';
 resultFrame=requestAnimationFrame(slide);
}

const storyKey='bloom.v9.storyScenes';
const seenRaw=readStorage(storyKey,[]);
const seenScenes=new Set(Array.isArray(seenRaw)?seenRaw:[]);

const storyTexts=[
 ['Her şey büyükannesinin bahçesinde başladı. Sofia için dünya, keşfedilmeyi bekleyen küçük mucizelerle doluydu.','It all began in her grandmother’s garden. Sofia’s world was full of little wonders waiting to be discovered.'],
 ['Çocukluğun sıcak hatıraları geride kalırken Sofia yeni dostluklara, hayallere ve keşiflere yelken açtı.','With warm childhood memories behind her, Sofia set out toward new friendships, dreams and discoveries.'],
 ['Kendi yolunu çizmenin zamanı gelmişti. Her yeni adım, Sofia’ya hayatın başka bir rengini gösterdi.','It was time to find her own path. Every new step revealed another color of life.'],
 ['Hayat büyüdükçe küçük anların değeri de büyüdü. Sofia sevgiyi, emeği ve birlikte geçirilen zamanı biriktirdi.','As life grew, so did the value of little moments. Sofia gathered love, effort and time spent together.'],
 ['Yıllar Sofia’ya değişimin güzelliğini ve hatıraların sessiz gücünü öğretti.','The years taught Sofia the beauty of change and the quiet strength of memories.'],
 ['Sofia şimdi geçmişe şükranla bakıyor, yeni neslin küçük mucizelerine tanıklık ediyordu.','Sofia now looked back with gratitude and witnessed the little wonders of a new generation.']
];

const storyDialog=$('story-dialog');
let storyBusy=false;

async function storyScene(id,title,body,label){
 if(seenScenes.has(id))return;
 $('story-title').textContent=title;
 $('story-body').textContent=body;
 $('story-continue').textContent=label;
 await new Promise(resolve=>{
   const close=()=>{
     storyDialog.removeEventListener('close',close);
     resolve();
   };
   storyDialog.addEventListener('close',close);
   storyDialog.showModal();
 });
 seenScenes.add(id);
 if(!writeStorage(storyKey,[...seenScenes]))$('save-warning').hidden=false;
}

storyDialog.addEventListener('cancel',e=>e.preventDefault());
$('story-continue').onclick=()=>storyDialog.close();

function chapterPool(c){
 return photos.filter(p=>{
   const n=memoryId(p);
   return n&&!memories.has(n)&&Math.floor((n-1)/50)===c;
 });
}

async function storyAdvance(){
 if(storyBusy||loading)return;
 storyBusy=true;
 try{

   // Resume an unfinished round before advancing the story.
   if(data.round){
     await launch();
     return;
   }

   const c=activeChapter();

   for(let i=0;i<c;i++){
     await storyScene(
       'end-'+i,
       chapters[i][en?1:0]+word(' tamamlandı',' completed'),
       word('50 hatıra artık Hayat Albümü’nde. Sofia’nın yolculuğunda bir dönemi daha tamamladın.','50 memories are now in the Life Album. Another chapter of Sofia’s journey is complete.'),
       word('Devam et','Continue')
     );
   }

   if(c===6){
     await storyScene(
       'final',
       word('Bir ömür, 300 hatıra','A lifetime, 300 memories'),
       word('Bir zamanlar büyükannesinin bahçesinde oynayan Sofia, şimdi torunuyla aynı mutluluğu paylaşıyor. Hikâye tamamlandı; hatıralar seninle kalacak.','Once a child playing in her grandmother’s garden, Sofia now shares that same joy with her grandchild. The story is complete; the memories remain with you.'),
       word('Hayat Albümü','Life Album')
     );
     data.result=null;
     save();
     show('home');
     $('life-album-button').click();
     return;
   }

   // Do not unlock the story of an unavailable chapter.
   if(!chapterPool(c).length){
     data.result=null;
     save();
     show('home');
     alert(word(
       'Mevcut tüm hatıraları tamamladın! Sofia’nın yolculuğu yeni bölüm eklendiğinde devam edecek.',
       'You have completed all available memories! Sofia’s journey will continue when the next chapter is added.'
     ));
     return;
   }

   await storyScene(
     'start-'+c,
     chapters[c][en?1:0],
     storyTexts[c][en?1:0],
     word('Hikâyeye devam et','Continue the story')
   );

   await launch();

 }finally{
   storyBusy=false;
 }
}

$('result-close').onclick=()=>$('result-preview').close();

$('result-next').onclick=()=>{
 if(loading)return;
 cancelAnimationFrame(resultFrame);
 data.result=null;
 save();
 storyAdvance();
};

function sizeFor(l){
 return l<=10?4:l<=20?5:l<=35?6:l<=50?7:l<=100?8:[6,7,8][(l-101)%3];
}

function rememberRound(){
 data.usedPhotos=[...new Set([
   ...(Array.isArray(data.usedPhotos)?data.usedPhotos:[]),
   ...(data.round?.photos||[])
 ])];
}

rememberRound();
save();

function makeRound(){
 const target=sizeFor(data.level);
 const pool=chapterPool(activeChapter());

 if(!pool.length)return null;

 for(let i=pool.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1));
   [pool[i],pool[j]]=[pool[j],pool[i]];
 }

 const size=Math.min(target,Math.max(2,Math.floor(Math.sqrt(pool.length*4))));
 const count=Math.min(pool.length,Math.max(
   Math.ceil(size*size/4),
   data.level<=3?6:data.level<=5?8:data.level<=10?10:data.level<=20?14:20
 ));

 return {size,photos:pool.slice(0,count),state:null};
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
         'Yeni seviye için yeterli kullanılmamış fotoğraf kalmadı. Yeni fotoğraflar eklendiğinde devam edebilirsin.',
         'Not enough unused photos for the next level. You can continue when new photos are added.'
       ));
       return;
     }

     rememberRound();
     save();
   }

   show('game');
   refreshStats();

   const r=data.round;
   if(r.state&&r.ms==null)r.partialStats=true;

   session=await window.BloomPuzzle.start({
     board:$('puzzle-board'),
     photos:r.photos,
     size:r.size,
     state:r.state,
     en,
     onSound:playSound,

     onChange(state,kind){
       tickRound();
       if(kind==='move')r.moves=(r.moves||0)+1;
       r.state=state;
       rememberSnapshot(r,state);
       resumeRound();

       if(kind==='merge'&&!unlimitedHelp){
         data.merges=Math.max(0,data.merges-1);
       }

       save();
       refreshStats();
     },

     onComplete(){
       if(finished)return;

       tickRound();
       finished=true;
       rememberCompleted(r.photos);

       const completedLevel=data.level;
       data.level++;
       data.round=null;

       let reward='';

       if(Math.random()<.15){
         data.hints++;
         reward+=' +1 💡';
       }

       if(Math.random()<.10){
         data.merges++;
         reward+=' +1 🪄';
       }

       data.result={
         level:completedLevel,
         photos:[...r.photos],
         ms:r.ms||0,
         moves:r.moves||0,
         reward,
         partialStats:!!r.partialStats
       };

       save();
       playSound('complete');
       renderResult(data.result);
     }
   });

   r.state=session.snapshot();
   rememberSnapshot(r,r.state);
   save();
   refreshStats();
   session.checkComplete();

 }catch(e){
   console.error(e);
   show('home');
   alert(word('Oyun yüklenemedi. Tekrar dene.','Could not load game. Try again.'));
 }finally{
   loading=false;
   $('game-settings').disabled=false;
   resumeRound();
 }
}

$('start-button').onclick=()=>data.result?launch():storyAdvance();
$('next-level').onclick=storyAdvance;

$('hint-button').onclick=()=>{
 if(loading||finished||!session)return;
 if(!unlimitedHelp&&data.hints<=0)return openStore();
 if(session.hint()){
   if(!unlimitedHelp)data.hints--;
   save();
   refreshStats();
 }
};

$('merge-button').onclick=()=>{
 if(loading||finished||!session)return;
 if(!unlimitedHelp&&data.merges<=0)return openStore();
 session.merge();
};

function openSettings(){
 tickRound();
 save();
 for(const k of ['sound','music','haptics']){
   $(k+'-toggle').checked=settings[k];
 }
 $('settings-dialog').showModal();
}

$('settings-dialog').addEventListener('close',resumeRound);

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
 }
});

$('settings-button').onclick=$('game-settings').onclick=openSettings;
$('close-settings').onclick=()=>$('settings-dialog').close();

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
 writeStorage(languageKey,$('language-select').value);
 location.reload();
};

document.addEventListener('visibilitychange',()=>{
 if(!document.hidden){
   applyAudioSettings();
   window.BloomAudio?.recover?.();
 }
});

for(const el of document.querySelectorAll('[data-en]')){
 if(en)el.textContent=el.dataset.en;
}

(async()=>{
 applyAudioSettings();

 try{
   photos=Array.from(
     {length:AVAILABLE_MEMORIES},
     (_,i)=>'assets/bloom10/bloom_'+String(i+1).padStart(3,'0')+'.webp'
   );

   const allowed=new Set(photos);

   if(data.round&&(
     !Array.isArray(data.round.photos)||
     !data.round.photos.length||
     data.round.photos.some(p=>!allowed.has(p))
   )){
     data.round=null;
   }

   if(data.result){
     data.result.photos=(data.result.photos||[]).filter(p=>allowed.has(p));
     if(!data.result.photos.length)data.result=null;
   }

   data.usedPhotos=photos.filter(p=>
     memories.has(memoryId(p))||
     data.round?.photos?.includes(p)
   );

   save();

   if(data.result){
     renderResult(data.result);
   }else{
     show('home');
   }

 }catch(e){
   console.error(e);
   show('home');
   $('start-button').disabled=true;
   alert(word('Fotoğraf arşivi yüklenemedi.','Photo archive unavailable.'));
 }
})();

})();
