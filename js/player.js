import { shuffleArray } from "./utils.js";

const STORAGE_KEY = "pmp_player_state";
const REPEAT_MODES = ["off", "all", "one"];

function readStoredState() {
  try {
    if (typeof localStorage === "undefined") return {};
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeStoredState(data) {
  try {
    if (typeof localStorage === "undefined") return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota or private mode errors
  }
}

/**
 * HTML5 Audio player engine (M2 + M3: shuffle, repeat, queue, persistence).
 */
export function createPlayer({ onStateChange, onTimeUpdate, onError } = {}) {
  const audio = typeof Audio !== "undefined" ? new Audio() : null;
  const saved = readStoredState();

  let originalQueue = [];
  let queue = [];
  let currentIndex = -1;
  let isPlaying = false;
  let volume = typeof saved.volume === "number" ? Math.max(0, Math.min(1, saved.volume)) : 0.8;
  let isMuted = Boolean(saved.isMuted);
  let shuffle = Boolean(saved.shuffle);
  let repeat = REPEAT_MODES.includes(saved.repeat) ? saved.repeat : "off";
  let consecutiveErrors = 0;

  if (audio) {
    audio.preload = "metadata";
    audio.volume = volume;
    audio.muted = isMuted;
    audio.loop = repeat === "one";
  }

  function getCurrentSong() {
    if (currentIndex >= 0 && currentIndex < queue.length) {
      return queue[currentIndex];
    }
    return null;
  }

  function persist() {
    const current = getCurrentSong();
    writeStoredState({
      volume,
      isMuted,
      shuffle,
      repeat,
      lastSongId: current ? current.id : saved.lastSongId || null
    });
  }

  function getState() {
    return {
      currentSong: getCurrentSong(),
      currentIndex,
      isPlaying,
      currentTime: audio ? audio.currentTime || 0 : 0,
      duration: audio && Number.isFinite(audio.duration) ? audio.duration : 0,
      volume,
      isMuted,
      shuffle,
      repeat,
      queue
    };
  }

  function emitState() {
    persist();
    if (onStateChange) {
      onStateChange(getState());
    }
  }

  function emitTime() {
    if (onTimeUpdate) {
      onTimeUpdate(getState());
    }
  }

  function buildShuffledQueue(sourceList, pinnedSong) {
    if (!pinnedSong) {
      return shuffleArray(sourceList);
    }
    const rest = sourceList.filter((item) => item.id !== pinnedSong.id);
    return [pinnedSong, ...shuffleArray(rest)];
  }

  function loadSongWithoutAutoplay(index) {
    if (index < 0 || index >= queue.length) return;
    currentIndex = index;
    const song = queue[currentIndex];
    isPlaying = false;
    if (audio) {
      audio.src = encodeURI(song.src);
      audio.load();
    }
    emitState();
    emitTime();
  }

  function playSongAt(index) {
    if (index < 0 || index >= queue.length) return;
    currentIndex = index;
    const song = queue[currentIndex];

    if (!audio) {
      isPlaying = true;
      emitState();
      return;
    }

    audio.src = encodeURI(song.src);
    audio.load();
    isPlaying = true;
    emitState();

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch((err) => {
        if (err && err.name === "AbortError") return;
        isPlaying = false;
        emitState();
      });
    }
  }

  function setQueue(songs, startIndex = 0) {
    originalQueue = Array.isArray(songs) ? [...songs] : [];
    if (originalQueue.length === 0) {
      queue = [];
      currentIndex = -1;
      isPlaying = false;
      if (audio) {
        audio.pause();
        audio.removeAttribute("src");
      }
      emitState();
      return;
    }

    const chosen = originalQueue[startIndex] || originalQueue[0];
    if (shuffle) {
      queue = buildShuffledQueue(originalQueue, chosen);
      currentIndex = 0;
    } else {
      queue = [...originalQueue];
      currentIndex = startIndex;
    }

    consecutiveErrors = 0;
    playSongAt(currentIndex);
  }

  function loadQueueOnly(songs) {
    originalQueue = Array.isArray(songs) ? [...songs] : [];
    const lastId = saved.lastSongId;
    const lastSong = lastId ? originalQueue.find((s) => s.id === lastId) : null;

    if (shuffle) {
      queue = buildShuffledQueue(originalQueue, lastSong);
    } else {
      queue = [...originalQueue];
    }

    if (lastSong) {
      const idx = queue.findIndex((s) => s.id === lastSong.id);
      if (idx !== -1) {
        loadSongWithoutAutoplay(idx);
        return;
      }
    }
    emitState();
  }

  function togglePlay() {
    if (currentIndex === -1) {
      if (queue.length > 0) {
        playSongAt(0);
      }
      return;
    }

    if (!audio) {
      isPlaying = !isPlaying;
      emitState();
      return;
    }

    if (audio.paused) {
      isPlaying = true;
      emitState();
      const p = audio.play();
      if (p && typeof p.catch === "function") {
        p.catch((err) => {
          if (err && err.name === "AbortError") return;
          isPlaying = false;
          emitState();
        });
      }
    } else {
      audio.pause();
      isPlaying = false;
      emitState();
    }
  }

  function next({ fromAuto = false } = {}) {
    if (queue.length === 0) return;

    if (repeat === "one") {
      if (audio) {
        audio.currentTime = 0;
        const p = audio.play();
        if (p && typeof p.catch === "function") {
          p.catch(() => {});
        }
      }
      isPlaying = true;
      emitTime();
      emitState();
      return;
    }

    if (currentIndex + 1 < queue.length) {
      playSongAt(currentIndex + 1);
      return;
    }

    if (repeat === "all") {
      playSongAt(0);
      return;
    }

    isPlaying = false;
    if (audio) {
      audio.pause();
      if (!fromAuto) {
        audio.currentTime = 0;
      }
    }
    emitState();
    emitTime();
  }

  function prev() {
    if (queue.length === 0 || currentIndex === -1) return;

    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0;
      emitTime();
      return;
    }

    if (currentIndex > 0) {
      playSongAt(currentIndex - 1);
      return;
    }

    if (repeat === "all" && queue.length > 1) {
      playSongAt(queue.length - 1);
      return;
    }

    if (audio) {
      audio.currentTime = 0;
      emitTime();
    }
  }

  function seek(seconds) {
    if (!audio || !Number.isFinite(audio.duration) || audio.duration <= 0) return;
    const clamped = Math.max(0, Math.min(seconds, audio.duration));
    audio.currentTime = clamped;
    emitTime();
  }

  function setVolume(value) {
    const clamped = Math.max(0, Math.min(1, value));
    volume = clamped;
    isMuted = clamped === 0;
    if (audio) {
      audio.volume = clamped;
      audio.muted = isMuted;
    }
    emitState();
  }

  function toggleMute() {
    isMuted = !isMuted;
    if (audio) {
      audio.muted = isMuted;
      if (!isMuted && volume === 0) {
        volume = 0.5;
        audio.volume = volume;
      }
    }
    emitState();
  }

  function toggleShuffle() {
    shuffle = !shuffle;
    const current = getCurrentSong();

    if (shuffle) {
      queue = buildShuffledQueue(originalQueue, current);
      currentIndex = current ? 0 : -1;
    } else {
      queue = [...originalQueue];
      currentIndex = current ? queue.findIndex((s) => s.id === current.id) : -1;
    }

    emitState();
  }

  function cycleRepeat() {
    const idx = REPEAT_MODES.indexOf(repeat);
    repeat = REPEAT_MODES[(idx + 1) % REPEAT_MODES.length];
    if (audio) {
      audio.loop = repeat === "one";
    }
    emitState();
  }

  function playNext(song) {
    if (!song) return;
    if (queue.length === 0 || currentIndex === -1) {
      setQueue([song], 0);
      return;
    }
    const insertAt = currentIndex + 1;
    queue.splice(insertAt, 0, song);
    originalQueue.push(song);
    emitState();
  }

  function addToQueue(song) {
    if (!song) return;
    if (queue.length === 0) {
      loadQueueOnly([song]);
      return;
    }
    queue.push(song);
    originalQueue.push(song);
    emitState();
  }

  if (audio) {
    audio.addEventListener("loadedmetadata", () => {
      emitState();
      emitTime();
    });

    audio.addEventListener("playing", () => {
      consecutiveErrors = 0;
      isPlaying = true;
      emitState();
    });

    audio.addEventListener("pause", () => {
      if (!audio.ended) {
        isPlaying = false;
        emitState();
      }
    });

    audio.addEventListener("timeupdate", () => {
      emitTime();
    });

    audio.addEventListener("ended", () => {
      next({ fromAuto: true });
    });

    audio.addEventListener("error", () => {
      const failedSong = getCurrentSong();
      consecutiveErrors += 1;
      isPlaying = false;

      if (onError && failedSong) {
        onError(`Gagal memutar "${failedSong.title}".`);
      }

      if (consecutiveErrors < queue.length && currentIndex + 1 < queue.length) {
        playSongAt(currentIndex + 1);
      } else {
        emitState();
      }
    });
  }

  return {
    setQueue,
    loadQueueOnly,
    playSongAt,
    togglePlay,
    next,
    prev,
    seek,
    setVolume,
    toggleMute,
    toggleShuffle,
    cycleRepeat,
    playNext,
    addToQueue,
    getState
  };
}
