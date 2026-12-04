
/* =================================
   BLOOM 2.0
   APPLICATION CONTROLLER
================================= */

"use strict";

(() => {

  const $ = id => document.getElementById(id);

  const SAVE_KEY = "bloom.v2.game";
  const SETTINGS_KEY = "bloom.v2.settings";

  const PIECE_COUNTS = [9, 16, 25, 36, 64];

  let countries = [];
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
    music: storedSettings.music !== false
  };

  /* AUDIO */

  function playSound(name) {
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

  function updateHome() {
    const saved = getSavedGame();

    $("start-button").hidden = Boolean(saved);
    $("resume-button").hidden = !saved;
    $("new-game-button").hidden = !saved;
  }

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

    countries = data.countries;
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

    countries.forEach(country => {
      const card = createCard(
        "country-card",
        country.cover,
        `${country.flag || ""} ${country.name}`.trim(),
        () => selectCountry(country)
      );

      grid.appendChild(card);
    });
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
      `${activeCountry.flag || ""} ${activeCountry.name}`.trim();

    const grid = $("photo-grid");
    grid.replaceChildren();

    activeCountry.photos.forEach(photo => {
      const card = createCard(
        "photo-card",
        photo.thumbnail || photo.image,
        photo.title,
        () => selectPhoto(photo)
      );

      grid.appendChild(card);
    });
  }

  function selectPhoto(photo) {
    activePhoto = photo;

    $("selected-photo").src = photo.image;
    $("selected-photo").alt = photo.title;

    showScreen("difficulty");
  }

  /* SAVED GAME */

  function getSavedGame() {
    const saved = readStorage(SAVE_KEY);

    if (!saved) return null;

    const country = countries.find(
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
      !Array.isArray(order)
    ) {
      return;
    }

    writeStorage(SAVE_KEY, {
      version: 2,
      countryId: activeCountry.id,
      photoId: activePhoto.id,
      pieces: activePieces,
      order: [...order],
      updatedAt: Date.now()
    });
  }

  async function resumeGame() {
    if (gameLoading) return;

    const saved = getSavedGame();

    if (!saved) {
      openCountries();
      return;
    }

    activeCountry = countries.find(
      country => country.id === saved.countryId
    );

    activePhoto = activeCountry.photos.find(
      photo => photo.id === saved.photoId
    );

    await startGame(
      saved.pieces,
      saved.order
    );
  }

  /* GAME SESSION */

  function clearEffects() {
    clearTimeout(completionTimer);
    clearTimeout(confettiTimer);

    $("confetti").replaceChildren();
  }

  function destroyGame() {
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
    savedOrder = null
  ) {
    if (
      gameLoading ||
      !activePhoto ||
      !activeCountry ||
      !PIECE_COUNTS.includes(pieces)
    ) {
      return;
    }

    gameLoading = true;

    const previousScreen = activeScreen;

    try {
      destroyGame();

      activePieces = pieces;
      gameCompleted = false;

      $("game-location").textContent =
        activePhoto.location ||
        activePhoto.title;

      $("original-photo").src =
        activePhoto.image;

      $("game-actions").hidden = false;
      $("complete-actions").hidden = true;
      $("game-back").disabled = true;

      $("preview-button").disabled = true;
      $("shuffle-button").disabled = true;

      showScreen("game");

      gameSession = await window.BloomPuzzle.start({
        board: $("puzzle-board"),
        image: activePhoto.image,
        pieces: activePieces,
        order: savedOrder,

        onChange(order) {
          saveGame(order);
        },

        onSound(name) {
          playSound(name);
        },

        onComplete() {
          completeGame();
        }
      });

      saveGame(gameSession.getOrder());

    } catch (error) {
      console.error(error);

      destroyGame();

      showScreen(previousScreen);

      showNotice(
        "Fotoğraf yüklenemedi",
        "Lütfen fotoğrafı tekrar seç."
      );

    } finally {
      gameLoading = false;

      $("game-back").disabled = false;
      $("preview-button").disabled = false;
      $("shuffle-button").disabled = false;
    }
  }

  /* LEAVE GAME */

  function leaveGame(target = "home") {
    if (gameLoading) return;

    if (gameSession && !gameCompleted) {
      saveGame(gameSession.getOrder());
    }

    destroyGame();
    showScreen(target);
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

    $("confirm-button").textContent = "Tamam";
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
    if (
      !gameSession ||
      gameCompleted ||
      gameLoading
    ) return;

    showConfirmation(
      "Tekrar karıştırılsın mı?",
      "Parçaları yeniden karıştırmak istediğinizden emin misiniz? Mevcut ilerlemeniz sıfırlanacak.",
      "Evet, karıştır",
      () => {
        if (!gameSession || gameCompleted) {
          return;
        }

        gameSession.shuffle();

        saveGame(gameSession.getOrder());

        playSound("shuffle");
      }
    );
  }

  /* NEW GAME */

  function requestNewGame() {
    if (!getSavedGame()) {
      openCountries();
      return;
    }

    showConfirmation(
      "Yeni oyun başlatılsın mı?",
      "Yarım kalan puzzle silinecek. Yeni bir oyuna başlamak istediğinizden emin misiniz?",
      "Yeni oyun",
      () => {
        removeStorage(SAVE_KEY);
        openCountries();
      }
    );
  }

  /* COMPLETION */

  function completeGame() {
    if (gameCompleted) return;

    gameCompleted = true;

    removeStorage(SAVE_KEY);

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

  function saveSettings() {
    settings.sound = $("sound-toggle").checked;
    settings.music = $("music-toggle").checked;

    writeStorage(SETTINGS_KEY, settings);

    applyAudioSettings();
  }

  function openSettings() {
    $("sound-toggle").checked = settings.sound;
    $("music-toggle").checked = settings.music;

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
    openCountries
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
    () => leaveGame("home")
  );

  $("home-button").addEventListener(
    "click",
    () => leaveGame("home")
  );

  $("next-photo-button").addEventListener(
    "click",
    () => {
      destroyGame();
      openCountries();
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
        showScreen(button.dataset.back);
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
        persistCurrentGame();
        window.BloomAudio?.pause();
      } else {
        applyAudioSettings();
      }
    }
  );

  window.addEventListener(
    "pagehide",
    persistCurrentGame
  );

  /* INITIALIZATION */

  async function initialize() {
    const startedAt = Date.now();

    applyAudioSettings();

    try {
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

      showNotice(
        "Koleksiyon yüklenemedi",
        "Ülke ve fotoğraf dosyaları hazır olduğunda sayfayı yenile."
      );
    }
  }

  initialize();

})();

