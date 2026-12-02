import { siteConfig, songs, playlists } from "./songs.js";
import { validateSongs, getUniqueGenres, filterSongs, slugify } from "./utils.js";
import {
  applySiteConfig,
  renderSongList,
  renderFeaturedCards,
  renderGenreChips,
  renderCollectionCards,
  renderSongDetail,
  setActiveNav,
  setMainView,
  updatePlayerUI,
  updateProgressUI,
  renderQueuePanel,
  showToast
} from "./ui.js";
import { createPlayer } from "./player.js";

function parseRoute(hash) {
  const raw = (hash || "#/").replace(/^#/, "");
  const [pathPart, queryPart = ""] = raw.split("?");
  const cleanPath = pathPart.startsWith("/") ? pathPart : `/${pathPart}`;
  const params = new URLSearchParams(queryPart);

  if (cleanPath === "/search") {
    return { view: "search", query: params.get("q") || "" };
  }
  if (cleanPath === "/genres") {
    return { view: "genres" };
  }
  if (cleanPath.startsWith("/genre/")) {
    return { view: "genre", slug: decodeURIComponent(cleanPath.slice(7)) };
  }
  if (cleanPath === "/playlists") {
    return { view: "playlists" };
  }
  if (cleanPath.startsWith("/playlist/")) {
    return { view: "playlist", id: decodeURIComponent(cleanPath.slice(10)) };
  }
  if (cleanPath.startsWith("/song/")) {
    return { view: "song", id: decodeURIComponent(cleanPath.slice(6)) };
  }
  return { view: "home" };
}

function init() {
  validateSongs(songs);
  applySiteConfig(siteConfig);

  const allGenres = getUniqueGenres(songs);
  const songMap = new Map(songs.map((s) => [s.id, s]));

  let isSeeking = false;
  let searchQuery = "";
  let activeGenreSlug = "";
  let visibleSongs = [...songs];

  function syncMediaSession(state) {
    if (typeof navigator === "undefined" || !("mediaSession" in navigator)) return;
    const song = state.currentSong;
    if (!song) return;

    if (typeof MediaMetadata !== "undefined") {
      const coverUrl = new URL(song.cover || siteConfig.defaultCover || "assets/covers/default.svg", window.location.href).href;
      navigator.mediaSession.metadata = new MediaMetadata({
        title: song.title,
        artist: song.artist,
        album: song.album || siteConfig.title || "",
        artwork: [{ src: coverUrl }]
      });
    }
    navigator.mediaSession.playbackState = state.isPlaying ? "playing" : "paused";
  }

  const player = createPlayer({
    onStateChange: (state) => {
      updatePlayerUI(state, siteConfig);
      renderQueuePanel(state, siteConfig, {
        onJumpToIndex: (idx) => player.playSongAt(idx)
      });
      syncMediaSession(state);
    },
    onTimeUpdate: (state) => {
      updateProgressUI(state, isSeeking);
    },
    onError: (msg) => {
      showToast(msg);
    }
  });

  if (typeof navigator !== "undefined" && "mediaSession" in navigator) {
    const safeHandler = (action, fn) => {
      try {
        navigator.mediaSession.setActionHandler(action, fn);
      } catch {
        // Ignore unsupported Media Session action
      }
    };
    safeHandler("play", () => player.togglePlay());
    safeHandler("pause", () => player.togglePlay());
    safeHandler("previoustrack", () => player.prev());
    safeHandler("nexttrack", () => player.next());
    safeHandler("seekto", (details) => {
      if (details && typeof details.seekTime === "number") {
        player.seek(details.seekTime);
      }
    });
  }

  player.loadQueueOnly(songs);

  const searchInput = document.getElementById("search-input");
  const clearSearchBtn = document.getElementById("btn-clear-search");

  function renderSongContext(list, emptyMessage) {
    visibleSongs = list;
    const current = player.getState().currentSong;
    renderSongList(visibleSongs, siteConfig, {
      activeSongId: current ? current.id : null,
      emptyMessage,
      onSelectSong: (index) => {
        player.setQueue(visibleSongs, index);
      },
      onPlayNext: (song) => {
        player.playNext(song);
        showToast(`"${song.title}" akan diputar berikutnya.`);
      },
      onAddToQueue: (song) => {
        player.addToQueue(song);
        showToast(`"${song.title}" ditambahkan ke antrean.`);
      },
      onOpenDetail: (song) => {
        window.location.hash = `#/song/${encodeURIComponent(song.id)}`;
      }
    });
  }

  function renderFilteredList(title, { allowFeatured = false } = {}) {
    const filtered = filterSongs(songs, { query: searchQuery, genreSlug: activeGenreSlug });
    const showFeatured = allowFeatured && !searchQuery.trim() && !activeGenreSlug;
    setMainView({ title, showDiscovery: true, showFeatured, showGrid: false });
    if (showFeatured) {
      const featured = songs.slice(0, 6);
      renderFeaturedCards(featured, siteConfig, (index) => {
        player.setQueue(songs, index);
      });
    }
    renderGenreChips(allGenres, activeGenreSlug, (slug) => {
      activeGenreSlug = slug;
      if (slug) {
        window.location.hash = `#/genre/${encodeURIComponent(slug)}`;
      } else {
        window.location.hash = searchQuery ? `#/search?q=${encodeURIComponent(searchQuery)}` : "#/";
      }
    });

    const emptyMsg = searchQuery
      ? `Tidak ada lagu yang cocok dengan "${searchQuery}".`
      : "Tidak ada lagu pada genre ini.";
    renderSongContext(filtered, emptyMsg);
  }

  function copyShareLink(song) {
    const shareUrl = `${window.location.origin}${window.location.pathname}#/song/${encodeURIComponent(song.id)}`;
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard.writeText(shareUrl).then(
        () => showToast("Link lagu disalin."),
        () => showToast(`Link: ${shareUrl}`)
      );
      return;
    }
    showToast(`Link: ${shareUrl}`);
  }

  function handleRoute() {
    const route = parseRoute(window.location.hash);

    if (route.view === "song") {
      setActiveNav("");
      const song = songMap.get(route.id) || null;
      setMainView({ showDiscovery: false, showGrid: false, showDetail: true });
      renderSongDetail(song, siteConfig, {
        onPlay: (targetSong) => {
          const idx = songs.findIndex((s) => s.id === targetSong.id);
          if (idx !== -1) player.setQueue(songs, idx);
        },
        onShare: copyShareLink,
        onBack: () => {
          if (window.history.length > 1) {
            window.history.back();
          } else {
            window.location.hash = "#/";
          }
        }
      });
      return;
    }

    if (route.view === "playlists") {
      setActiveNav("playlists");
      setMainView({
        title: "Koleksi",
        subtitle: `${playlists.length} playlist`,
        showDiscovery: false,
        showGrid: true
      });
      const cards = playlists.map((pl) => {
        const count = Array.isArray(pl.songIds)
          ? pl.songIds.filter((id) => songMap.has(id)).length
          : 0;
        return {
          title: pl.name,
          description: pl.description || "",
          meta: `${count} lagu`,
          href: `#/playlist/${encodeURIComponent(pl.id)}`
        };
      });
      renderCollectionCards(cards, "Belum ada playlist di koleksi.");
      return;
    }

    if (route.view === "playlist") {
      setActiveNav("playlists");
      const pl = playlists.find((item) => item.id === route.id);
      if (!pl) {
        setMainView({ title: "Playlist tidak ditemukan", showDiscovery: false, showGrid: false });
        renderSongContext([], "Playlist yang diminta tidak ditemukan.");
        return;
      }
      const plSongs = (pl.songIds || []).map((id) => songMap.get(id)).filter(Boolean);
      setMainView({ title: pl.name, showDiscovery: false, showGrid: false });
      renderSongContext(plSongs, "Playlist ini belum memiliki lagu.");
      return;
    }

    if (route.view === "genres") {
      setActiveNav("genres");
      setMainView({
        title: "Genre",
        subtitle: `${allGenres.length} genre`,
        showDiscovery: false,
        showGrid: true
      });
      const cards = allGenres.map((g) => {
        const count = songs.filter(
          (s) => Array.isArray(s.genre) && s.genre.some((item) => slugify(item) === g.slug)
        ).length;
        return {
          title: g.label,
          meta: `${count} lagu`,
          href: `#/genre/${encodeURIComponent(g.slug)}`
        };
      });
      renderCollectionCards(cards, "Belum ada genre.");
      return;
    }

    if (route.view === "genre") {
      setActiveNav("genres");
      activeGenreSlug = route.slug;
      const found = allGenres.find((g) => g.slug === route.slug);
      renderFilteredList(found ? `Genre: ${found.label}` : "Filter Genre");
      return;
    }

    if (route.view === "search") {
      setActiveNav("search");
      if (route.query !== searchQuery) {
        searchQuery = route.query;
        if (searchInput) searchInput.value = searchQuery;
      }
      if (clearSearchBtn) clearSearchBtn.hidden = searchQuery.length === 0;
      renderFilteredList(searchQuery ? `Hasil: "${searchQuery}"` : "Cari Lagu");
      if (searchInput && !searchQuery) {
        searchInput.focus();
      }
      return;
    }

    // Home (#/)
    setActiveNav("home");
    activeGenreSlug = "";
    renderFilteredList("Semua Lagu", { allowFeatured: true });
  }

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      searchQuery = searchInput.value;
      if (clearSearchBtn) clearSearchBtn.hidden = searchQuery.length === 0;
      const route = parseRoute(window.location.hash);
      const title = route.view === "genre" ? document.getElementById("page-title")?.textContent || "Filter Genre" : (searchQuery ? `Hasil: "${searchQuery}"` : "Semua Lagu");
      renderFilteredList(title, { allowFeatured: route.view === "home" });
    });
  }

  if (clearSearchBtn) {
    clearSearchBtn.addEventListener("click", () => {
      searchQuery = "";
      if (searchInput) {
        searchInput.value = "";
        searchInput.focus();
      }
      clearSearchBtn.hidden = true;
      const route = parseRoute(window.location.hash);
      renderFilteredList(activeGenreSlug ? "Filter Genre" : "Semua Lagu", {
        allowFeatured: route.view === "home"
      });
    });
  }

  window.addEventListener("hashchange", handleRoute);
  handleRoute();

  const initialState = player.getState();
  updatePlayerUI(initialState, siteConfig);
  renderQueuePanel(initialState, siteConfig, {
    onJumpToIndex: (idx) => player.playSongAt(idx)
  });

  const playBtn = document.getElementById("btn-play");
  const prevBtn = document.getElementById("btn-prev");
  const nextBtn = document.getElementById("btn-next");
  const shuffleBtn = document.getElementById("btn-shuffle");
  const repeatBtn = document.getElementById("btn-repeat");
  const muteBtn = document.getElementById("btn-mute");
  const trackBtn = document.getElementById("player-track-btn");
  const detailBtn = document.getElementById("btn-detail");
  const queueBtn = document.getElementById("btn-queue");
  const closeQueueBtn = document.getElementById("btn-close-queue");
  const queuePanel = document.getElementById("queue-panel");
  const progressSlider = document.getElementById("progress-slider");
  const volumeSlider = document.getElementById("volume-slider");

  const fullPlayer = document.getElementById("full-player");
  const closeFullBtn = document.getElementById("btn-close-full-player");
  const fullPlayBtn = document.getElementById("full-btn-play");
  const fullPrevBtn = document.getElementById("full-btn-prev");
  const fullNextBtn = document.getElementById("full-btn-next");
  const fullShuffleBtn = document.getElementById("full-btn-shuffle");
  const fullRepeatBtn = document.getElementById("full-btn-repeat");
  const fullProgressSlider = document.getElementById("full-progress-slider");
  const fullDetailBtn = document.getElementById("full-btn-detail");
  const fullQueueBtn = document.getElementById("full-btn-queue");

  function setFullPlayerOpen(open) {
    if (!fullPlayer) return;
    fullPlayer.hidden = !open;
  }

  function handleCycleRepeat() {
    player.cycleRepeat();
    const mode = player.getState().repeat;
    const labels = {
      off: "Repeat: Mati",
      all: "Repeat: Semua lagu",
      one: "Repeat: Satu lagu"
    };
    showToast(labels[mode]);
  }

  if (playBtn) playBtn.addEventListener("click", () => player.togglePlay());
  if (prevBtn) prevBtn.addEventListener("click", () => player.prev());
  if (nextBtn) nextBtn.addEventListener("click", () => player.next());
  if (shuffleBtn) shuffleBtn.addEventListener("click", () => player.toggleShuffle());
  if (repeatBtn) repeatBtn.addEventListener("click", handleCycleRepeat);
  if (muteBtn) muteBtn.addEventListener("click", () => player.toggleMute());

  if (fullPlayBtn) fullPlayBtn.addEventListener("click", () => player.togglePlay());
  if (fullPrevBtn) fullPrevBtn.addEventListener("click", () => player.prev());
  if (fullNextBtn) fullNextBtn.addEventListener("click", () => player.next());
  if (fullShuffleBtn) fullShuffleBtn.addEventListener("click", () => player.toggleShuffle());
  if (fullRepeatBtn) fullRepeatBtn.addEventListener("click", handleCycleRepeat);
  if (closeFullBtn) closeFullBtn.addEventListener("click", () => setFullPlayerOpen(false));

  function openCurrentSongDetail() {
    const current = player.getState().currentSong;
    if (current) {
      setFullPlayerOpen(false);
      window.location.hash = `#/song/${encodeURIComponent(current.id)}`;
    }
  }

  if (trackBtn) {
    trackBtn.addEventListener("click", () => {
      if (window.innerWidth < 640) {
        setFullPlayerOpen(true);
      } else {
        openCurrentSongDetail();
      }
    });
  }
  if (detailBtn) detailBtn.addEventListener("click", openCurrentSongDetail);
  if (fullDetailBtn) fullDetailBtn.addEventListener("click", openCurrentSongDetail);

  function setQueueOpen(open) {
    if (!queuePanel || !queueBtn) return;
    queuePanel.hidden = !open;
    queueBtn.classList.toggle("is-active", open);
    queueBtn.setAttribute("aria-expanded", open ? "true" : "false");
  }

  if (queueBtn) {
    queueBtn.addEventListener("click", () => {
      setQueueOpen(queuePanel ? queuePanel.hidden : false);
    });
  }
  if (fullQueueBtn) {
    fullQueueBtn.addEventListener("click", () => {
      setFullPlayerOpen(false);
      setQueueOpen(true);
    });
  }
  if (closeQueueBtn) {
    closeQueueBtn.addEventListener("click", () => setQueueOpen(false));
  }

  function bindProgressSlider(slider) {
    if (!slider) return;
    slider.addEventListener("pointerdown", () => {
      isSeeking = true;
    });
    slider.addEventListener("input", () => {
      isSeeking = true;
      const val = Number(slider.value);
      const state = player.getState();
      updateProgressUI({ ...state, currentTime: val }, true);
    });
    slider.addEventListener("change", () => {
      const targetTime = Number(slider.value);
      isSeeking = false;
      player.seek(targetTime);
    });
    slider.addEventListener("pointercancel", () => {
      isSeeking = false;
    });
  }

  bindProgressSlider(progressSlider);
  bindProgressSlider(fullProgressSlider);

  if (volumeSlider) {
    volumeSlider.addEventListener("input", () => {
      player.setVolume(Number(volumeSlider.value) / 100);
    });
  }

  document.addEventListener("keydown", (e) => {
    const target = e.target;
    const tag = target && target.tagName ? target.tagName.toLowerCase() : "";
    if (tag === "input" || tag === "textarea" || (target && target.isContentEditable)) {
      return;
    }

    if (e.code === "Space") {
      e.preventDefault();
      player.togglePlay();
      return;
    }

    if (e.key === "ArrowLeft") {
      e.preventDefault();
      if (e.shiftKey) {
        player.prev();
      } else {
        const state = player.getState();
        player.seek(Math.max(0, state.currentTime - 5));
      }
      return;
    }

    if (e.key === "ArrowRight") {
      e.preventDefault();
      if (e.shiftKey) {
        player.next();
      } else {
        const state = player.getState();
        player.seek(state.currentTime + 5);
      }
      return;
    }

    if (e.key === "m" || e.key === "M") {
      player.toggleMute();
      return;
    }

    if (e.key === "Escape") {
      if (fullPlayer && !fullPlayer.hidden) {
        setFullPlayerOpen(false);
      } else if (queuePanel && !queuePanel.hidden) {
        setQueueOpen(false);
      }
    }
  });
}

init();
