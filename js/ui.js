import { formatDuration } from "./utils.js";

const PLAY_ICON = `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>`;
const PAUSE_ICON = `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M6 5h4v14H6zm8 0h4v14h-4z" /></svg>`;
const VOLUME_ON_ICON = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" /><path d="M15.54 8.46a5 5 0 0 1 0 7.07" /></svg>`;
const VOLUME_OFF_ICON = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" /><line x1="23" y1="9" x2="17" y2="15" /><line x1="17" y1="9" x2="23" y2="15" /></svg>`;
const REPEAT_ICON = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="17 1 21 5 17 9" /><path d="M3 11V9a4 4 0 0 1 4-4h14" /><polyline points="7 23 3 19 7 15" /><path d="M21 13v2a4 4 0 0 1-4 4H3" /></svg>`;
const REPEAT_ONE_ICON = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="17 1 21 5 17 9" /><path d="M3 11V9a4 4 0 0 1 4-4h14" /><polyline points="7 23 3 19 7 15" /><path d="M21 13v2a4 4 0 0 1-4 4H3" /><path d="M10.5 10.5L12 9v6" /><line x1="10.5" y1="15" x2="13.5" y2="15" /></svg>`;
const PLAY_NEXT_ICON = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h13M3 12h9M3 18h9" /><path d="M17 12v6l4-3z" /></svg>`;
const ADD_QUEUE_ICON = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h13M3 12h9M3 18h9" /><line x1="19" y1="12" x2="19" y2="18" /><line x1="16" y1="15" x2="22" y2="15" /></svg>`;
const DETAIL_ICON = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /></svg>`;

let toastTimer = null;

/**
 * Apply siteConfig values (title, accent color) to the document.
 */
export function applySiteConfig(siteConfig) {
  if (siteConfig.title) {
    document.title = siteConfig.title;
    const titleEl = document.getElementById("site-title");
    if (titleEl) {
      titleEl.textContent = siteConfig.title;
    }
  }

  if (siteConfig.accentColor) {
    document.documentElement.style.setProperty("--accent", siteConfig.accentColor);
  }
}

/**
 * Render song list items into #song-list.
 */
export function renderSongList(
  songs,
  siteConfig,
  { activeSongId = null, emptyMessage = "Belum ada lagu di koleksi.", onSelectSong, onPlayNext, onAddToQueue, onOpenDetail } = {}
) {
  const listEl = document.getElementById("song-list");
  const countEl = document.getElementById("song-count");
  if (!listEl) return;

  if (countEl) {
    countEl.textContent = `${songs.length} lagu`;
  }

  listEl.innerHTML = "";

  if (songs.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty-state";
    empty.textContent = emptyMessage;
    listEl.appendChild(empty);
    return;
  }

  const fragment = document.createDocumentFragment();
  const defaultCover = siteConfig.defaultCover || "assets/covers/default.svg";

  songs.forEach((song, index) => {
    const item = document.createElement("li");
    item.className = "song-row";
    if (song.id === activeSongId) {
      item.classList.add("is-active");
    }
    item.dataset.songId = song.id;
    item.tabIndex = 0;

    item.addEventListener("click", () => {
      if (onSelectSong) onSelectSong(index);
    });

    item.addEventListener("keydown", (e) => {
      if (e.target !== item) return;
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (onSelectSong) onSelectSong(index);
      }
    });

    const indexEl = document.createElement("span");
    indexEl.className = "song-index";
    indexEl.textContent = String(index + 1);

    const primaryEl = document.createElement("div");
    primaryEl.className = "song-primary";

    const coverEl = document.createElement("img");
    coverEl.className = "song-cover";
    coverEl.src = song.cover || defaultCover;
    coverEl.alt = `Cover ${song.title}`;
    coverEl.width = 40;
    coverEl.height = 40;
    coverEl.loading = "lazy";
    coverEl.addEventListener("error", () => {
      if (coverEl.src !== defaultCover) {
        coverEl.src = defaultCover;
      }
    });

    const textEl = document.createElement("div");
    textEl.className = "song-text";

    const titleEl = document.createElement("div");
    titleEl.className = "song-title";
    titleEl.textContent = song.title;

    const artistMobileEl = document.createElement("div");
    artistMobileEl.className = "song-artist-mobile";
    artistMobileEl.textContent = song.artist;

    textEl.appendChild(titleEl);
    textEl.appendChild(artistMobileEl);
    primaryEl.appendChild(coverEl);
    primaryEl.appendChild(textEl);

    const artistEl = document.createElement("span");
    artistEl.className = "song-artist";
    artistEl.textContent = song.artist;

    const albumEl = document.createElement("span");
    albumEl.className = "song-album";
    albumEl.textContent = song.album || "-";

    const durationEl = document.createElement("span");
    durationEl.className = "song-duration";
    durationEl.textContent = formatDuration(song.duration);

    const actionsEl = document.createElement("div");
    actionsEl.className = "song-actions";

    const playNextBtn = document.createElement("button");
    playNextBtn.type = "button";
    playNextBtn.className = "row-action-btn";
    playNextBtn.innerHTML = PLAY_NEXT_ICON;
    playNextBtn.title = "Putar berikutnya";
    playNextBtn.setAttribute("aria-label", `Putar berikutnya: ${song.title}`);
    playNextBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (onPlayNext) onPlayNext(song);
    });

    const addQueueBtn = document.createElement("button");
    addQueueBtn.type = "button";
    addQueueBtn.className = "row-action-btn";
    addQueueBtn.innerHTML = ADD_QUEUE_ICON;
    addQueueBtn.title = "Tambah ke antrean";
    addQueueBtn.setAttribute("aria-label", `Tambah ke antrean: ${song.title}`);
    addQueueBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (onAddToQueue) onAddToQueue(song);
    });

    const detailBtn = document.createElement("button");
    detailBtn.type = "button";
    detailBtn.className = "row-action-btn";
    detailBtn.innerHTML = DETAIL_ICON;
    detailBtn.title = "Detail & lirik";
    detailBtn.setAttribute("aria-label", `Detail lagu: ${song.title}`);
    detailBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (onOpenDetail) onOpenDetail(song);
    });

    actionsEl.appendChild(playNextBtn);
    actionsEl.appendChild(addQueueBtn);
    actionsEl.appendChild(detailBtn);

    item.appendChild(indexEl);
    item.appendChild(primaryEl);
    item.appendChild(artistEl);
    item.appendChild(albumEl);
    item.appendChild(durationEl);
    item.appendChild(actionsEl);

    fragment.appendChild(item);
  });

  listEl.appendChild(fragment);
}

/**
 * Highlight active song row and update its duration cell if known.
 */
export function updateActiveSongRow(songId, duration) {
  const rows = document.querySelectorAll("#song-list .song-row");
  rows.forEach((row) => {
    const isMatch = row.dataset.songId === songId;
    row.classList.toggle("is-active", isMatch);
    if (isMatch && typeof duration === "number" && Number.isFinite(duration) && duration > 0) {
      const durEl = row.querySelector(".song-duration");
      if (durEl && durEl.textContent === "--:--") {
        durEl.textContent = formatDuration(duration);
      }
    }
  });
}

/**
 * Update player bar UI from player state.
 */
export function updatePlayerUI(state, siteConfig) {
  const defaultCover = siteConfig.defaultCover || "assets/covers/default.svg";
  const coverEl = document.getElementById("player-cover");
  const titleEl = document.getElementById("player-title");
  const artistEl = document.getElementById("player-artist");
  const playBtn = document.getElementById("btn-play");
  const prevBtn = document.getElementById("btn-prev");
  const nextBtn = document.getElementById("btn-next");
  const shuffleBtn = document.getElementById("btn-shuffle");
  const repeatBtn = document.getElementById("btn-repeat");
  const progressSlider = document.getElementById("progress-slider");
  const trackBtn = document.getElementById("player-track-btn");
  const detailBtn = document.getElementById("btn-detail");
  const muteBtn = document.getElementById("btn-mute");
  const volumeSlider = document.getElementById("volume-slider");

  // Mobile Full Player elements
  const fullCoverEl = document.getElementById("full-player-cover");
  const fullTitleEl = document.getElementById("full-player-title");
  const fullArtistEl = document.getElementById("full-player-artist");
  const fullPlayBtn = document.getElementById("full-btn-play");
  const fullPrevBtn = document.getElementById("full-btn-prev");
  const fullNextBtn = document.getElementById("full-btn-next");
  const fullShuffleBtn = document.getElementById("full-btn-shuffle");
  const fullRepeatBtn = document.getElementById("full-btn-repeat");
  const fullProgressSlider = document.getElementById("full-progress-slider");

  const hasSong = Boolean(state.currentSong);
  const hasQueue = Array.isArray(state.queue) && state.queue.length > 0;
  const coverSrc = (state.currentSong && state.currentSong.cover) || defaultCover;
  const coverAlt = state.currentSong ? `Cover ${state.currentSong.title}` : "Cover lagu aktif";
  const songTitle = state.currentSong ? state.currentSong.title : "Belum ada lagu";
  const songArtist = state.currentSong ? state.currentSong.artist : "Pilih lagu dari daftar";

  if (coverEl) {
    coverEl.src = coverSrc;
    coverEl.alt = coverAlt;
  }
  if (titleEl) titleEl.textContent = songTitle;
  if (artistEl) artistEl.textContent = songArtist;

  if (fullCoverEl) {
    fullCoverEl.src = coverSrc;
    fullCoverEl.alt = coverAlt;
  }
  if (fullTitleEl) fullTitleEl.textContent = songTitle;
  if (fullArtistEl) fullArtistEl.textContent = songArtist;

  const playIcon = state.isPlaying ? PAUSE_ICON : PLAY_ICON;
  const playLabel = state.isPlaying ? "Jeda lagu" : "Putar lagu";

  if (playBtn) {
    playBtn.disabled = !hasQueue;
    playBtn.innerHTML = playIcon;
    playBtn.setAttribute("aria-label", playLabel);
  }
  if (fullPlayBtn) {
    fullPlayBtn.disabled = !hasQueue;
    fullPlayBtn.innerHTML = playIcon;
    fullPlayBtn.setAttribute("aria-label", playLabel);
  }

  if (prevBtn) prevBtn.disabled = !hasSong;
  if (nextBtn) nextBtn.disabled = !hasSong;
  if (progressSlider) progressSlider.disabled = !hasSong;
  if (fullPrevBtn) fullPrevBtn.disabled = !hasSong;
  if (fullNextBtn) fullNextBtn.disabled = !hasSong;
  if (fullProgressSlider) fullProgressSlider.disabled = !hasSong;
  if (trackBtn) trackBtn.disabled = !hasSong;
  if (detailBtn) detailBtn.disabled = !hasSong;

  if (shuffleBtn) {
    shuffleBtn.classList.toggle("is-active", Boolean(state.shuffle));
    shuffleBtn.setAttribute("aria-pressed", state.shuffle ? "true" : "false");
  }
  if (fullShuffleBtn) {
    fullShuffleBtn.classList.toggle("is-active", Boolean(state.shuffle));
    fullShuffleBtn.setAttribute("aria-pressed", state.shuffle ? "true" : "false");
  }

  const mode = state.repeat || "off";
  const repeatIcon = mode === "one" ? REPEAT_ONE_ICON : REPEAT_ICON;
  const labelMap = {
    off: "Mode ulangi: mati",
    all: "Mode ulangi: semua lagu",
    one: "Mode ulangi: satu lagu"
  };

  if (repeatBtn) {
    repeatBtn.classList.toggle("is-active", mode !== "off");
    repeatBtn.innerHTML = repeatIcon;
    repeatBtn.setAttribute("aria-label", labelMap[mode]);
    repeatBtn.title = labelMap[mode];
  }
  if (fullRepeatBtn) {
    fullRepeatBtn.classList.toggle("is-active", mode !== "off");
    fullRepeatBtn.innerHTML = repeatIcon;
    fullRepeatBtn.setAttribute("aria-label", labelMap[mode]);
  }

  if (muteBtn) {
    const muted = state.isMuted || state.volume === 0;
    muteBtn.innerHTML = muted ? VOLUME_OFF_ICON : VOLUME_ON_ICON;
    muteBtn.setAttribute("aria-label", muted ? "Aktifkan suara" : "Bisukan suara");
  }
  if (volumeSlider) {
    volumeSlider.value = String(Math.round((state.isMuted ? 0 : state.volume) * 100));
  }

  updateActiveSongRow(state.currentSong ? state.currentSong.id : null, state.duration);
}

/**
 * Render queue panel contents (#queue-body).
 */
export function renderQueuePanel(state, siteConfig, { onJumpToIndex } = {}) {
  const bodyEl = document.getElementById("queue-body");
  if (!bodyEl) return;

  const defaultCover = siteConfig.defaultCover || "assets/covers/default.svg";
  const queue = Array.isArray(state.queue) ? state.queue : [];
  const currentIndex = state.currentIndex;

  bodyEl.innerHTML = "";

  if (queue.length === 0) {
    const empty = document.createElement("p");
    empty.className = "queue-empty";
    empty.textContent = "Antrean kosong.";
    bodyEl.appendChild(empty);
    return;
  }

  if (state.currentSong) {
    const nowTitle = document.createElement("h3");
    nowTitle.className = "queue-section-title";
    nowTitle.textContent = "Sedang diputar";
    bodyEl.appendChild(nowTitle);

    const nowList = document.createElement("ul");
    nowList.className = "queue-list";
    nowList.appendChild(createQueueItem(state.currentSong, currentIndex, true, defaultCover, onJumpToIndex));
    bodyEl.appendChild(nowList);
  }

  const nextStart = currentIndex >= 0 ? currentIndex + 1 : 0;
  const upcoming = queue.slice(nextStart);

  const nextTitle = document.createElement("h3");
  nextTitle.className = "queue-section-title";
  nextTitle.textContent = "Berikutnya";
  bodyEl.appendChild(nextTitle);

  if (upcoming.length === 0) {
    const emptyNext = document.createElement("p");
    emptyNext.className = "queue-empty";
    emptyNext.textContent = "Tidak ada lagu berikutnya.";
    bodyEl.appendChild(emptyNext);
    return;
  }

  const nextList = document.createElement("ul");
  nextList.className = "queue-list";
  upcoming.forEach((song, offset) => {
    const queueIdx = nextStart + offset;
    nextList.appendChild(createQueueItem(song, queueIdx, false, defaultCover, onJumpToIndex));
  });
  bodyEl.appendChild(nextList);
}

function createQueueItem(song, queueIdx, isCurrent, defaultCover, onJumpToIndex) {
  const li = document.createElement("li");
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = `queue-item${isCurrent ? " is-current" : ""}`;
  btn.addEventListener("click", () => {
    if (onJumpToIndex) onJumpToIndex(queueIdx);
  });

  const img = document.createElement("img");
  img.className = "queue-item-cover";
  img.src = song.cover || defaultCover;
  img.alt = "";
  img.width = 36;
  img.height = 36;

  const meta = document.createElement("div");
  meta.className = "queue-item-meta";

  const title = document.createElement("div");
  title.className = "queue-item-title";
  title.textContent = song.title;

  const artist = document.createElement("div");
  artist.className = "queue-item-artist";
  artist.textContent = song.artist;

  meta.appendChild(title);
  meta.appendChild(artist);
  btn.appendChild(img);
  btn.appendChild(meta);
  li.appendChild(btn);
  return li;
}

/**
 * Update progress bar and time labels (both bottom bar and mobile full player).
 */
export function updateProgressUI(state, isSeeking) {
  const currentEl = document.getElementById("time-current");
  const durationEl = document.getElementById("time-duration");
  const slider = document.getElementById("progress-slider");
  const fullCurrentEl = document.getElementById("full-time-current");
  const fullDurationEl = document.getElementById("full-time-duration");
  const fullSlider = document.getElementById("full-progress-slider");

  const duration = state.duration > 0 ? state.duration : 0;
  const currentTime = state.currentTime > 0 ? state.currentTime : 0;
  const curText = formatDuration(currentTime);
  const durText = duration > 0 ? formatDuration(duration) : "0:00";

  if (currentEl) currentEl.textContent = curText;
  if (durationEl) durationEl.textContent = durText;
  if (fullCurrentEl) fullCurrentEl.textContent = curText;
  if (fullDurationEl) fullDurationEl.textContent = durText;

  if (!isSeeking) {
    const maxVal = duration > 0 ? String(duration) : "100";
    const curVal = duration > 0 ? String(Math.min(currentTime, duration)) : "0";
    if (slider) {
      slider.max = maxVal;
      slider.value = curVal;
    }
    if (fullSlider) {
      fullSlider.max = maxVal;
      fullSlider.value = curVal;
    }
  }
}

/**
 * Render featured cover cards on Home (#featured-grid).
 */
export function renderFeaturedCards(songs, siteConfig, onSelectSong) {
  const grid = document.getElementById("featured-grid");
  if (!grid) return;

  grid.innerHTML = "";
  const defaultCover = siteConfig.defaultCover || "assets/covers/default.svg";

  songs.forEach((song, index) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "featured-card";
    card.addEventListener("click", () => {
      if (onSelectSong) onSelectSong(index);
    });

    const coverWrap = document.createElement("div");
    coverWrap.className = "featured-cover-wrap";

    const img = document.createElement("img");
    img.className = "featured-cover";
    img.src = song.cover || defaultCover;
    img.alt = `Cover ${song.title}`;
    img.loading = "lazy";
    img.addEventListener("error", () => {
      if (img.src !== defaultCover) img.src = defaultCover;
    });

    const badge = document.createElement("span");
    badge.className = "featured-play-badge";
    badge.setAttribute("aria-hidden", "true");
    badge.innerHTML = `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>`;

    coverWrap.appendChild(img);
    coverWrap.appendChild(badge);

    const title = document.createElement("div");
    title.className = "featured-title";
    title.textContent = song.title;

    const meta = document.createElement("div");
    meta.className = "featured-meta";
    meta.textContent =
      Array.isArray(song.genre) && song.genre.length > 0 ? song.genre.join(" · ") : song.artist;

    card.appendChild(coverWrap);
    card.appendChild(title);
    card.appendChild(meta);
    grid.appendChild(card);
  });
}

/**
 * Render genre filter chips into #genre-chips.
 */
export function renderGenreChips(genres, activeSlug, onSelectGenre) {
  const container = document.getElementById("genre-chips");
  if (!container) return;

  container.innerHTML = "";
  const items = [{ slug: "", label: "Semua" }, ...genres];

  items.forEach(({ slug, label }) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `genre-chip${slug === activeSlug ? " is-active" : ""}`;
    btn.setAttribute("role", "tab");
    btn.setAttribute("aria-selected", slug === activeSlug ? "true" : "false");
    btn.textContent = label;
    btn.addEventListener("click", () => {
      if (onSelectGenre) onSelectGenre(slug);
    });
    container.appendChild(btn);
  });
}

/**
 * Render collection cards (playlists or genres) into #collection-grid.
 */
export function renderCollectionCards(cards, emptyText) {
  const grid = document.getElementById("collection-grid");
  if (!grid) return;

  grid.innerHTML = "";

  if (cards.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = emptyText;
    grid.appendChild(empty);
    return;
  }

  cards.forEach((card) => {
    const link = document.createElement("a");
    link.className = "collection-card";
    link.href = card.href;

    const title = document.createElement("div");
    title.className = "collection-card-title";
    title.textContent = card.title;

    link.appendChild(title);

    if (card.description) {
      const desc = document.createElement("div");
      desc.className = "collection-card-desc";
      desc.textContent = card.description;
      link.appendChild(desc);
    }

    if (card.meta) {
      const meta = document.createElement("div");
      meta.className = "collection-card-meta";
      meta.textContent = card.meta;
      link.appendChild(meta);
    }

    grid.appendChild(link);
  });
}

/**
 * Update active navigation link across sidebar and mobile bottom nav.
 */
export function setActiveNav(navKey) {
  document.querySelectorAll("[data-nav]").forEach((el) => {
    const isActive = el.dataset.nav === navKey;
    el.classList.toggle("is-active", isActive);
    if (isActive) {
      el.setAttribute("aria-current", "page");
    } else {
      el.removeAttribute("aria-current");
    }
  });
}

/**
 * Toggle visibility between song list view, collection grid view, and song detail view.
 */
export function setMainView({
  title = "",
  subtitle = "",
  showDiscovery = true,
  showFeatured = false,
  showGrid = false,
  showDetail = false
}) {
  const headerEl = document.querySelector(".page-header");
  const titleEl = document.getElementById("page-title");
  const subtitleEl = document.getElementById("song-count");
  const discoveryEl = document.getElementById("discovery-bar");
  const featuredEl = document.getElementById("home-featured");
  const gridEl = document.getElementById("collection-grid");
  const detailEl = document.getElementById("song-detail");
  const listSectionEl = document.getElementById("song-list-section");

  if (headerEl) headerEl.hidden = showDetail;
  if (titleEl && title) titleEl.textContent = title;
  if (subtitleEl && subtitle) subtitleEl.textContent = subtitle;
  if (discoveryEl) discoveryEl.hidden = !showDiscovery || showDetail;
  if (featuredEl) featuredEl.hidden = !showFeatured || showDetail;
  if (gridEl) gridEl.hidden = !showGrid || showDetail;
  if (detailEl) detailEl.hidden = !showDetail;
  if (listSectionEl) listSectionEl.hidden = showGrid || showDetail;
}

/**
 * Render song detail view (#song-detail). Hides description or lyrics blocks when empty.
 */
export function renderSongDetail(song, siteConfig, { onPlay, onShare, onBack } = {}) {
  const container = document.getElementById("song-detail");
  if (!container) return;

  container.innerHTML = "";

  const backBtn = document.createElement("button");
  backBtn.type = "button";
  backBtn.className = "detail-back-btn";
  backBtn.textContent = "Kembali";
  backBtn.addEventListener("click", () => {
    if (onBack) onBack();
  });
  container.appendChild(backBtn);

  if (!song) {
    const notFound = document.createElement("p");
    notFound.className = "empty-state";
    notFound.textContent = "Lagu tidak ditemukan.";
    container.appendChild(notFound);
    return;
  }

  const defaultCover = siteConfig.defaultCover || "assets/covers/default.svg";

  const hero = document.createElement("div");
  hero.className = "detail-hero";

  const cover = document.createElement("img");
  cover.className = "detail-cover";
  cover.src = song.cover || defaultCover;
  cover.alt = `Cover ${song.title}`;
  cover.width = 140;
  cover.height = 140;
  cover.addEventListener("error", () => {
    if (cover.src !== defaultCover) cover.src = defaultCover;
  });

  const info = document.createElement("div");
  info.className = "detail-info";

  const title = document.createElement("h1");
  title.className = "detail-title";
  title.textContent = song.title;

  const artist = document.createElement("p");
  artist.className = "detail-artist";
  artist.textContent = song.artist;

  info.appendChild(title);
  info.appendChild(artist);

  if (Array.isArray(song.genre) && song.genre.length > 0) {
    const genreWrap = document.createElement("div");
    genreWrap.className = "detail-genres";
    song.genre.forEach((g) => {
      const chip = document.createElement("a");
      chip.className = "detail-genre-chip";
      chip.href = `#/genre/${encodeURIComponent(g.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""))}`;
      chip.textContent = g;
      genreWrap.appendChild(chip);
    });
    info.appendChild(genreWrap);
  }

  const actions = document.createElement("div");
  actions.className = "detail-actions";

  const playBtn = document.createElement("button");
  playBtn.type = "button";
  playBtn.className = "btn-primary";
  playBtn.textContent = "Putar";
  playBtn.addEventListener("click", () => {
    if (onPlay) onPlay(song);
  });

  const shareBtn = document.createElement("button");
  shareBtn.type = "button";
  shareBtn.className = "btn-secondary";
  shareBtn.textContent = "Salin link";
  shareBtn.addEventListener("click", () => {
    if (onShare) onShare(song);
  });

  actions.appendChild(playBtn);
  actions.appendChild(shareBtn);
  info.appendChild(actions);

  hero.appendChild(cover);
  hero.appendChild(info);
  container.appendChild(hero);

  const metaItems = [];
  if (song.album) metaItems.push({ label: "Album", value: song.album });
  if (song.year) metaItems.push({ label: "Tahun", value: String(song.year) });
  if (typeof song.duration === "number" && Number.isFinite(song.duration)) {
    metaItems.push({ label: "Durasi", value: formatDuration(song.duration) });
  }
  if (song.addedAt) metaItems.push({ label: "Ditambahkan", value: song.addedAt });
  if (Array.isArray(song.tags) && song.tags.length > 0) {
    metaItems.push({ label: "Tag", value: song.tags.join(", ") });
  }

  if (metaItems.length > 0) {
    const metaGrid = document.createElement("div");
    metaGrid.className = "detail-meta-grid";
    metaItems.forEach((item) => {
      const card = document.createElement("div");
      card.className = "detail-meta-item";

      const lbl = document.createElement("div");
      lbl.className = "detail-meta-label";
      lbl.textContent = item.label;

      const val = document.createElement("div");
      val.className = "detail-meta-value";
      val.textContent = item.value;

      card.appendChild(lbl);
      card.appendChild(val);
      metaGrid.appendChild(card);
    });
    container.appendChild(metaGrid);
  }

  if (song.description && song.description.trim() !== "") {
    const descBlock = document.createElement("div");
    descBlock.className = "detail-block";

    const descTitle = document.createElement("h2");
    descTitle.className = "detail-block-title";
    descTitle.textContent = "Deskripsi";

    const descText = document.createElement("p");
    descText.className = "detail-description";
    descText.textContent = song.description;

    descBlock.appendChild(descTitle);
    descBlock.appendChild(descText);
    container.appendChild(descBlock);
  }

  if (song.lyrics && song.lyrics.trim() !== "") {
    const lyricsBlock = document.createElement("div");
    lyricsBlock.className = "detail-block";

    const lyricsTitle = document.createElement("h2");
    lyricsTitle.className = "detail-block-title";
    lyricsTitle.textContent = "Lirik";

    const lyricsPre = document.createElement("pre");
    lyricsPre.className = "detail-lyrics";
    lyricsPre.textContent = song.lyrics;

    lyricsBlock.appendChild(lyricsTitle);
    lyricsBlock.appendChild(lyricsPre);
    container.appendChild(lyricsBlock);
  }
}

/**
 * Show a brief non-blocking toast message.
 */
export function showToast(message) {
  const toastEl = document.getElementById("toast");
  if (!toastEl) return;

  toastEl.textContent = message;
  toastEl.hidden = false;

  if (toastTimer) {
    clearTimeout(toastTimer);
  }
  toastTimer = setTimeout(() => {
    toastEl.hidden = true;
  }, 3500);
}
