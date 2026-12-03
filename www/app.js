

/* BLOOM 3.0 — GAME CONTROLLER */

"use strict";

(() => {

  const P = window.BloomProgress;
  const $ = id => document.getElementById(id);

  const home = $("home");
  const game = $("game");
  const trail = $("trail");
  const board = $("board");

  const romans = ["I", "II", "III", "IV", "V"];

  let activeMap = P.getMap(
    P.getState().unlockedLevel
  );

  let activeLevel = null;
  let order = [];
  let selected = null;
  let finished = false;
  let loading = false;
  let imageSource = "";
  let previewTimer = null;
  let session = 0;

  function vibrate(ms = 15) {
    try {
      if (navigator.vibrate) {
        navigator.vibrate(ms);
      }
    } catch {}
  }

  function updateBalance() {
    $("points").textContent =
      P.getState().points.toLocaleString("tr-TR");
  }

  function message(text) {
    $("message").textContent = text;
  }

  function renderMaps() {

    const maps = $("maps");
    const state = P.getState();

    maps.replaceChildren();

    const unlockedMap =
      P.getMap(state.unlockedLevel);

    romans.forEach((name, index) => {

      const map = index + 1;
      const button = document.createElement("button");

      button.textContent = name;
      button.disabled = map > unlockedMap;

      button.setAttribute(
        "aria-label",
        "Harita " + map
      );

      if (map === activeMap) {
        button.classList.add("active");
      }

      button.onclick = () => {
        activeMap = map;
        vibrate();
        renderHome();
      };

      maps.appendChild(button);

    });

  }

  function renderTrail() {

    const levels = P.getMapLevels(activeMap);
    const state = P.getState();

    const step = 115;
    const height = levels.length * step + 60;

    const container =
      document.createElement("div");

    container.className = "trail-inner";
    container.style.height = height + "px";

    const positions = levels.map((level, i) => ({
      level,
      x: 50 + Math.sin(i * 0.95) * 27,
      y: height - 60 - i * step
    }));

    const ns = "http://www.w3.org/2000/svg";

    const svg = document.createElementNS(
      ns, "svg"
    );

    svg.setAttribute(
      "viewBox",
      `0 0 100 ${height}`
    );

    svg.setAttribute(
      "preserveAspectRatio",
      "none"
    );

    let path = "";

    positions.forEach((p, i) => {

      if (i === 0) {
        path = `M ${p.x} ${p.y}`;
      } else {

        const previous = positions[i - 1];
        const mid = (previous.y + p.y) / 2;

        path +=
          ` C ${previous.x} ${mid},` +
          ` ${p.x} ${mid}, ${p.x} ${p.y}`;

      }

    });

    function addPath(color, width, opacity) {

      const line = document.createElementNS(
        ns, "path"
      );

      line.setAttribute("d", path);
      line.setAttribute("fill", "none");
      line.setAttribute("stroke", color);
      line.setAttribute("stroke-width", width);
      line.setAttribute("stroke-opacity", opacity);
      line.setAttribute("stroke-linecap", "round");
      line.setAttribute(
        "vector-effect",
        "non-scaling-stroke"
      );

      svg.appendChild(line);

    }

    addPath("#160c24", 24, ".8");
    addPath("#b38b51", 17, ".9");
    addPath("#f5d28b", 9, ".85");
    addPath("#fff2c9", 2, ".9");

    container.appendChild(svg);

    let currentButton = null;

    positions.forEach(({level, x, y}) => {

      const button =
        document.createElement("button");

      button.className = "level";
      button.style.left = x + "%";
      button.style.top = y + "px";

      const number =
        document.createElement("span");

      number.textContent = level.id;
      button.appendChild(number);

      const symbol =
        document.createElement("small");

      if (level.completed) {

        button.classList.add("completed");
        symbol.textContent = "✓";

      } else if (!level.unlocked) {

        button.classList.add("locked");
        button.disabled = true;
        symbol.textContent = "🔒";

      } else {

        button.classList.add("current");
        symbol.textContent = "✦";

      }

      button.appendChild(symbol);

      button.setAttribute(
        "aria-label",
        `Seviye ${level.id}` +
        (level.unlocked ? "" : " kilitli")
      );

      if (level.id === state.unlockedLevel) {
        currentButton = button;
      }

      button.onclick = () => {
        startLevel(level.id);
      };

      container.appendChild(button);

    });

    trail.replaceChildren(container);

    requestAnimationFrame(() => {

      if (currentButton) {

        trail.scrollTop =
          currentButton.offsetTop -
          trail.clientHeight * 0.65;

      } else {

        trail.scrollTop = trail.scrollHeight;

      }

    });

  }

  function renderHome() {

    const state = P.getState();
    const levels = P.getMapLevels(activeMap);

    const completed = levels.filter(
      level => level.completed
    ).length;

    updateBalance();
    renderMaps();
    renderTrail();

    $("status").textContent =
      `HARİTA ${romans[activeMap - 1]} · ` +
      `${completed} / 50 TAMAMLANDI`;

    const nextLevel = levels.find(
      level => level.unlocked && !level.completed
    );

    const target = nextLevel
      ? nextLevel.id
      : levels[levels.length - 1].id;

    $("play").textContent =
      `Seviye ${target} · Oyna ▶`;

    $("play").onclick = () => startLevel(target);

    $("play").disabled = !P.isUnlocked(target);

  }

  function showHome() {

    session++;
    loading = false;

    clearTimeout(previewTimer);

    $("photo").hidden = true;

    game.hidden = true;
    home.hidden = false;

    activeLevel = null;

    activeMap = P.getMap(
      P.getState().unlockedLevel
    );

    renderHome();

  }

  function shuffled(count) {

    const result = Array.from(
      {length: count}, (_, i) => i
    );

    do {

      for (let i = count - 1; i > 0; i--) {

        const j = Math.floor(
          Math.random() * (i + 1)
        );

        [result[i], result[j]] =
          [result[j], result[i]];

      }

    } while (result.every((v, i) => v === i));

    return result;

  }

  function loadImage(source) {

    return new Promise((resolve, reject) => {

      const image = new Image();

      image.onload = () => {

        try {

          const canvas =
            document.createElement("canvas");

          canvas.width = 900;
          canvas.height = 1200;

          const ctx = canvas.getContext("2d");

          const scale = Math.max(
            900 / image.width,
            1200 / image.height
          );

          const w = image.width * scale;
          const h = image.height * scale;

          ctx.drawImage(
            image,
            (900 - w) / 2,
            (1200 - h) / 2,
            w,
            h
          );

          resolve(
            canvas.toDataURL("image/jpeg", .92)
          );

        } catch (error) {
          reject(error);
        }

      };

      image.onerror = reject;
      image.src = source;

    });

  }

  async function startLevel(id) {

    if (loading || !P.isUnlocked(id)) return;

    const token = ++session;

    loading = true;
    finished = false;
    selected = null;
    imageSource = "";

    activeLevel = P.getLevel(id);

    clearTimeout(previewTimer);

    home.hidden = true;
    game.hidden = false;

    $("levelTitle").textContent =
      "Seviye " + id;

    $("next").hidden = true;
    $("photo").hidden = true;
    $("hint").disabled = true;
    $("preview").disabled = true;

    board.replaceChildren();

    message("Puzzle hazırlanıyor...");

    try {

      const source = await loadImage(
        activeLevel.image
      );

      if (token !== session) return;

      imageSource = source;

      order =
        P.getSavedPuzzle(id) ||
        shuffled(activeLevel.pieces);

      $("photo").src = imageSource;

      $("hint").disabled = false;
      $("preview").disabled = false;

      renderPuzzle();

      message(
        "Parçaları sürükleyerek birleştir."
      );

      checkComplete();

    } catch {

      if (token !== session) return;

      message(
        "Bu seviyenin görseli henüz eklenmedi."
      );

    } finally {

      if (token === session) {
        loading = false;
      }

    }

  }

  function renderPuzzle() {

    const size = Math.sqrt(order.length);

    board.style.gridTemplateColumns =
      `repeat(${size}, 1fr)`;

    board.style.gridTemplateRows =
      `repeat(${size}, 1fr)`;

    board.replaceChildren();

    order.forEach((piece, position) => {

      const tile =
        document.createElement("button");

      tile.className = "tile";

      tile.dataset.position = position;

      tile.setAttribute(
        "aria-label",
        "Puzzle parçası " + (position + 1)
      );

      tile.style.backgroundImage =
        `url("${imageSource}")`;

      tile.style.backgroundSize =
        `${size * 100}% ${size * 100}%`;

      const x = piece % size;
      const y = Math.floor(piece / size);

      tile.style.backgroundPosition =
        `${x / (size - 1) * 100}% ` +
        `${y / (size - 1) * 100}%`;

      if (selected === position) {
        tile.classList.add("selected");
      }

      tile.addEventListener(
        "pointerdown",
        event => beginDrag(event, tile, position)
      );

      tile.addEventListener("keydown", event => {

        if (
          event.key === "Enter" ||
          event.key === " "
        ) {

          event.preventDefault();
          selectTile(position);

        }

      });

      board.appendChild(tile);

    });

  }

  function selectTile(position) {

    if (finished) return;

    if (selected === null) {

      selected = position;
      renderPuzzle();

    } else if (selected === position) {

      selected = null;
      renderPuzzle();

    } else {

      swap(selected, position);

    }

  }

  function beginDrag(event, tile, from) {

    if (finished || loading) return;

    event.preventDefault();

    const pointer = event.pointerId;
    const startX = event.clientX;
    const startY = event.clientY;

    let moved = false;

    tile.setPointerCapture(pointer);

    function move(e) {

      if (e.pointerId !== pointer) return;

      const dx = e.clientX - startX;
      const dy = e.clientY - startY;

      if (Math.hypot(dx, dy) > 8) {
        moved = true;
      }

      if (moved) {

        tile.classList.add("dragging");

        tile.style.transform =
          `translate(${dx}px, ${dy}px)`;

      }

    }

    function cleanup() {

      tile.removeEventListener(
        "pointermove", move
      );

      tile.removeEventListener(
        "pointerup", end
      );

      tile.removeEventListener(
        "pointercancel", cancel
      );

      tile.style.transform = "";
      tile.classList.remove("dragging");

      if (tile.hasPointerCapture(pointer)) {
        tile.releasePointerCapture(pointer);
      }

    }

    function end(e) {

      if (e.pointerId !== pointer) return;

      cleanup();

      if (!moved) {

        selectTile(from);
        return;

      }

      const rect = board.getBoundingClientRect();
      const size = Math.sqrt(order.length);

      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      if (
        x < 0 || y < 0 ||
        x >= rect.width ||
        y >= rect.height
      ) return;

      const col = Math.min(
        size - 1,
        Math.floor(x / rect.width * size)
      );

      const row = Math.min(
        size - 1,
        Math.floor(y / rect.height * size)
      );

      const to = row * size + col;

      if (to !== from) {
        swap(from, to);
      }

    }

    function cancel(e) {

      if (e.pointerId === pointer) {
        cleanup();
      }

    }

    tile.addEventListener("pointermove", move);
    tile.addEventListener("pointerup", end);
    tile.addEventListener("pointercancel", cancel);

  }

  function swap(from, to) {

    if (finished || from === to) return;

    [order[from], order[to]] =
      [order[to], order[from]];

    selected = null;

    P.savePuzzle(activeLevel.id, order);

    vibrate();

    renderPuzzle();
    checkComplete();

  }

  function checkComplete() {

    if (
      finished ||
      !order.length ||
      !order.every((v, i) => v === i)
    ) return;

    finished = true;

    clearTimeout(previewTimer);

    $("photo").hidden = true;

    const result =
      P.completeLevel(activeLevel.id);

    updateBalance();

    board.querySelectorAll(".tile")
      .forEach(tile => {
        tile.style.border = "none";
        tile.disabled = true;
      });

    $("hint").disabled = true;
    $("preview").disabled = true;

    vibrate(80);

    if (result.reward > 0) {

      message(
        "✦ Harika! +" +
        result.reward +
        " BP kazandın!"
      );

    } else {

      message("✦ Seviye tamamlandı!");

    }

    $("next").hidden = false;

    $("next").textContent =
      activeLevel.id < P.CONFIG.totalLevels
        ? "Sonraki seviye ▶"
        : "Haritaya dön";

  }

  $("hint").onclick = () => {

    if (finished || !imageSource) return;

    const wrong = order.findIndex(
      (value, index) => value !== index
    );

    if (wrong === -1) return;

    if (!P.useHint()) {

      message("Yetersiz puan · 25 BP gerekli");
      return;

    }

    const correct = order.indexOf(wrong);

    swap(wrong, correct);

    if (!finished) {
      message("✦ Bir parça doğru yerleştirildi.");
    }

    updateBalance();

  };

  $("preview").onclick = () => {

    if (
      finished ||
      !imageSource ||
      !$("photo").hidden
    ) return;

    if (!P.usePreview()) {

      message("Yetersiz puan · 10 BP gerekli");
      return;

    }

    $("photo").hidden = false;

    message("Orijinal resim · 5 saniye");

    clearTimeout(previewTimer);

    previewTimer = setTimeout(() => {

      $("photo").hidden = true;

      if (!finished) {
        message("Puzzle'a devam et.");
      }

    }, 5000);

    updateBalance();

  };

  $("back").onclick = showHome;

  $("next").onclick = () => {

    if (!finished || !activeLevel) return;

    const next = activeLevel.id + 1;

    if (
      next <= P.CONFIG.totalLevels &&
      P.isUnlocked(next)
    ) {

      startLevel(next);

    } else {

      showHome();

    }

  };

  window.addEventListener(
    "bloom:progress",
    updateBalance
  );

  renderHome();

})();
