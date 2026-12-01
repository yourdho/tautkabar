import fs from "node:fs";
import path from "node:path";

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const DEFAULT_TEMPLATES = [
  {
    slug: "nadhif-vina",
    title: "nadhif vina",
    event_date: "2028-10-05",
    event_time: "10:00",
    event_end_time: "15:00",
    location: "gedung mutiara",
    address: "garut jawa barat",
    maps_url: "https://maps.app.goo.gl/9Ctia527eKPpcNfh8",
    cover_image: "/assets/images/couple-pose.jpg",
    opening_message:
      "Tanpa mengurangi rasa hormat, kami mengundang Bapak/Ibu/Saudara/i untuk berkenan hadir dan memberikan doa restu pada hari bahagia kami.",
    created_at: "2026-12-01T14:27:48+07:00",
    updated_at: "2026-12-01T14:27:48+07:00",
  },
  {
    slug: "wahyu-riski",
    title: "Wahyu & Riski",
    event_date: "2027-12-12",
    event_time: "10:00",
    event_end_time: "13:00",
    location: "Pendopo Keraton Banyumas",
    address:
      "RT 10 RW 02, Desa Pajerukan, Kec. Kalibagor, Kab. Banyumas, Jawa Tengah 53191.",
    maps_url: "https://goo.gl/maps/ALZR6FJZU3kxVwN86",
    cover_image: "/assets/images/couple-cover.jpg",
    opening_message:
      "Tanpa mengurangi rasa hormat, kami mengundang Bapak/Ibu/Saudara/i untuk berkenan hadir dan memberikan doa restu pada acara pernikahan kami.",
    created_at: "2026-12-01T14:10:00+07:00",
    updated_at: "2026-12-01T14:10:00+07:00",
  },
];

export const LOCAL_COVER_PRESETS = [
  { label: "Cover Outdoor (Default)", path: "/assets/images/couple-cover.jpg" },
  { label: "Pasangan Studio", path: "/assets/images/couple-studio-avatar.jpg" },
  { label: "Pasangan Outdoor Penuh", path: "/assets/images/couple-outdoor.jpg" },
  { label: "Pasangan Pose Studio", path: "/assets/images/couple-pose.jpg" },
];

const TMP_DIR = "/tmp/tautkabar-templates";
const DELETED_MARKER = path.join(TMP_DIR, "__deleted.json");

export function isValidSlug(slug) {
  return typeof slug === "string" && slug !== "" && slug.length <= 80 && SLUG_PATTERN.test(slug);
}

function ensureTmpDir() {
  try {
    if (!fs.existsSync(TMP_DIR)) {
      fs.mkdirSync(TMP_DIR, { recursive: true });
    }
  } catch {
    // ignore
  }
}

function getDeletedSet() {
  try {
    if (fs.existsSync(DELETED_MARKER)) {
      const parsed = JSON.parse(fs.readFileSync(DELETED_MARKER, "utf8"));
      if (Array.isArray(parsed)) return new Set(parsed);
    }
  } catch {
    // ignore
  }
  return new Set();
}

function saveDeletedSet(set) {
  ensureTmpDir();
  try {
    fs.writeFileSync(DELETED_MARKER, JSON.stringify([...set]), "utf8");
  } catch {
    // ignore
  }
}

export function listTemplates() {
  const map = new Map();
  const deleted = getDeletedSet();

  for (const tpl of DEFAULT_TEMPLATES) {
    if (!deleted.has(tpl.slug)) {
      map.set(tpl.slug, { ...tpl });
    }
  }

  try {
    if (fs.existsSync(TMP_DIR)) {
      for (const file of fs.readdirSync(TMP_DIR)) {
        if (!file.endsWith(".json") || file === "__deleted.json") continue;
        const slug = file.slice(0, -5);
        if (!isValidSlug(slug) || deleted.has(slug)) continue;
        const raw = fs.readFileSync(path.join(TMP_DIR, file), "utf8");
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed.title === "string") {
          map.set(slug, { ...parsed, slug });
        }
      }
    }
  } catch {
    // ignore
  }

  return [...map.values()].sort((a, b) =>
    String(b.updated_at || "").localeCompare(String(a.updated_at || ""))
  );
}

export function getTemplate(slug) {
  if (!isValidSlug(slug)) return null;
  const deleted = getDeletedSet();
  if (deleted.has(slug)) return null;

  try {
    const tmpPath = path.join(TMP_DIR, `${slug}.json`);
    if (fs.existsSync(tmpPath)) {
      const parsed = JSON.parse(fs.readFileSync(tmpPath, "utf8"));
      if (parsed && typeof parsed.title === "string") {
        return { ...parsed, slug };
      }
    }
  } catch {
    // ignore
  }

  return DEFAULT_TEMPLATES.find((t) => t.slug === slug) ?? null;
}

export function saveTemplate(slug, input) {
  if (!isValidSlug(slug)) {
    throw new Error("Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung.");
  }
  ensureTmpDir();
  const existing = getTemplate(slug);
  const now = new Date().toISOString();

  const payload = {
    slug,
    title: String(input.title ?? "").trim(),
    event_date: String(input.event_date ?? "").trim(),
    event_time: String(input.event_time ?? "").trim(),
    event_end_time: String(input.event_end_time ?? "").trim(),
    location: String(input.location ?? "").trim(),
    address: String(input.address ?? "").trim(),
    maps_url: String(input.maps_url ?? "").trim(),
    cover_image: String(input.cover_image ?? "").trim(),
    opening_message: String(input.opening_message ?? "").trim(),
    created_at: String(input.created_at || existing?.created_at || now),
    updated_at: now,
  };

  fs.writeFileSync(path.join(TMP_DIR, `${slug}.json`), JSON.stringify(payload, null, 2), "utf8");

  const deleted = getDeletedSet();
  if (deleted.delete(slug)) {
    saveDeletedSet(deleted);
  }

  return payload;
}

export function deleteTemplate(slug) {
  if (!isValidSlug(slug)) return false;
  try {
    const tmpPath = path.join(TMP_DIR, `${slug}.json`);
    if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
  } catch {
    // ignore
  }
  const deleted = getDeletedSet();
  deleted.add(slug);
  saveDeletedSet(deleted);
  return true;
}

export function formatIndonesianDate(dateStr) {
  if (!dateStr) return "";
  const [y, m, d] = String(dateStr).split("-").map(Number);
  if (!y || !m || !d) return String(dateStr);
  const date = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(date);
}

export function getOrigin(req) {
  const proto = String(req.headers["x-forwarded-proto"] || "https").split(",")[0].trim();
  const host = String(req.headers["x-forwarded-host"] || req.headers.host || "localhost").split(",")[0].trim();
  return `${proto}://${host}`;
}