/* BLOOM — SEQUENTIAL PHOTO UNLOCK */

(() => {
  "use strict";

  const KEY = "bloom.v2.photoProgress";
  const grid = document.getElementById("photo-grid");
  const board = document.getElementById("puzzle-board");
  const nextButton = document.getElementById("next-photo-button");

  let progress = {};
  let selected = null;
  let current = null;
  let groups = [];

  try {
    progress = JSON.parse(
      localStorage.getItem(KEY) || "{}"
    ) || {};
  } catch {
    progress = {};
  }

  function unlocked(group, index) {
    return index <= (progress[group.id] || 0);
  }

  function complete(group, index) {
    progress[group.id] = Math.max(
      progress[group.id] || 0,
      index + 1
    );

    try {
      localStorage.setItem(
        KEY,
        JSON.stringify(progress)
      );
    } catch {}
  }

  function imageKey(path) {
    return new URL(path, document.baseURI).href;
  }

  function findPhoto(path) {
    if (!path) return null;

    for (const group of groups) {
      const index = group.photos.findIndex(
        photo => imageKey(photo.image) === imageKey(path)
      );

      if (index >= 0) return { group, index };
    }

    return null;
  }

  function refreshLocks() {
    const cards = [...grid.querySelectorAll(".photo-card")];

    if (!cards.length) return;

    const first = cards[0].querySelector("img");
    if (!first) return;

    const group = groups.find(item =>
      item.photos.some(photo =>
        imageKey(photo.thumbnail || photo.image) === first.src
      )
    );

    if (!group) return;

    cards.forEach((card, index) => {
      const locked = !unlocked(group, index);
      const label = card.querySelector(".card-title");

      card.disabled = locked;

      card.style.opacity = locked ? "0.65" : "";
      card.style.filter = locked ? "grayscale(0.65)" : "";

      if (label && group.photos[index]) {
        const done = index < (progress[group.id] || 0);

        label.textContent =
          (locked ? "🔒 " : done ? "✓ " : "") +
          group.photos[index].title;
      }
    });
  }

  grid.addEventListener("click", event => {
    const card = event.target.closest(".photo-card");
    if (!card) return;

    const img = card.querySelector("img");
    if (!img) return;

    for (const group of groups) {
      const index = group.photos.findIndex(photo =>
        imageKey(photo.thumbnail || photo.image) === img.src
      );

      if (index < 0) continue;

      if (!unlocked(group, index)) {
        event.preventDefault();
        event.stopImmediatePropagation();
        return;
      }

      selected = { group, index };
      break;
    }
  }, true);

  new MutationObserver(refreshLocks).observe(grid, {
    childList: true
  });

  const game = document.getElementById("game");

  new MutationObserver(() => {
    if (game.hidden) return;

    const original = document.getElementById("original-photo");
    current = findPhoto(original.getAttribute("src")) || selected;

  }).observe(game, {
    attributes: true,
    attributeFilter: ["hidden"]
  });

  new MutationObserver(() => {
    if (!board.classList.contains("completed")) return;

    const original = document.getElementById("original-photo");
    const photo = findPhoto(original.getAttribute("src")) || current;

    if (!photo) return;

    complete(photo.group, photo.index);
    refreshLocks();

  }).observe(board, {
    attributes: true,
    attributeFilter: ["class"]
  });

  nextButton.addEventListener("click", () => {
    const photo = current;
    if (!photo) return;

    const nextIndex = photo.index + 1;

    if (nextIndex >= photo.group.photos.length) return;

    const cards = document.querySelectorAll(
      "#country-grid .country-card"
    );

    const groupIndex = groups.findIndex(
      group => group.id === photo.group.id
    );

    if (cards[groupIndex]) {
      cards[groupIndex].click();
      refreshLocks();
    }
  });

  fetch("countries.json", { cache: "no-cache" })
    .then(response => {
      if (!response.ok) throw new Error("Collection");
      return response.json();
    })
    .then(data => {
      groups = data.countries || [];
      refreshLocks();
    })
    .catch(error => {
      console.error("BLOOM progression:", error);
    });

})();

