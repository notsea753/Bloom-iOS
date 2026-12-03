
/* BLOOM 3.0 — PROGRESSION ENGINE */

"use strict";

(() => {
  const STORAGE_KEY = "bloom_progress_v3";

  const CONFIG = Object.freeze({
    totalMaps: 5,
    levelsPerMap: 50,
    totalLevels: 250,
    startingPoints: 100,
    hintCost: 25,
    previewCost: 10,
    mapReward: 500
  });

  const REWARDS = {
    9: 30,
    16: 50,
    25: 75,
    36: 100,
    64: 150
  };

  function initialState() {
    return {
      version: 3,
      points: CONFIG.startingPoints,
      unlockedLevel: 1,
      completedLevels: [],
      savedPuzzles: {}
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);

      if (!raw) return initialState();

      const data = JSON.parse(raw);

      if (data.version !== 3) {
        return initialState();
      }

      const completed = Array.isArray(data.completedLevels)
        ? [...new Set(data.completedLevels.filter(
            n => Number.isInteger(n) &&
            n >= 1 && n <= CONFIG.totalLevels
          ))]
        : [];

      let unlocked = 1;

      while (
        completed.includes(unlocked) &&
        unlocked < CONFIG.totalLevels
      ) {
        unlocked++;
      }

      return {
        version: 3,
        points: Number.isSafeInteger(data.points)
          ? Math.max(0, data.points)
          : CONFIG.startingPoints,
        unlockedLevel: unlocked,
        completedLevels: completed,
        savedPuzzles:
          data.savedPuzzles &&
          typeof data.savedPuzzles === "object"
            ? data.savedPuzzles
            : {}
      };

    } catch {
      return initialState();
    }
  }

  let state = load();

  function getState() {
    return JSON.parse(JSON.stringify(state));
  }

  function commit(next) {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(next)
    );

    state = next;

    window.dispatchEvent(
      new CustomEvent("bloom:progress", {
        detail: getState()
      })
    );
  }

  function validLevel(level) {
    return Number.isInteger(level) &&
      level >= 1 &&
      level <= CONFIG.totalLevels;
  }

  function getMap(level) {
    if (!validLevel(level)) return null;

    return Math.ceil(
      level / CONFIG.levelsPerMap
    );
  }

  function getPieces(level) {
    if (!validLevel(level)) return null;

    if (level <= 20) return 9;
    if (level <= 70) return 16;
    if (level <= 120) return 25;
    if (level <= 180) return 36;

    return 64;
  }

  function isCompleted(level) {
    return state.completedLevels.includes(level);
  }

  function isUnlocked(level) {
    return validLevel(level) &&
      level <= state.unlockedLevel;
  }

  function getLevel(level) {
    if (!validLevel(level)) return null;

    const pieces = getPieces(level);

    return {
      id: level,
      map: getMap(level),
      pieces,
      reward: REWARDS[pieces],
      image:
        "assets/levels/level-" +
        String(level).padStart(3, "0") +
        ".jpg",
      unlocked: isUnlocked(level),
      completed: isCompleted(level)
    };
  }

  function getMapLevels(map) {
    if (
      !Number.isInteger(map) ||
      map < 1 ||
      map > CONFIG.totalMaps
    ) return [];

    const start =
      (map - 1) * CONFIG.levelsPerMap + 1;

    return Array.from(
      { length: CONFIG.levelsPerMap },
      (_, i) => getLevel(start + i)
    );
  }

  function completeLevel(level) {
    if (!isUnlocked(level)) {
      return {
        success: false,
        reason: "locked"
      };
    }

    if (isCompleted(level)) {
      return {
        success: true,
        reward: 0,
        alreadyCompleted: true
      };
    }

    const next = getState();

    let reward = REWARDS[getPieces(level)];

    const mapCompleted =
      level % CONFIG.levelsPerMap === 0;

    if (mapCompleted) {
      reward += CONFIG.mapReward;
    }

    next.completedLevels.push(level);
    next.points += reward;

    next.unlockedLevel = Math.min(
      CONFIG.totalLevels,
      Math.max(next.unlockedLevel, level + 1)
    );

    delete next.savedPuzzles[level];

    commit(next);

    return {
      success: true,
      reward,
      mapCompleted,
      gameCompleted:
        next.completedLevels.length ===
        CONFIG.totalLevels,
      points: next.points,
      nextLevel:
        level < CONFIG.totalLevels
          ? level + 1
          : null
    };
  }

  function spendPoints(amount) {
    if (
      !Number.isSafeInteger(amount) ||
      amount <= 0 ||
      state.points < amount
    ) return false;

    const next = getState();

    next.points -= amount;

    commit(next);

    return true;
  }

  function useHint() {
    return spendPoints(CONFIG.hintCost);
  }

  function usePreview() {
    return spendPoints(CONFIG.previewCost);
  }

  function savePuzzle(level, order) {
    if (
      !isUnlocked(level) ||
      isCompleted(level) ||
      !Array.isArray(order)
    ) return false;

    const count = getPieces(level);

    if (
      order.length !== count ||
      new Set(order).size !== count ||
      !order.every(id =>
        Number.isInteger(id) &&
        id >= 0 &&
        id < count
      )
    ) return false;

    const next = getState();

    next.savedPuzzles[level] = [...order];

    commit(next);

    return true;
  }

  function getSavedPuzzle(level) {
    const order = state.savedPuzzles[level];

    return Array.isArray(order)
      ? [...order]
      : null;
  }

  window.BloomProgress = Object.freeze({
    CONFIG,
    getState,
    getMap,
    getPieces,
    getLevel,
    getMapLevels,
    isCompleted,
    isUnlocked,
    completeLevel,
    spendPoints,
    useHint,
    usePreview,
    savePuzzle,
    getSavedPuzzle
  });

})();
