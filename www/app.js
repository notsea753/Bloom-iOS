
/* =================================
   BLOOM 2.0
   APPLICATION CONTROLLER
================================= */

"use strict";

(() => {

  const $ = id => document.getElementById(id);

  let SAVE_KEY = "bloom.v2.game";
  const SETTINGS_KEY = "bloom.v2.settings";

  const languageKey = "bloom.v3.language";
  const language = readStorage(languageKey, null) || (/^tr(?:-|$)/i.test(navigator.language || "") ? "tr" : "en");
  const en = language === "en";
  const dictionary = {"DEVAM ET": "CONTINUE", "YENİ OYUN": "NEW GAME", "Vazgeç": "Cancel", "Geri": "Back", "Kategorini seç": "Choose a category", "Son hamleyi geri al": "Undo last move", "İleri seviyeler için bu fotoğrafı 64 parçada tamamla.": "Complete this photo with 64 pieces to unlock advanced levels.", "Fotoğraf hakkı bitti": "No photo views left", "Bu puzzle için iki görüntüleme hakkını kullandın.": "You have used both photo views for this puzzle.", "Tamam": "OK", "İpucu hakkı bitti": "No hints left", "Bu puzzle için iki ipucu kullandın.": "You have used both hints for this puzzle.", "Yeni oyun başlatılsın mı?": "Start a new game?", "Yarım kalan puzzle silinecek. Yeni bir oyuna başlamak istediğinizden emin misiniz?": "Your unfinished puzzle will be deleted. Are you sure you want to start a new game?", "Yeni oyun": "New game", "Fotoğraf yüklenemedi": "Could not load photo", "Lütfen fotoğrafı tekrar seç.": "Please select the photo again.", "Koleksiyon yüklenemedi": "Could not load collection", "Ülke ve fotoğraf dosyaları hazır olduğunda sayfayı yenile.": "Refresh the page when the country and photo files are ready.", "Titreşim": "Haptics", "Nasıl oynanır?": "How to play", "İleri": "Next", "Atla": "Skip", "Başla": "Start", "Parçaları taşı": "Move pieces", "Parçaları birleştir": "Join pieces", "Blokları taşı": "Move blocks", "Yardım al": "Get help", "Hamleni geri al": "Undo a move", "Bir kareyi basılı tut, başka bir karenin üzerine sürükle ve bırak. Parçalar yer değiştirir.": "Hold a tile, drag it onto another tile and release. The tiles swap places.", "Doğru komşu parçaları yan yana bırak. Birleşen parçalar tek blok olur.": "Place matching neighboring pieces next to each other. Joined pieces form one block.", "Birleşmiş bloğu birlikte sürükle. Sınır dışına taşan parçalar gerektiğinde ayrılabilir.": "Drag joined pieces together. Pieces outside the board may detach when needed.", "Her oyunda 2 ipucu ve 2 orijinal fotoğraf görüntüleme hakkın var.": "Each game includes 2 hints and 2 original photo views.", "Sağ üstteki geri alma düğmesiyle önceki yerleşime dön. Kullanılan ipucu hakları geri gelmez.": "Use the undo button at the top right to restore the previous layout. Used hints are not restored.", "Ayarlar": "Settings", "Müzik": "Music", "Ses": "Sound", "Ses efektleri": "Sound effects", "Ses Efektleri": "Sound effects", "Kapat": "Close", "İptal": "Cancel", "Tebrikler!": "Congratulations!", "Ana Menü": "Main menu", "Ana menü": "Main menu", "Oyna": "Play", "OYUNA BAŞLA": "PLAY NOW", "Oyuna Başla": "PLAY NOW", "Oyuna başla": "PLAY NOW", "Devam Et": "Continue", "Devam et": "Continue", "Yeni Oyun": "New game", "Sonraki Fotoğraf": "Next photo", "Sonraki fotoğraf": "Next photo", "Parça sayısını seç": "Choose piece count", "Ülkeni seç": "Choose a country", "Ülke seç": "Choose a country", "Fotoğraf seç": "Choose a photo", "Fotoğrafını seç": "Choose a photo", "Orijinal fotoğraf": "Original photo", "Orijinal Fotoğraf": "Original photo", "Ülkeler": "Countries", "Sanat Şaheserleri": "Art Masterpieces", "Hayvanlar": "Animals", "Arabalar": "Cars", "Oyun Dünyası": "Game Worlds", "Oyunlar": "Games", "Futbol": "Football", "Uzay": "Space", "Fantastik Dünya": "Fantasy Worlds", "Fantastik Dünyalar": "Fantasy Worlds", "Mimari": "Architecture", "Türkiye": "Türkiye", "İtalya": "Italy", "Fransa": "France", "Japonya": "Japan", "İsviçre": "Switzerland", "Yunanistan": "Greece", "🏆 İlk rekor": "🏆 First record", "🏆 İki yeni rekor": "🏆 Two new records", "🏆 Yeni süre rekoru": "🏆 New time record", "🏆 Yeni hamle rekoru": "🏆 New move record", "İstanbul": "Istanbul", "Kapadokya": "Cappadocia", "Pokut Yaylası": "Pokut Plateau", "Alaçatı": "Alacati", "Venedik": "Venice", "Kolezyum": "Colosseum", "Toskana": "Tuscany", "Como Gölü": "Lake Como", "Eyfel Kulesi": "Eiffel Tower", "Lavanta Tarlaları": "Lavender Fields", "Fuji Dağı": "Mount Fuji", "Bambu Ormanı": "Bamboo Forest", "Kiraz Çiçekleri": "Cherry Blossoms", "Brienz Gölü": "Lake Brienz", "Mikonos": "Mykonos", "Akropolis": "Acropolis", "Navagio Plajı": "Navagio Beach", "Roma": "Rome", "Normandiya": "Normandy", "Luzern": "Lucerne", "Atina": "Athens", "Zakintos": "Zakynthos", "Hindistan": "India", "Barselona": "Barcelona", "İspanya": "Spain", "Bavyera": "Bavaria", "Almanya": "Germany", "Moskova": "Moscow", "Rusya": "Russia", "Ürdün": "Jordan", "Pekin": "Beijing", "Çin": "China", "Kamboçya": "Cambodia", "Londra": "London", "İngiltere": "England", "Vahşi kovalamaca": "Wild Chase", "Geceye haykırış": "Cry into the Night", "Buzulların yalnızlığı": "Glacial Solitude", "Su savaşı": "Water Battle", "Yaramaz misafir": "Mischievous Guest", "Sonbahar macerası": "Autumn Adventure", "Kamp hırsızı": "Camp Thief", "Hüzünlü veda": "Sad Farewell", "Yağmurun huzuru": "Peaceful Rain", "Savananın nöbetçisi": "Guardian of the Savanna", "Sahil Yarışı": "Coastal Race", "Vahşi Macera": "Wild Adventure", "Göl Kenarında Kamp": "Lakeside Camping", "Özgürlük Yolu": "Road to Freedom", "Zaman Yolculuğu": "Time Travel", "Tozlu Zafer": "Dusty Victory", "Nostaljik Yolculuk": "Nostalgic Journey", "Neon Gecesi": "Neon Night", "Kuzey Işıkları": "Northern Lights", "Akdeniz Rüyası": "Mediterranean Dream", "Şehir Macerası": "City Adventure", "Neon Dünyası": "Neon World", "Taktik Operasyon": "Tactical Operation", "Vahşi Batı": "Wild West", "Son Dakika Golü": "Last-Minute Goal", "Cephede Mücadele": "Frontline Battle", "Küp Dünyası": "Cube World", "Terk Edilmiş Şehir": "Abandoned City", "Kayıp Hazine": "Lost Treasure", "Mitolojik Savaşçı": "Mythical Warrior", "Yağmur Altında Röveşata": "Bicycle Kick in the Rain", "Şampiyonluk Kutlaması": "Championship Celebration", "Mahalle Futbolu": "Street Football", "Brezilya Sahilinde Futbol": "Brazilian Beach Football", "Son Dakika Penaltısı": "Last-Minute Penalty", "Efsanevi Kaleci Kurtarışı": "Legendary Goalkeeper Save", "Meşalelerle Dolu Tribünler": "Flare-Lit Stands", "Nostaljik Futbol Karşılaşması": "Classic Football Match", "Dünya Şampiyonluğu Sevinci": "World Championship Joy", "Karlar Altında Derbi": "Snowy Derby", "Satürn’ün Halkaları": "Rings of Saturn", "Mars Kolonisi": "Mars Colony", "Kara Deliğe Yolculuk": "Journey to a Black Hole", "Ay’dan Dünya": "Earth from the Moon", "Yıldızların Doğuşu": "Birth of Stars", "Kristal Vadisi": "Crystal Valley", "Uzay İstasyonu": "Space Station", "Meteor Yağmuru": "Meteor Shower", "Buz Gezegeninde Keşif": "Ice Planet Exploration", "Galaksilerin Çarpışması": "Colliding Galaxies", "Ejderhaların Krallığı": "Kingdom of Dragons", "Uçan Adalar": "Floating Islands", "Elf Şehri": "Elven City", "Karanlık Kale": "Dark Castle", "Peri Vadisi": "Fairy Valley", "Kristal Saray": "Crystal Palace", "Kayıp Büyücü Şehri": "Lost City of Wizards", "Deniz Krallığı": "Sea Kingdom", "Büyülü Kütüphane": "Enchanted Library", "Anka Kuşu": "Phoenix", "Fatih’in İstanbul’a Girişi": "Entry of Mehmed II into Constantinople", "Kana Düğünü": "The Wedding at Cana", "Yıldızlı Gece": "The Starry Night", "İnci Küpeli Kız": "Girl with a Pearl Earring", "Kaplumbağa Terbiyecisi": "The Tortoise Trainer", "Karda Avcılar": "Hunters in the Snow", "Gece Devriyesi": "The Night Watch", "Atina Okulu": "The School of Athens", "Venedik Büyük Kanalı": "Grand Canal of Venice", "Dolmabahçe Sarayı": "Dolmabahce Palace", "Tac Mahal": "Taj Mahal", "Elhamra Sarayı": "Alhambra Palace", "Neuschwanstein Şatosu": "Neuschwanstein Castle", "Aziz Vasil Katedrali": "Saint Basil’s Cathedral", "Petra Antik Kenti": "Ancient City of Petra", "Yasak Şehir": "Forbidden City", "Westminster Sarayı": "Palace of Westminster"};
  const t = value => en && typeof value === "string" ? (dictionary[value] || value.split(", ").map(x => dictionary[x] || x).join(", ")) : value;
  const word = (tr, english) => en ? english : tr;
  document.documentElement.lang = language;
  function translateStatic() {
    if (!en) return;
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const n = walker.currentNode;
      if (n.parentElement.closest("script,style")) continue;
      const value = n.nodeValue.trim();
      if (dictionary[value]) n.nodeValue = n.nodeValue.replace(value, dictionary[value]);
    }
    document.querySelectorAll("[aria-label],[alt],[title]").forEach(el => {
      for (const attr of ["aria-label","alt","title"]) if (el.hasAttribute(attr)) el.setAttribute(attr,t(el.getAttribute(attr)));
    });
  }
  const PIECE_COUNTS = [9, 16, 25, 36, 64, 100, 144, 196, 256];

  let countries = [];
  const categoryNames = [["art",t("Sanat Şaheserleri")],["animals",t("Hayvanlar")],["cars",t("Arabalar")],["games",t("Oyun Dünyası")],["football",t("Futbol")],["space",t("Uzay")],["fantasy",t("Fantastik Dünya")],["architecture",t("Mimari")]];
  let progressKey = "bloom.v2.photoProgress";
  let progress = readStorage(progressKey, {}) || {};
  const unlocked = (group, index) => index <= (Number(progress[group.id]) || 0);
  let recordsKey = "bloom.v3.records";
  let records = readStorage(recordsKey, {}) || {};
  const recordKey = (group, photo, pieces) => JSON.stringify([group.id, photo.id, pieces]);
  function completionPercent(groups) {
    const total = groups.reduce((sum, g) => sum + (g.photos?.length || 0), 0);
    const done = groups.reduce((sum, g) => sum + Math.min(g.photos?.length || 0, Math.max(0, Number(progress[g.id]) || 0)), 0);
    return total ? Math.floor(100 * done / total) : 0;
  }
  let advancedKey = "bloom.v2.advancedUnlocked";
  let advanced = readStorage(advancedKey, {}) || {};
  const photoKey = (country, photo) => `${country.id}/${photo.id}`;
  const advancedOpen = () => !!(activeCountry && activePhoto && advanced[photoKey(activeCountry, activePhoto)]);
  function unlockAdvanced() {
    if (activePieces === 64 && activeCountry && activePhoto) {
      advanced[photoKey(activeCountry, activePhoto)] = true;
      writeStorage(advancedKey, advanced);
    }
  }
  const isCategory = group => categoryNames.some(([id]) => id === group?.id);
  const categoryScreen = document.createElement("section");
  categoryScreen.id = "categories";
  categoryScreen.className = "screen";
  categoryScreen.hidden = true;
  categoryScreen.innerHTML = '<header class="topbar"><button type="button" class="icon-button" data-back="home" aria-label=t("Geri")>‹</button><h1>Kategorini seç</h1></header><div id="category-grid" class="country-grid"></div>';
  $("app").appendChild(categoryScreen);

  let activeCountry = null;
  let activePhoto = null;
  let activePieces = 9;
  let activeScreen = "splash";
  let gameSession = null;
  let gameCompleted = false;
  let gameLoading = false;
  let completionTimer = null;
  let confettiTimer = null;
  let pendingConfirmation = null;
  let unlimitedHelp = false;
  let moves = 0, hints = 2, previews = 2, elapsed = 0, clockStart = null;
  const stats = document.createElement("div");
  stats.style.cssText = "display:flex;justify-content:center;align-items:center;gap:6px;white-space:nowrap;line-height:20px;margin:1px 0 0;color:#214364;font-variant-numeric:tabular-nums";
  const timeBadge = document.createElement("span");
  const moveBadge = document.createElement("span");
  for (const badge of [timeBadge, moveBadge]) {
    badge.style.cssText = "display:inline-flex;align-items:center;justify-content:center;gap:4px;background:#fff4de;border:1px solid #fff;border-radius:8px;box-shadow:0 2px 0 #d4b67d;padding:0 5px;font-size:clamp(12px,3.8vw,16px);font-weight:900;line-height:20px";
    stats.append(badge);
  }
  const heading = $("game-location");
  heading.after(stats);
  const header = heading.parentElement;
  const titleWrap = document.createElement("div");
  header.insertBefore(titleWrap, heading);
  titleWrap.append(heading, stats);
  titleWrap.style.cssText = "min-width:0;display:flex;flex-direction:column;justify-content:center;gap:0";
  heading.style.cssText = "font-size:clamp(15px,4vw,19px);line-height:22px;margin:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis";
  header.style.marginBottom = "0px";
  header.style.gridTemplateColumns = "48px minmax(0,1fr) 48px";
  const undoButton = document.createElement("button");
  undoButton.type = "button";
  undoButton.className = "icon-button";
  undoButton.textContent = "↶";
  undoButton.setAttribute("aria-label", t("Son hamleyi geri al"));
  undoButton.style.gridColumn = "3";
  undoButton.disabled = true;
  // Replace the existing empty header spacer if present.
  const spacer = [...header.children].find(el => el !== titleWrap && el.id !== "game-back" && !el.textContent.trim() && !el.querySelector("button"));
  if (spacer) spacer.replaceWith(undoButton); else header.append(undoButton);
  undoButton.addEventListener("click", () => {
    if (!gameLoading && !gameCompleted) gameSession?.undo?.();
    refreshStats();
  });
  const result = document.createElement("p");
  result.style.cssText = "text-align:center;font-weight:900;color:#214364;background:#fff4de;border:2px solid white;border-radius:12px;box-shadow:0 3px 0 #d4b67d;padding:8px;font-size:clamp(13px,3.7vw,16px);font-variant-numeric:tabular-nums";
  $("complete-actions").querySelector("h2").after(result);
  const difficulty = document.querySelector(".difficulty-grid");
  for (const n of PIECE_COUNTS.slice(5)) {
    const button = document.createElement("button");
    button.type = "button"; button.dataset.pieces = n;
    button.textContent = `${n} ${word("parça","pieces")}`; difficulty.append(button);
  }
  const advancedColors = {100:["#c34d60","#f2a4b0"],144:["#16877d","#8ddbd0"],196:["#5262bf","#aeb9f4"],256:["#946525","#e5c18b"]};
  const lockNote = document.createElement("p");
  lockNote.style.cssText = "text-align:center;font-size:13px;font-weight:700;margin:8px 0;color:#214364";
  difficulty.after(lockNote);
  function refreshDifficulty() {
    const open = advancedOpen();
    difficulty.querySelectorAll("[data-pieces]").forEach(button => {
      const n = Number(button.dataset.pieces);
      button.hidden = classicMode && n > 64;
      const rec = activeCountry && activePhoto && records[recordKey(activeCountry, activePhoto, n)];
      const locked = n > 64 && !open;
      button.textContent = `${locked ? "🔒 " : ""}${n} ${word("parça","pieces")}`;
      if (rec && !locked) {
        const detail = document.createElement("small");
        detail.style.cssText = "display:block;font-size:10px;line-height:1.2;white-space:normal";
        detail.textContent = `⏱ ${formatTime(rec.time)} · ${rec.moves} ${word("hamle","moves")}`;
        button.append(detail);
      }
      if (n <= 64) return;
      const [ink, edge] = advancedColors[n];
      button.style.color = ink;
      button.style.borderColor = edge;
      button.style.opacity = "1";
      button.disabled = !open;
      button.setAttribute("aria-label", `${n} ${word("parça","pieces")}${open ? "" : word(", kilitli",", locked")}`);
    });
    lockNote.hidden = classicMode || open;
    lockNote.textContent = t("İleri seviyeler için bu fotoğrafı 64 parçada tamamla.");
  }
  function totalTime() { return elapsed + (clockStart === null ? 0 : performance.now() - clockStart); }
  function formatTime(ms) { const s = Math.floor(ms / 1000); return `${String(Math.floor(s/60)).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`; }
  function refreshStats() {
    undoButton.disabled = gameLoading || gameCompleted || !gameSession?.canUndo?.();
    undoButton.style.opacity = undoButton.disabled ? "0.45" : "1";
    timeBadge.textContent = `⏱ ${formatTime(totalTime())}`;
    moveBadge.textContent = `↔ ${moves} ${word("hamle","moves")}`;
    $("shuffle-button").textContent = `${word("İpucu","Hint")} (${unlimitedHelp ? "∞" : hints + "/2"})`;
    $("shuffle-button").disabled = !gameSession || gameLoading || gameCompleted;
    $("preview-button").textContent = `${word("Fotoğraf","Photo")} (${unlimitedHelp ? "∞" : previews + "/2"})`;
  }
  function pauseClock() { elapsed = totalTime(); clockStart = null; }
  function resumeClock() { if (!store.open && !document.getElementById("bloom-tutorial-title")?.closest("dialog")?.open && clockStart === null && !document.hidden && activeScreen === "game" && !gameCompleted && gameSession) clockStart = performance.now(); }
  setInterval(() => { if (activeScreen === "game") refreshStats(); }, 250);


  /* LOCAL STORAGE */

  function readStorage(key, fallback = null) {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(
        key,
        JSON.stringify(value)
      );
      return true;
    } catch {
      return false;
    }
  }

  function removeStorage(key) {
    try {
      localStorage.removeItem(key);
    } catch {}
  }

  const storedSettings = readStorage(
    SETTINGS_KEY,
    {}
  ) || {};

  let settings = {
    sound: storedSettings.sound !== false,
    music: storedSettings.music !== false,
    haptics: storedSettings.haptics !== false
  };

  /* AUDIO */

  function playHaptic(name) {
    if (!settings.haptics || document.hidden || !["correct", "complete"].includes(name)) return;
    try {
      const cap = window.Capacitor;
      if (!cap?.isNativePlatform?.() || !cap.isPluginAvailable?.("Haptics")) return;
      const plugin = cap.Plugins?.Haptics;
      if (!plugin) return;
      const task = name === "complete"
        ? plugin.notification({ type: "SUCCESS" })
        : plugin.impact({ style: "LIGHT" });
      Promise.resolve(task).catch(() => {});
    } catch {}
  }

  function playSound(name) {
    playHaptic(name);
    if (!settings.sound) return;
    try {
      window.BloomAudio?.play(name);
    } catch {}
  }

  function applyAudioSettings() {
    try {
      window.BloomAudio?.configure({
        sound: settings.sound,
        music: settings.music
      });
    } catch {}
  }

  function unlockAudio() {
    try {
      window.BloomAudio?.unlock();
    } catch {}
  }

  document.addEventListener(
    "pointerdown",
    unlockAudio,
    { passive: true }
  );

  document.addEventListener("click", event => {
    const button = event.target.closest("button");

    if (
      button &&
      !button.disabled &&
      !button.classList.contains("puzzle-tile")
    ) {
      playSound("button");
    }
  });

  /* SCREEN MANAGEMENT */

  function showScreen(name) {
    document.querySelectorAll(".screen")
      .forEach(screen => {
        screen.hidden = screen.id !== name;
      });

    activeScreen = name;

    window.scrollTo(0, 0);

    if (name === "home") {
      updateHome();
    }
  }

  let classicMode = false;
  const classicToggle = document.createElement("button");
  classicToggle.type = "button";
  classicToggle.className = "button secondary";
  $("start-button").after(classicToggle);
  const modeDialog = document.createElement("dialog");
  modeDialog.className = "modal";
  modeDialog.style.textAlign = "center";
  const modeTitle = document.createElement("h2");
  modeDialog.append(modeTitle);
  for (const [label, action] of [[word("Devam et","Continue"), resumeGame], [word("Yeni oyun","New game"), requestNewGame], [word("Vazgeç","Cancel"), null]]) {
    const button = document.createElement("button");
    button.type = "button"; button.className = "button " + (action === resumeGame ? "primary" : "secondary");
    button.style.marginTop = "14px"; button.textContent = label;
    button.onclick = () => { modeDialog.close(); if (action) action(); };
    modeDialog.append(button);
  }
  document.body.append(modeDialog);
  function configureMode(classic, personal = false) {
    classicMode = classic;
    const suffix = (classicMode ? ".classic" : "") + (personal ? ".personal" : "");
    SAVE_KEY = "bloom.v2.game" + suffix;
    progressKey = "bloom.v2.photoProgress" + suffix; progress = readStorage(progressKey,{}) || {};
    recordsKey = "bloom.v3.records" + suffix; records = readStorage(recordsKey,{}) || {};
    advancedKey = "bloom.v2.advancedUnlocked" + suffix; advanced = readStorage(advancedKey,{}) || {};
    tutorialKey = "bloom.v3.tutorialSeen" + suffix;
  }
  function selectMode(classic) {
    configureMode(classic);
    if (getSavedGame()) {
      modeTitle.textContent = classic ? word("Klasik Puzzle","Classic Puzzle") : "BLOOM Puzzle";
      modeDialog.showModal();
    } else openCategories();
  }
  classicToggle.onclick = () => selectMode(true);
  function updateHome() {
    classicToggle.textContent = word("KLASİK PUZZLE","CLASSIC PUZZLE");
    $("start-button").textContent = "BLOOM PUZZLE";
    $("start-button").hidden = false;
    $("resume-button").hidden = true;
    $("new-game-button").hidden = true;
  }

  /* BLOOM 5.5 — Collection */
  const collectionButton = document.createElement('button');
  collectionButton.type = 'button'; collectionButton.className = 'button secondary';
  collectionButton.textContent = word('🏆 KOLEKSİYONUM','🏆 MY COLLECTION');
  classicToggle.after(collectionButton);
  classicToggle.id = "bloom-classic-home";
  collectionButton.id = "bloom-collection-home";
  const homeColors = document.createElement("style");
  homeColors.textContent = `
    #bloom-classic-home, #bloom-collection-home {
      color: white !important;
      text-shadow: 0 2px 3px #0005;
    }
    #bloom-classic-home {
      background: linear-gradient(180deg,#36d9f5,#0874ce) !important;
      border-color: #b8f3ff !important;
      box-shadow: 0 5px 0 #075a9d !important;
    }
    #bloom-collection-home {
      background: linear-gradient(180deg,#e18af4,#8735bc) !important;
      border-color: #f5d0ff !important;
      box-shadow: 0 5px 0 #64248e !important;
    }
    #bloom-classic-home:active:not(:disabled), #bloom-collection-home:active:not(:disabled) {
      transform: translateY(3px); box-shadow: none !important;
    }
  `;
  document.head.append(homeColors);

  const collection = document.createElement('section');
  collection.id = 'collection'; collection.className = 'screen'; collection.hidden = true;
  collection.innerHTML = `<header class="topbar"><button type="button" class="icon-button" id="collection-back">‹</button><h1>${word('Koleksiyonum','My collection')}</h1></header><div class="collection-summary" id="collection-summary"></div><div class="collection-filters" id="collection-filters"></div><div class="photo-grid" id="collection-grid"></div>`;
  $('app').append(collection);
  const collectionDetail = document.createElement('dialog');
  collectionDetail.className = 'modal bloom-collection-detail'; document.body.append(collectionDetail);
  const collectionStyle = document.createElement('style');
  collectionStyle.textContent = `.collection-summary{background:#fff4de;border:2px solid white;border-radius:16px;padding:12px;margin:10px 0;color:#214364;font-weight:800;text-align:center}.collection-summary progress{display:block;width:100%;height:14px;margin-top:8px;accent-color:#70b52c}.collection-filters{display:flex;gap:6px;margin:12px 0;justify-content:center;flex-wrap:wrap}.collection-filters button{padding:8px;border-radius:12px;border:2px solid white;background:#fff4de;color:#214364;font-weight:800}.collection-filters button[aria-pressed=true]{background:#65b51f;color:white}.bloom-collection-detail{width:min(92vw,520px);max-height:88dvh;overflow:auto;background:#fff4de;color:#214364;border:3px solid white;border-radius:20px;padding:14px;text-align:center;box-sizing:border-box}.bloom-collection-detail img{width:100%;max-height:45dvh;object-fit:contain;border-radius:12px}.bloom-collection-detail button{margin:6px 0;width:100%}.collection-record{background:white;border-radius:12px;padding:8px;margin:8px 0}.collection-full{max-height:80dvh!important;object-fit:contain!important}`;
  document.head.append(collectionStyle);
  let collectionFilter = 'all';
  function collectionEntries(group, photo, index, classic) {
    const suffix = (classic ? '.classic' : '') + (group.personal ? '.personal' : '');
    const rec = readStorage('bloom.v3.records'+suffix,{}) || {};
    const prog = readStorage('bloom.v2.photoProgress'+suffix,{}) || {};
    const levels = PIECE_COUNTS.filter(n => !classic || n<=64).flatMap(n => {
      const r = rec[recordKey(group,photo,n)]; return r ? [{n,r}] : [];
    });
    return {classic,levels,done:levels.length>0 || index < (Number(prog[group.id])||0)};
  }
  function collectionReplay(group,photo,classic,n) {
    if (classic && !window.BloomClassic) { showNotice(word('Klasik Puzzle','Classic Puzzle'),word('Oyun henüz hazır değil.','Game is not ready yet.')); return; }
    configureMode(classic, !!group.personal);
    const launch = () => { removeStorage(SAVE_KEY); activeCountry=group; activePhoto=photo; $('selected-photo').src=photo.image; refreshDifficulty(); showScreen('difficulty'); if(n) startGame(n); };
    if(getSavedGame()) showConfirmation(t('Yeni oyun başlatılsın mı?'),t('Yarım kalan puzzle silinecek. Yeni bir oyuna başlamak istediğinizden emin misiniz?'),t('Yeni oyun'),launch);
    else launch();
  }
  function showCollectionPhoto(group,photo,entries) {
    collectionDetail.replaceChildren();
    const title=document.createElement('h2'); title.textContent=t(photo.title);
    const image=document.createElement('img'); image.src=photo.image; image.alt=t(photo.title);
    const full=document.createElement('button'); full.type='button'; full.className='button secondary'; full.textContent=word('Tam ekran fotoğraf','Full screen photo');
    full.onclick=()=>{ const d=document.createElement('dialog'); d.className='bloom-collection-detail'; d.style.width='96vw'; const im=image.cloneNode(); im.className='collection-full'; const b=document.createElement('button'); b.textContent=t('Kapat'); b.className='button secondary'; b.onclick=()=>d.close(); d.append(im,b); document.body.append(d); d.addEventListener('close',()=>d.remove(),{once:true}); d.showModal(); };
    collectionDetail.append(title,image,full);
    for(const entry of entries.filter(e=>e.done)) {
      const section=document.createElement('div'); section.className='collection-record';
      const h=document.createElement('h3'); h.textContent=entry.classic?word('Klasik Puzzle','Classic Puzzle'):'BLOOM Puzzle'; section.append(h);
      for(const {n,r} of entry.levels) { const p=document.createElement('p'); p.textContent=`${n} ${word('parça','pieces')} · ⏱ ${formatTime(r.time)} · ↔ ${r.moves} ${word('hamle','moves')}`; section.append(p); }
      if(!entry.levels.length){const p=document.createElement('p');p.textContent=word('Tamamlandı · Rekor kaydı yok','Completed · No record available');section.append(p);}
      const replay=document.createElement('button'); replay.type='button'; replay.className='button primary'; replay.textContent=word('Tekrar oyna','Play again'); replay.onclick=()=>{collectionDetail.close();collectionReplay(group,photo,entry.classic);};section.append(replay);collectionDetail.append(section);
    }
    const close=document.createElement('button');close.type='button';close.className='button secondary';close.textContent=t('Kapat');close.onclick=()=>collectionDetail.close();collectionDetail.append(close);collectionDetail.showModal();
  }
  function renderCollection(){
    const grid=$('collection-grid');grid.replaceChildren();const filters=$('collection-filters');filters.replaceChildren();
    for(const [id,label] of [['all',word('Tümü','All')],['bloom','BLOOM'],['classic',word('Klasik','Classic')]]){const b=document.createElement('button');b.type='button';b.textContent=label;b.setAttribute('aria-pressed',String(collectionFilter===id));b.onclick=()=>{collectionFilter=id;renderCollection();};filters.append(b);}
    let total=0,done=0;
    for(const group of [...countries,...personalGroups]) group.photos.forEach((photo,index)=>{total++;const entries=[false,true].filter(c=>collectionFilter==='all'||(collectionFilter==='classic')===c).map(c=>collectionEntries(group,photo,index,c));if(!entries.some(e=>e.done))return;done++;grid.append(createCard('photo-card',photo.thumbnail||photo.image,t(photo.title),()=>showCollectionPhoto(group,photo,entries)));});
    const summary=$('collection-summary');summary.replaceChildren(document.createTextNode(`${done} / ${total} ${word('fotoğraf','photos')} · ${total?Math.floor(done*100/total):0}%`));const bar=document.createElement('progress');bar.max=total||1;bar.value=done;summary.append(bar);
    if(!done){const p=document.createElement('p');p.style.cssText='grid-column:1/-1;text-align:center;color:#214364;padding:20px';p.textContent=word('İlk puzzle’ını tamamla ve koleksiyonunu oluştur!','Complete your first puzzle to start your collection!');grid.append(p);}
  }
  collectionButton.onclick=()=>{renderCollection();showScreen('collection');};
  $('collection-back').onclick=()=>showScreen('home');

  /* BLOOM 5.6 — personal photos */
  const personalGroups = [];
  const personalButton = document.createElement('button');
  personalButton.type='button'; personalButton.className='button secondary'; personalButton.id='bloom-personal-home'; personalButton.textContent=word('📷 KENDİ FOTOĞRAFIM','📷 MY PHOTO'); collectionButton.after(personalButton);
  homeColors.textContent += `#bloom-personal-home{background:linear-gradient(#ffb44d,#e66a18)!important;color:white!important;border-color:#ffe0a5!important;box-shadow:0 5px #b84b10!important;text-shadow:0 2px 3px #0005} #home #bloom-personal-home,#home #bloom-collection-home,#home #bloom-classic-home,#home #start-button{min-height:48px;padding-block:10px;font-size:clamp(16px,5vw,24px)}`;
  const personalScreen=document.createElement('section'); personalScreen.id='personal'; personalScreen.className='screen'; personalScreen.hidden=true;
  personalScreen.innerHTML=`<header class="topbar"><button type="button" class="icon-button" id="personal-back">‹</button><h1>${word('Kendi fotoğrafım','My photo')}</h1></header><button type="button" class="button primary" id="personal-add">${word('Fotoğraf seç','Choose photo')}</button><input type="file" accept="image/*" id="personal-file" hidden><div id="personal-saves"></div><div class="photo-grid" id="personal-grid"></div>`;
  $('app').append(personalScreen);
  const personalDialog=document.createElement('dialog'); personalDialog.className='bloom-collection-detail'; document.body.append(personalDialog);
  let personalDB;
  function openPersonalDB(){return new Promise((resolve,reject)=>{const req=indexedDB.open('bloom.personal.photos',1);req.onupgradeneeded=()=>req.result.createObjectStore('photos',{keyPath:'id'});req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});}
  function personalRequest(mode,action){return new Promise((resolve,reject)=>{const tx=personalDB.transaction('photos',mode);const req=action(tx.objectStore('photos'));tx.oncomplete=()=>resolve(req.result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);});}
  function addPersonalGroup(row){const image=row.data || URL.createObjectURL(row.blob);const title=word('Kişisel fotoğraf','Personal photo');const photo={id:row.id,title,image};personalGroups.push({id:'personal-'+row.id,name:title,photos:[photo],personal:true});}
  async function loadPersonal(){personalDB=await openPersonalDB();for(const row of await personalRequest('readonly',s=>s.getAll()))addPersonalGroup(row);}
  function personalMode(classic){configureMode(classic,true);}
  function personalLaunch(group,classic){if(classic&&!window.BloomClassic)return showNotice(word('Klasik Puzzle','Classic Puzzle'),word('Oyun henüz hazır değil.','Game is not ready yet.'));personalMode(classic);const launch=()=>{activeCountry=group;selectPhoto(group.photos[0]);};if(getSavedGame())showConfirmation(t('Yeni oyun başlatılsın mı?'),t('Yarım kalan puzzle silinecek. Yeni bir oyuna başlamak istediğinizden emin misiniz?'),t('Yeni oyun'),launch);else launch();}
  function personalChoose(group){personalDialog.replaceChildren();const im=document.createElement('img');im.src=group.photos[0].image;personalDialog.append(im);for(const classic of [false,true]){const b=document.createElement('button');b.className='button primary';b.textContent=classic?word('Klasik Puzzle','Classic Puzzle'):'BLOOM Puzzle';b.onclick=()=>{personalDialog.close();personalLaunch(group,classic);};personalDialog.append(b);}const close=document.createElement('button');close.className='button secondary';close.textContent=t('Kapat');close.onclick=()=>personalDialog.close();personalDialog.append(close);personalDialog.showModal();}
  function openPersonal(){const grid=$('personal-grid');grid.replaceChildren();const saves=$('personal-saves');saves.replaceChildren();for(const classic of [false,true]){if(readStorage('bloom.v2.game'+(classic?'.classic':'')+'.personal')){const b=document.createElement('button');b.className='button secondary';b.textContent=word('Devam et: ','Continue: ')+(classic?word('Klasik','Classic'):'BLOOM');b.onclick=()=>{personalMode(classic);resumeGame();};saves.append(b);}}for(const group of personalGroups)grid.append(createCard('photo-card',group.photos[0].image,group.name,()=>personalChoose(group)));showScreen('personal');}
  personalButton.onclick=openPersonal;$('personal-back').onclick=()=>showScreen('home');$('personal-add').onclick=()=>$('personal-file').click();
  $('personal-file').onchange=async()=>{const input=$('personal-file'),file=input.files[0];input.value='';if(!file)return;const url=URL.createObjectURL(file);try{const img=new Image();img.src=url;await img.decode();const canvas=document.createElement('canvas');canvas.width=canvas.height=1024;const ctx=canvas.getContext('2d');const side=Math.min(img.naturalWidth,img.naturalHeight);const slider=document.createElement('input');slider.type='range';slider.min=0;slider.max=100;slider.value=50;slider.style.width='100%';const draw=()=>{const p=Number(slider.value)/100;ctx.fillStyle='white';ctx.fillRect(0,0,1024,1024);ctx.drawImage(img,(img.naturalWidth-side)*p,(img.naturalHeight-side)*p,side,side,0,0,1024,1024);};draw();slider.oninput=draw;canvas.style.cssText='width:100%;max-height:45dvh;object-fit:contain';personalDialog.replaceChildren(canvas,slider);const save=document.createElement('button');save.className='button primary';save.textContent=word('Fotoğrafı kullan','Use photo');save.onclick=async()=>{save.disabled=true;try{const data=canvas.toDataURL('image/jpeg',.85);if(!data.startsWith('data:image/'))throw Error('image');const row={id:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2),data};await personalRequest('readwrite',s=>s.put(row));addPersonalGroup(row);personalDialog.close();openPersonal();personalChoose(personalGroups[personalGroups.length-1]);}catch(e){save.disabled=false;console.error('Personal photo save',e);showNotice(word('Fotoğraf kaydedilemedi','Could not save photo'),word('Kayıt hatası: ','Save error: ')+(e?.name||'Error')+' · '+(e?.message||''));}};const cancel=document.createElement('button');cancel.className='button secondary';cancel.textContent=t('Vazgeç');cancel.onclick=()=>personalDialog.close();personalDialog.append(save,cancel);personalDialog.addEventListener('close',()=>URL.revokeObjectURL(url),{once:true});personalDialog.showModal();}catch(e){URL.revokeObjectURL(url);showNotice(t('Fotoğraf yüklenemedi'),t('Lütfen fotoğrafı tekrar seç.'));}};

  /* COUNTRY DATA */

  async function loadCountries() {
    const response = await fetch(
      "countries.json",
      { cache: "no-cache" }
    );

    if (!response.ok) {
      throw new Error(
        "Ülke koleksiyonu yüklenemedi."
      );
    }

    const data = await response.json();

    if (!Array.isArray(data.countries)) {
      throw new Error(
        "Ülke koleksiyonu geçersiz."
      );
    }

    countries = data.countries.filter(group => group.id !== "ataturk" && group.photos?.length);
  }

  function createCard(
    className,
    image,
    title,
    onClick
  ) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = className;

    const img = document.createElement("img");
    img.src = image;
    img.alt = title;
    img.loading = "lazy";
    img.decoding = "async";

    img.addEventListener("error", () => {
      img.hidden = true;
      button.style.minHeight = "100px";
    });

    const label = document.createElement("span");
    label.className = "card-title";
    label.textContent = title;

    button.append(img, label);
    button.addEventListener("click", onClick);

    return button;
  }

  /* COUNTRY SELECTION */

  function renderCountries() {
    const grid = $("country-grid");
    grid.replaceChildren();

    countries.filter(country => !isCategory(country)).forEach(country => {
      const card = createCard(
        "country-card",
        country.cover,
        `${country.flag || ""} ${t(country.name)} · %${completionPercent([country])}`.trim(),
        () => selectCountry(country)
      );

      grid.appendChild(card);
    });
  }

  function openCategories() {
    const grid = $("category-grid");
    grid.replaceChildren();
    const first = countries.find(group => !isCategory(group));
    if (first) grid.appendChild(createCard("country-card", first.cover, `${t("Ülkeler")} · %${completionPercent(countries.filter(g => !isCategory(g)))}`, openCountries));
    for (const [id, name] of categoryNames) {
      const group = countries.find(item => item.id === id);
      if (group?.photos?.length) {
        grid.appendChild(createCard("country-card", group.cover || group.photos[0].image, `${name} · %${completionPercent([group])}`, () => selectCountry(group)));
      }
    }
    showScreen("categories");
  }

  function openCountries() {
    renderCountries();
    showScreen("countries");
  }

  function selectCountry(country) {
    activeCountry = country;
    renderPhotos();
    showScreen("photos");
  }

  /* PHOTO SELECTION */

  function renderPhotos() {
    if (!activeCountry) return;

    $("country-title").textContent =
      `${activeCountry.flag || ""} ${t(activeCountry.name)} · %${completionPercent([activeCountry])}`.trim();

    const grid = $("photo-grid");
    grid.replaceChildren();

    activeCountry.photos.forEach((photo, index) => {
      const card = createCard(
        "photo-card",
        photo.thumbnail || photo.image,
        (unlocked(activeCountry, index) ? (index < (Number(progress[activeCountry.id]) || 0) ? "✓ " : "") : "🔒 ") + t(photo.title),
        () => selectPhoto(photo)
      );

      if (!unlocked(activeCountry, index)) { card.disabled = true; card.style.opacity = "0.65"; card.style.filter = "grayscale(0.65)"; }
      grid.appendChild(card);
    });
  }

  function selectPhoto(photo) {
    if (!unlocked(activeCountry, activeCountry.photos.indexOf(photo))) return;
    activePhoto = photo;

    $("selected-photo").src = photo.image;
    $("selected-photo").alt = t(photo.title);

    refreshDifficulty();
    showScreen("difficulty");
  }

  /* SAVED GAME */

  function getSavedGame() {
    const saved = readStorage(SAVE_KEY);

    if (!saved) return null;

    const country = [...countries,...personalGroups].find(
      item => item.id === saved.countryId
    );

    const photo = country?.photos.find(
      item => item.id === saved.photoId
    );

    const validPieces =
      PIECE_COUNTS.includes(saved.pieces);

    const order = saved.order;

    const validOrder =
      Array.isArray(order) &&
      order.length === saved.pieces &&
      new Set(order).size === saved.pieces &&
      order.every(
        value =>
          Number.isInteger(value) &&
          value >= 0 &&
          value < saved.pieces
      );

    if (
      !country ||
      !photo ||
      !validPieces ||
      !validOrder
    ) {
      removeStorage(SAVE_KEY);
      return null;
    }

    const alreadySolved = order.every(
      (value, index) => value === index
    );

    if (alreadySolved) {
      removeStorage(SAVE_KEY);
      return null;
    }

    return saved;
  }

  function saveGame(order) {
    if (
      gameCompleted ||
      !activeCountry ||
      !activePhoto ||
      !Array.isArray(order) || order.every((id, slot) => id === slot)
    ) {
      return;
    }

    writeStorage(SAVE_KEY, {
      version: 2,
      countryId: activeCountry.id,
      photoId: activePhoto.id,
      pieces: activePieces,
      order: [...order],
      bonds: gameSession?.getBonds() || [],
      moves, hints, previews, elapsed: Math.floor(totalTime()),
      updatedAt: Date.now()
    });
  }

  async function resumeGame() {
    if (gameLoading) return;

    const saved = getSavedGame();

    if (!saved) {
      openCategories();
      return;
    }

    activeCountry = [...countries,...personalGroups].find(
      country => country.id === saved.countryId
    );

    activePhoto = activeCountry.photos.find(
      photo => photo.id === saved.photoId
    );

    await startGame(
      saved.pieces,
      saved.order, saved
    );
  }

  /* GAME SESSION */

  function clearEffects() {
    clearTimeout(completionTimer);
    clearTimeout(confettiTimer);

    $("confetti").replaceChildren();
  }

  function destroyGame() {
    pauseClock();
    clearEffects();

    if (gameSession) {
      gameSession.destroy();
      gameSession = null;
    }

    $("puzzle-board").replaceChildren();
    $("puzzle-board").classList.remove(
      "completed"
    );
  }

  async function startGame(
    pieces,
    savedOrder = null, savedStats = null
  ) {
    if (
      gameLoading ||
      !activePhoto ||
      !activeCountry ||
      !PIECE_COUNTS.includes(pieces) || (classicMode && pieces > 64) ||
      (pieces > 64 && !savedOrder && !advancedOpen())
    ) {
      return;
    }

    gameLoading = true;

    const previousScreen = activeScreen;

    try {
      destroyGame();

      activePieces = pieces;
      gameCompleted = false;
      moves = Math.max(0, Number(savedStats?.moves) || 0);
      hints = savedStats?.hints == null ? 2 : Math.max(0, Math.min(2, Number(savedStats.hints) || 0));
      previews = savedStats?.previews == null ? 2 : Math.max(0, Math.min(2, Number(savedStats.previews) || 0));
      elapsed = Math.max(0, Number(savedStats?.elapsed) || 0);
      clockStart = null; refreshStats();

      $("game-location").textContent =
        t(activePhoto.location || activePhoto.title);

      $("original-photo").src =
        activePhoto.image;

      $("game-actions").hidden = false;
      $("complete-actions").hidden = true;
      $("game-back").disabled = true;

      $("preview-button").disabled = true;
      $("shuffle-button").disabled = true;

      showScreen("game");

      gameSession = await (classicMode ? window.BloomClassic : window.BloomPuzzle).start({
        board: $("puzzle-board"),
        image: activePhoto.image,
        pieces: activePieces,
        order: savedOrder,
        bonds: savedStats?.bonds,

        onChange(order, kind) {
          if (kind === "move" || kind === "undo") moves++;
          if (kind === "hint" && !unlimitedHelp) hints = Math.max(0, hints - 1);
          refreshStats();
          if (order.every((id, slot) => id === slot)) {
            unlockAdvanced();
            pauseClock();
            const index = activeCountry.photos.indexOf(activePhoto);
            if (index >= 0 && unlocked(activeCountry, index)) { progress[activeCountry.id] = Math.max(Number(progress[activeCountry.id]) || 0, index + 1); writeStorage(progressKey, progress); }
            removeStorage(SAVE_KEY);
            $("game-back").disabled = true;
          } else saveGame(order);
        },

        onSound(name) {
          playSound(name);
        },

        onComplete() {
          completeGame();
        }
      });

      if (!readStorage(tutorialKey, false)) openTutorial();
      else resumeClock();
      saveGame(gameSession.getOrder());

    } catch (error) {
      console.error(error);

      destroyGame();

      showScreen(previousScreen);

      showNotice(
        t("Fotoğraf yüklenemedi"),
        t("Lütfen fotoğrafı tekrar seç.")
      );

    } finally {
      gameLoading = false;

      $("game-back").disabled = false;
      $("preview-button").disabled = false;
      refreshStats();
    }
  }

  /* LEAVE GAME */

  function leaveGame(target = "home") {
    if (gameLoading) return;

    if (gameSession && !gameCompleted) {
      saveGame(gameSession.getOrder());
    }

    destroyGame();
    if (target === "categories" && activeCountry?.personal) openPersonal();
    else if (target === "categories") openCategories();
    else showScreen(target);
  }

  /* ORIGINAL PHOTO */

  function openPreview() {
    if (
      !activePhoto ||
      gameLoading ||
      gameCompleted
    ) return;

    $("original-photo").src =
      activePhoto.image;

    const dialog = $("preview-dialog");

    if (!dialog.open) {
      if (!unlimitedHelp && previews <= 0) { openStore(); return; }
      if (!unlimitedHelp) previews--; refreshStats(); persistCurrentGame();
      dialog.showModal();
    }
  }

  /* CONFIRMATION DIALOG */

  function showConfirmation(
    title,
    message,
    confirmText,
    action
  ) {
    const dialog = $("confirm-dialog");

    $("confirm-title").textContent = title;
    $("confirm-message").textContent = message;

    $("confirm-button").textContent =
      confirmText;

    $("cancel-button").hidden = false;

    pendingConfirmation = action;

    if (!dialog.open) {
      dialog.showModal();
    }
  }

  function showNotice(title, message) {
    const dialog = $("confirm-dialog");

    $("confirm-title").textContent = title;
    $("confirm-message").textContent = message;

    $("confirm-button").textContent = t("Tamam");
    $("cancel-button").hidden = true;

    pendingConfirmation = null;

    if (!dialog.open) {
      dialog.showModal();
    }
  }

  function closeConfirmation() {
    pendingConfirmation = null;
    $("confirm-dialog").close();
  }

  $("confirm-button").addEventListener(
    "click",
    () => {
      const action = pendingConfirmation;

      closeConfirmation();

      if (typeof action === "function") {
        action();
      }
    }
  );

  $("cancel-button").addEventListener(
    "click",
    closeConfirmation
  );

  $("confirm-dialog").addEventListener(
    "cancel",
    () => {
      pendingConfirmation = null;
    }
  );

  /* SHUFFLE */

  function requestShuffle() {
    if (!gameSession || gameCompleted || gameLoading) return;
    if (!unlimitedHelp && hints <= 0) { openStore(); return; }
    gameSession.hint();
  }

  /* NEW GAME */

  function requestNewGame() {
    if (!getSavedGame()) {
      openCategories();
      return;
    }

    showConfirmation(
      t("Yeni oyun başlatılsın mı?"),
      t("Yarım kalan puzzle silinecek. Yeni bir oyuna başlamak istediğinizden emin misiniz?"),
      t("Yeni oyun"),
      () => {
        removeStorage(SAVE_KEY);
        openCategories();
      }
    );
  }

  /* COMPLETION */

  function completeGame() {
    if (gameCompleted) return;

    pauseClock();
    gameCompleted = true;
    unlockAdvanced();
    refreshStats();
    result.textContent = `${word("Süre","Time")}: ${formatTime(elapsed)} · ${word("Hamle","Moves")}: ${moves} · ${word("İpucu","Hints")}: ${unlimitedHelp ? "∞" : (2-hints)+"/2"}`;
    const key = recordKey(activeCountry, activePhoto, activePieces);
    const old = records[key];
    const time = Math.floor(elapsed);
    const bestTime = !old || time < old.time;
    const bestMoves = !old || moves < old.moves;
    records[key] = {time: bestTime ? time : old.time, moves: bestMoves ? moves : old.moves};
    writeStorage(recordsKey, records);
    result.textContent += ` · ${!old ? t("🏆 İlk rekor") : bestTime && bestMoves ? t("🏆 İki yeni rekor") : bestTime ? t("🏆 Yeni süre rekoru") : bestMoves ? t("🏆 Yeni hamle rekoru") : word("En iyi: ","Best: ") + formatTime(old.time) + " / " + old.moves + word(" hamle"," moves")}`;
    const index = activeCountry.photos.indexOf(activePhoto);
    if (index >= 0 && unlocked(activeCountry, index)) {
      progress[activeCountry.id] = Math.max(Number(progress[activeCountry.id]) || 0, index + 1);
      writeStorage(progressKey, progress);
    }

    removeStorage(SAVE_KEY);

    $("game-back").disabled = false;
    $("game-actions").hidden = true;

    $("puzzle-board").classList.add(
      "completed"
    );

    playSound("complete");

    completionTimer = setTimeout(() => {
      if (activeScreen !== "game") return;

      launchConfetti();

      $("complete-actions").hidden = false;

    }, 1100);
  }

  /* CONFETTI */

  function launchConfetti() {
    if (
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
    ) return;

    const container = $("confetti");

    container.replaceChildren();

    const colors = [
      "#76c936",
      "#ffca4f",
      "#f48eb7",
      "#58baf0",
      "#b48be8",
      "#ff9561"
    ];

    for (let i = 0; i < 35; i++) {
      const piece = document.createElement("span");

      piece.className = "confetti-piece";

      piece.style.left =
        `${Math.random() * 100}%`;

      piece.style.background =
        colors[i % colors.length];

      piece.style.animationDelay =
        `${Math.random() * 0.7}s`;

      piece.style.animationDuration =
        `${2 + Math.random()}s`;

      container.appendChild(piece);
    }

    confettiTimer = setTimeout(() => {
      container.replaceChildren();
    }, 4000);
  }

  /* SETTINGS */

  const hapticRow = document.createElement("label");
  hapticRow.className = "setting-row";
  hapticRow.innerHTML = '<span>Titreşim</span><input type="checkbox" id="haptics-toggle" aria-label="Titreşim"><span class="switch" aria-hidden="true"></span>';
  $("music-toggle").closest(".setting-row").after(hapticRow);
  $("haptics-toggle").addEventListener("change", saveSettings);

  /* BLOOM 3.8 — first-game tutorial */
  let tutorialKey = "bloom.v3.tutorialSeen";
  const tutorial = document.createElement("dialog");
  tutorial.setAttribute("aria-label", t("Nasıl oynanır?"));
  tutorial.style.cssText = "width:min(88vw,380px);max-height:85dvh;overflow:auto;border:3px solid white;border-radius:24px;background:#fff4de;color:#214364;padding:20px;text-align:center;box-shadow:0 8px 30px #21436455";
  tutorial.innerHTML = `<style>
    .bloom-demo{position:relative;height:120px;background:#d6f2ff;border-radius:16px;overflow:hidden;margin:12px 0;display:flex;align-items:center;justify-content:center;gap:5px}
    .bloom-demo span{display:grid;place-items:center;width:52px;height:52px;border:2px solid white;border-radius:6px;background:#87c95a;font-size:28px;box-shadow:0 3px 5px #21436433}
    .bloom-demo.swap span:first-child{animation:bloomSwapA 2s infinite alternate ease-in-out}.bloom-demo.swap span:last-child{animation:bloomSwapB 2s infinite alternate ease-in-out}
    .bloom-demo.join span:first-child{animation:bloomJoinA 1.8s infinite alternate}.bloom-demo.join span:last-child{animation:bloomJoinB 1.8s infinite alternate}
    .bloom-demo.block span{animation:bloomBlock 2s infinite alternate ease-in-out;border-color:#d9a72b}
    .bloom-demo.undo span{animation:bloomUndo 2s infinite alternate}
    @keyframes bloomSwapA{to{transform:translate(57px,-15px)}}@keyframes bloomSwapB{to{transform:translate(-57px,15px)}}
    @keyframes bloomJoinA{from{transform:translateX(-20px)}to{transform:translateX(2px)}}@keyframes bloomJoinB{from{transform:translateX(20px)}to{transform:translateX(-2px)}}
    @keyframes bloomBlock{from{transform:translateX(-28px)}to{transform:translateX(28px)}}@keyframes bloomUndo{from{transform:translateX(24px)}to{transform:translateX(-24px)}}
    @media(prefers-reduced-motion:reduce){.bloom-demo span{animation:none!important}}
    </style><p id="bloom-tutorial-count" style="font-weight:bold"></p><h2 id="bloom-tutorial-title"></h2><div class="bloom-demo" aria-hidden="true"></div><p id="bloom-tutorial-text" style="line-height:1.5;min-height:75px"></p><div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><button type="button" id="bloom-tutorial-prev">Geri</button><button type="button" id="bloom-tutorial-next">İleri</button></div><button type="button" id="bloom-tutorial-skip" style="margin-top:12px">Atla</button>`;
  document.body.append(tutorial);
  const squareTutorialSteps = [
    [t("Parçaları taşı"), t("Bir kareyi basılı tut, başka bir karenin üzerine sürükle ve bırak. Parçalar yer değiştirir."), "swap", ["🌸","🌿"]],
    [t("Parçaları birleştir"), t("Doğru komşu parçaları yan yana bırak. Birleşen parçalar tek blok olur."), "join", ["🌷","🌷"]],
    [t("Blokları taşı"), t("Birleşmiş bloğu birlikte sürükle. Sınır dışına taşan parçalar gerektiğinde ayrılabilir."), "block", ["🌿","🌸"]],
    [t("Yardım al"), t("Her oyunda 2 ipucu ve 2 orijinal fotoğraf görüntüleme hakkın var."), "help", ["💡","🖼️"]],
    [t("Hamleni geri al"), t("Sağ üstteki geri alma düğmesiyle önceki yerleşime dön. Kullanılan ipucu hakları geri gelmez."), "undo", ["↶"]]
  ];
  const classicTutorialSteps = [[word("Parçaları yerleştir","Place pieces"),word("Parçaları tahtaya sürükle veya hazneye geri al. Doğru komşular birleşir; doğru konumdaki parçalar sabitlenir.","Drag pieces onto the board or back to the tray. Matching neighbors join; correctly positioned pieces lock in place."),"help",["🧩"]], squareTutorialSteps[3],squareTutorialSteps[4]];
  let tutorialSteps = squareTutorialSteps;
  let tutorialIndex = 0;
  function renderTutorial() {
    const [title, message, kind, tiles] = tutorialSteps[tutorialIndex];
    $("bloom-tutorial-count").textContent = `${tutorialIndex + 1} / ${tutorialSteps.length}`;
    $("bloom-tutorial-title").textContent = title;
    $("bloom-tutorial-text").textContent = message;
    const demo = tutorial.querySelector(".bloom-demo");
    demo.className = `bloom-demo ${kind}`;
    demo.replaceChildren(...tiles.map(value => { const tile = document.createElement("span"); tile.textContent = value; return tile; }));
    $("bloom-tutorial-prev").disabled = tutorialIndex === 0;
    $("bloom-tutorial-next").textContent = tutorialIndex === tutorialSteps.length - 1 ? t("Başla") : t("İleri");
  }
  function openTutorial() {
    if (tutorial.open) return;
    tutorialSteps = classicMode ? classicTutorialSteps : squareTutorialSteps; tutorialIndex = 0; renderTutorial(); pauseClock(); tutorial.showModal();
  }
  $("bloom-tutorial-prev").onclick = () => { if (tutorialIndex > 0) { tutorialIndex--; renderTutorial(); } };
  $("bloom-tutorial-next").onclick = () => { if (tutorialIndex === tutorialSteps.length - 1) tutorial.close(); else { tutorialIndex++; renderTutorial(); } };
  $("bloom-tutorial-skip").onclick = () => tutorial.close();
  tutorial.addEventListener("close", () => { writeStorage(tutorialKey, true); resumeClock(); });
  const tutorialButton = document.createElement("button");
  tutorialButton.type = "button"; tutorialButton.textContent = t("Nasıl oynanır?");
  tutorialButton.style.cssText = "display:block;margin:12px auto;padding:10px 16px;border-radius:12px;background:#fff4de;color:#214364;font-weight:bold;border:2px solid #d4b67d";
  hapticRow.after(tutorialButton);
  tutorialButton.onclick = () => { $("settings-dialog").close(); openTutorial(); };

  const languageRow = document.createElement("label");
  languageRow.className = "setting-row";
  languageRow.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:10px";
  const languageLabel = document.createElement("span");
  languageLabel.textContent = word("Dil", "Language");
  const languageSelect = document.createElement("select");
  languageSelect.setAttribute("aria-label", languageLabel.textContent);
  languageSelect.style.cssText = "max-width:55%;padding:8px;border-radius:10px;background:#fff4de;color:#214364;font:inherit";
  for (const [value,label] of [["tr","Türkçe"],["en","English"]]) {
    const option = document.createElement("option"); option.value=value; option.textContent=label; languageSelect.append(option);
  }
  languageSelect.value = language;
  languageRow.append(languageLabel,languageSelect); hapticRow.after(languageRow);
  languageSelect.onchange = () => { persistCurrentGame(); writeStorage(languageKey,languageSelect.value); location.reload(); };

  const store = document.createElement("dialog");
  store.style.cssText = "width:min(85vw,360px);max-height:80vh;overflow:auto;border:3px solid #fff;border-radius:24px;background:#fff4de;color:#214364;padding:22px;text-align:center;box-sizing:border-box";
  const storeTitle = document.createElement("h2");
  storeTitle.textContent = word("Sınırsız Yardım", "Unlimited Help");
  const storeDescription = document.createElement("p");
  storeDescription.textContent = word("Her parçanın keyfini çıkar.", "Enjoy every piece.");
  const benefits = document.createElement("div"); benefits.className = "bloom-benefits";
  for (const [symbol, label] of [["💡",word("Sınırsız ipucu","Unlimited hints")],["🖼️",word("Sınırsız fotoğraf görüntüleme","Unlimited photo views")],["✓",word("Tek ödeme · Süresiz erişim","One payment · Lifetime access")]]) {
    const row = document.createElement("div"), icon = document.createElement("span"), text = document.createElement("span");
    icon.textContent = symbol; icon.setAttribute("aria-hidden","true"); text.textContent = label; row.append(icon,text); benefits.append(row);
  }
  const gem = document.createElement("div"); gem.className = "bloom-gem"; gem.textContent = "💎"; gem.setAttribute("aria-hidden","true");
  const storeMessage = document.createElement("p");
  storeMessage.setAttribute("role", "status");
  function storeButton(label) {
    const b = document.createElement("button"); b.type = "button"; b.textContent = label;
    b.style.cssText = "display:block;width:100%;margin:10px 0;padding:12px;border:2px solid #d4b67d;border-radius:12px;background:#fff;color:#214364;font:inherit;font-weight:bold";
    return b;
  }
  const buy = storeButton(word("Satın al", "Buy"));
  const restore = storeButton(word("Satın alımları geri yükle", "Restore purchases"));
  const closeStore = storeButton(word("Kapat", "Close"));
  store.append(gem,storeTitle,storeDescription,benefits,storeMessage,buy,restore,closeStore);
  document.body.append(store);
  const nativeStore = () => window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins?.BloomStoreKit : null;
  let storeBusy = false, storeAvailable = false, storePrice = "";
  function applyEntitlement(result) { unlimitedHelp = result?.active === true; refreshStats(); }
  function updateStoreButtons() {
    buy.disabled = storeBusy || !storeAvailable || unlimitedHelp;
    restore.disabled = storeBusy || !nativeStore();
    closeStore.disabled = storeBusy;
    buy.textContent = unlimitedHelp ? word("Etkin", "Active") : word("Satın al", "Buy") + (storePrice ? " · " + storePrice : "");
  }
  async function syncEntitlement() {
    const plugin = nativeStore(); if (!plugin) return;
    try { applyEntitlement(await plugin.status()); } catch (e) { console.warn("Store status",e); }
  }
  async function openStore() {
    if (store.open || storeBusy) return;
    if ($("settings-dialog").open) $("settings-dialog").close();
    pauseClock(); store.showModal(); storeAvailable = false; storePrice = "";
    const plugin = nativeStore();
    storeMessage.textContent = word("Mağaza yükleniyor…", "Loading store…");
    storeBusy = true; updateStoreButtons();
    try {
      if (!plugin) { storeMessage.textContent = word("Satın alma yalnızca iOS uygulamasında kullanılabilir.", "Purchases are available in the iOS app only."); return; }
      await syncEntitlement();
      if (unlimitedHelp) { storeMessage.textContent = word("Sınırsız yardım etkin.", "Unlimited help is active."); return; }
      const product = await plugin.product(); storeAvailable = product.available === true && !!product.price; storePrice = product.price || "";
      storeMessage.textContent = storeAvailable ? "" : word("Ürün şu anda kullanılamıyor.", "Product currently unavailable.");
    } catch(e) { storeMessage.textContent = word("Mağazaya ulaşılamadı.", "Could not reach the store."); }
    finally { storeBusy = false; updateStoreButtons(); }
  }
  async function storeAction(method) {
    const plugin = nativeStore(); if (!plugin || storeBusy) return;
    storeBusy = true; updateStoreButtons();
    try {
      const result = await plugin[method](); applyEntitlement(result);
      storeMessage.textContent = unlimitedHelp ? word("Sınırsız yardım etkin!", "Unlimited help activated!") : result.state === "pending" ? word("Ödeme onayı bekleniyor.", "Payment pending.") : result.state === "cancelled" ? word("Satın alma iptal edildi.", "Purchase cancelled.") : word("Etkin satın alma bulunamadı.", "No active purchase found.");
    } catch(e) { storeMessage.textContent = word("İşlem tamamlanamadı. Tekrar dene.", "Could not complete the request. Try again."); }
    finally { storeBusy = false; updateStoreButtons(); }
  }
  buy.onclick = () => storeAction("purchase"); restore.onclick = () => storeAction("restore");
  closeStore.onclick = () => store.close();
  store.addEventListener("cancel", e => { if (storeBusy) e.preventDefault(); });
  store.addEventListener("close", resumeClock);
  const helpStoreButton = storeButton(word("Sınırsız Yardım", "Unlimited Help"));
  tutorialButton.after(helpStoreButton); helpStoreButton.onclick = openStore;
  store.classList.add("bloom-premium-store");
  store.setAttribute("aria-label",storeTitle.textContent);
  tutorial.classList.add("bloom-premium-tutorial");
  buy.classList.add("bloom-primary"); restore.classList.add("bloom-secondary"); closeStore.classList.add("bloom-quiet");
  helpStoreButton.classList.add("bloom-gold"); tutorialButton.classList.add("bloom-secondary");
  $("bloom-tutorial-next").classList.add("bloom-primary"); $("bloom-tutorial-prev").classList.add("bloom-secondary"); $("bloom-tutorial-skip").classList.add("bloom-quiet");
  const premiumStyle = document.createElement("style");
  premiumStyle.textContent = `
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
  const plugin = nativeStore();
  if (plugin) {
    Promise.resolve(plugin.addListener("entitlementChanged", result => { applyEntitlement(result); updateStoreButtons(); })).catch(console.warn);
    syncEntitlement();
    document.addEventListener("visibilitychange", () => { if (!document.hidden) syncEntitlement(); });
  }

  function saveSettings() {
    settings.sound = $("sound-toggle").checked;
    settings.music = $("music-toggle").checked;
    settings.haptics = $("haptics-toggle").checked;

    writeStorage(SETTINGS_KEY, settings);

    applyAudioSettings();
  }

  function openSettings() {
    $("sound-toggle").checked = settings.sound;
    $("music-toggle").checked = settings.music;
    $("haptics-toggle").checked = settings.haptics;

    $("settings-dialog").showModal();
  }

  $("settings-button").addEventListener(
    "click",
    openSettings
  );

  $("close-settings").addEventListener(
    "click",
    () => $("settings-dialog").close()
  );

  $("sound-toggle").addEventListener(
    "change",
    saveSettings
  );

  $("music-toggle").addEventListener(
    "change",
    saveSettings
  );

  /* BUTTON EVENTS */

  $("start-button").addEventListener(
    "click",
    () => selectMode(false)
  );

  $("resume-button").addEventListener(
    "click",
    resumeGame
  );

  $("new-game-button").addEventListener(
    "click",
    requestNewGame
  );

  $("game-back").addEventListener(
    "click",
    () => leaveGame("categories")
  );

  $("home-button").addEventListener(
    "click",
    () => leaveGame("home")
  );

  $("next-photo-button").addEventListener(
    "click",
    () => {
      destroyGame();
      if (activeCountry?.personal) openPersonal();
      else if (activeCountry) selectCountry(activeCountry);
      else openCategories();
    }
  );

  $("preview-button").addEventListener(
    "click",
    openPreview
  );

  $("close-preview").addEventListener(
    "click",
    () => $("preview-dialog").close()
  );

  $("shuffle-button").addEventListener(
    "click",
    requestShuffle
  );

  document.querySelectorAll("[data-back]")
    .forEach(button => {
      button.addEventListener("click", () => {
        if (activeScreen === "difficulty" && activeCountry?.personal) openPersonal();
        else if (activeScreen === "countries") openCategories();
        else if (activeScreen === "photos" && isCategory(activeCountry)) openCategories();
        else showScreen(button.dataset.back);
      });
    });

  document.querySelectorAll("[data-pieces]")
    .forEach(button => {
      button.addEventListener("click", () => {
        startGame(
          Number(button.dataset.pieces)
        );
      });
    });

  /* BACKGROUND SAVE */

  function persistCurrentGame() {
    if (gameSession && !gameCompleted) {
      saveGame(gameSession.getOrder());
    }
  }

  document.addEventListener(
    "visibilitychange",
    () => {
      if (document.hidden) {
        pauseClock();
        persistCurrentGame();

      } else {
        resumeClock();
        applyAudioSettings();
        window.BloomAudio?.recover();
      }
    }
  );

  window.addEventListener(
    "pagehide",
    () => { pauseClock(); persistCurrentGame(); }
  );
  window.addEventListener("pageshow", resumeClock);

  setInterval(persistCurrentGame, 5000);

  /* INITIALIZATION */

  async function initialize() {
    translateStatic();
    const startedAt = Date.now();

    applyAudioSettings();

    try {
      try { await loadPersonal(); } catch(e) { personalButton.disabled=true; console.warn(e); }
      await loadCountries();

      const elapsed = Date.now() - startedAt;

      await new Promise(resolve => {
        setTimeout(
          resolve,
          Math.max(0, 1500 - elapsed)
        );
      });

      renderCountries();

      showScreen("home");

    } catch (error) {
      console.error(error);

      showScreen("home");

      $("start-button").disabled = true;
      classicToggle.disabled = true;
      collectionButton.disabled = true;

      showNotice(
        t("Koleksiyon yüklenemedi"),
        t("Ülke ve fotoğraf dosyaları hazır olduğunda sayfayı yenile.")
      );
    }
  }

  const classicCSS = document.createElement("link"); classicCSS.rel="stylesheet"; classicCSS.href="classic.css"; document.head.append(classicCSS);
  const classicScript = document.createElement("script"); classicScript.src="classic.js";
  classicToggle.disabled = true;
  classicScript.onload = () => { classicToggle.disabled = !window.BloomClassic; };
  classicScript.onerror = () => { classicToggle.disabled = true; };
  document.head.append(classicScript);
  const solitaireScreen = document.createElement("section");
  solitaireScreen.id = "solitaire"; solitaireScreen.className = "screen"; solitaireScreen.hidden = true; $("app").append(solitaireScreen);
  const solitaireButton = document.createElement("button"); solitaireButton.type = "button"; solitaireButton.id = "bloom-solitaire-home"; solitaireButton.className = "button secondary"; solitaireButton.textContent = "BLOOM SOLITAIRE"; classicToggle.after(solitaireButton); solitaireButton.disabled = true;
  const solitaireCSS = document.createElement("link"); solitaireCSS.rel = "stylesheet"; solitaireCSS.href = "solitaire.css"; document.head.append(solitaireCSS);
  const solitaireScript = document.createElement("script"); solitaireScript.src = "solitaire.js"; solitaireScript.onload = () => { solitaireButton.disabled = !window.BloomSolitaire; }; document.head.append(solitaireScript);
  let solitaireSession = null;
  solitaireButton.onclick = () => { const photos = countries.flatMap(g => g.photos.map(p => p.image)).filter(Boolean); if (photos.length < 3) return showNotice(word("Fotoğraflar hazır değil","Photos unavailable"),word("Tekrar dene","Try again")); if (!solitaireSession) solitaireSession = window.BloomSolitaire.start({screen:solitaireScreen,photos,en,back:()=>showScreen("home"),store:openStore,premium:()=>unlimitedHelp,sound:playSound}); solitaireSession.refresh(); showScreen("solitaire"); };
  const mergeBenefit = document.createElement("div"); mergeBenefit.innerHTML = `<span>🪄</span><span>${word("Sınırsız Solitaire birleştirme","Unlimited Solitaire merges")}</span>`; benefits.append(mergeBenefit);
  store.addEventListener("close",()=>solitaireSession?.refresh());
  initialize();

})();