/* BLOOM — CATEGORY SELECTION */

(() => {
  "use strict";

  const categories = [
    {
      id: "countries",
      name: "Ülkeler",
      cover: "assets/photos/turkiye/istanbul.jpg",
      ready: true
    },
    {
      id: "nature",
      name: "Doğa",
      cover: "assets/photos/isvicre/lauterbrunnen.jpg",
      ready: false
    },
    {
      id: "animals",
      name: "Hayvanlar",
      cover: "assets/categories/animals.jpg",
      ready: false
    },
    {
      id: "flowers",
      name: "Çiçekler",
      cover: "assets/categories/flowers.jpg",
      ready: false
    },
    {
      id: "cars",
      name: "Arabalar",
      cover: "assets/categories/cars.jpg",
      ready: false
    },
    {
      id: "food",
      name: "Lezzetler",
      cover: "assets/categories/food.jpg",
      ready: false
    }
  ];

  const app = document.getElementById("app");

  const screen = document.createElement("section");

  screen.id = "categories";
  screen.className = "screen";
  screen.hidden = true;

  screen.innerHTML = `
    <header class="topbar">
      <button class="icon-button"
              id="category-back"
              aria-label="Geri">‹</button>
      <h1>Kategorini seç</h1>
    </header>

    <div id="category-grid"
         class="country-grid"></div>
  `;

  app.appendChild(screen);

  const grid = document.getElementById(
    "category-grid"
  );

  function showCategories() {
    document.querySelectorAll(".screen")
      .forEach(item => {
        item.hidden = item.id !== "categories";
      });

    window.scrollTo(0, 0);
  }

  categories.forEach(category => {
    const card = document.createElement("button");

    card.type = "button";
    card.className = "country-card";

    const img = document.createElement("img");

    img.src = category.cover;
    img.alt = category.name;

    img.addEventListener("error", () => {
      img.hidden = true;
    });

    const title = document.createElement("span");

    title.className = "card-title";

    title.textContent = category.ready
      ? category.name
      : "🔒 " + category.name;

    card.append(img, title);

    if (!category.ready) {
      card.disabled = true;
      card.style.opacity = "0.65";
    }

    card.addEventListener("click", () => {
      if (category.id === "countries") {
        document.getElementById(
          "start-button"
        ).click();
      }
    });

    grid.appendChild(card);
  });

  document.getElementById("start-button")
    .addEventListener("click", event => {
      if (!screen.hidden) return;

      event.stopImmediatePropagation();
      showCategories();

    }, true);

  document.getElementById("new-game-button")
    .addEventListener("click", () => {
      const observer = new MutationObserver(() => {
        const countries = document.getElementById(
          "countries"
        );

        if (!countries.hidden) {
          observer.disconnect();
          showCategories();
        }
      });

      observer.observe(
        document.getElementById("countries"),
        {
          attributes: true,
          attributeFilter: ["hidden"]
        }
      );

      setTimeout(() => observer.disconnect(), 60000);
    });

  document.getElementById("category-back")
    .addEventListener("click", () => {
      screen.hidden = true;
      document.getElementById("home").hidden = false;
    });

  document.querySelector(
    '#countries [data-back="home"]'
  ).addEventListener("click", event => {
    event.stopImmediatePropagation();
    showCategories();
  }, true);

})();
