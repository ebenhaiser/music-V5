/**
 * Format duration in seconds to m:ss.
 * Returns "--:--" when duration is not available.
 */
export function formatDuration(seconds) {
  if (typeof seconds !== "number" || !Number.isFinite(seconds) || seconds < 0) {
    return "--:--";
  }
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

/**
 * Fisher-Yates shuffle returning a new array without mutating the input.
 */
export function shuffleArray(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Convert a string into a URL-safe lowercase slug.
 */
export function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Extract sorted unique genres from songs array (PRD 7.3).
 */
export function getUniqueGenres(songs) {
  const map = new Map();
  for (const song of songs) {
    if (!Array.isArray(song.genre)) continue;
    for (const g of song.genre) {
      if (typeof g !== "string") continue;
      const label = g.trim();
      if (!label) continue;
      const slug = slugify(label);
      if (slug && !map.has(slug)) {
        map.set(slug, label);
      }
    }
  }
  return Array.from(map.entries())
    .map(([slug, label]) => ({ slug, label }))
    .sort((a, b) => a.label.localeCompare(b.label));
}

/**
 * Filter songs by search query (title, artist, album, genre, tags) and optional genre slug.
 */
export function filterSongs(songs, { query = "", genreSlug = "" } = {}) {
  const q = query.trim().toLowerCase();

  return songs.filter((song) => {
    if (genreSlug) {
      const genres = Array.isArray(song.genre) ? song.genre.map(slugify) : [];
      if (!genres.includes(genreSlug)) return false;
    }

    if (!q) return true;

    const haystack = [
      song.title,
      song.artist,
      song.album,
      ...(Array.isArray(song.genre) ? song.genre : []),
      ...(Array.isArray(song.tags) ? song.tags : [])
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return haystack.includes(q);
  });
}

/**
 * Validate song entries per PRD 7.3:
 * warn in console if required fields are missing or id is duplicated.
 */
export function validateSongs(songs) {
  if (!Array.isArray(songs)) {
    console.warn("songs.js: songs harus berupa array.");
    return;
  }

  const seenIds = new Set();
  const requiredFields = ["id", "title", "artist", "src"];

  songs.forEach((song, index) => {
    for (const field of requiredFields) {
      if (!song || typeof song[field] !== "string" || song[field].trim() === "") {
        console.warn(`songs.js: Lagu pada indeks ${index} kekurangan field wajib "${field}".`);
      }
    }

    if (song && typeof song.id === "string" && song.id.trim() !== "") {
      if (seenIds.has(song.id)) {
        console.warn(`songs.js: ID lagu duplikat "${song.id}".`);
      } else {
        seenIds.add(song.id);
      }
    }
  });
}
