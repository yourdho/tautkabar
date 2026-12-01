import { getStore } from "@netlify/blobs";

export interface InvitationTemplate {
  slug: string;
  title: string;
  event_date: string;
  event_time: string;
  event_end_time: string;
  location: string;
  address: string;
  maps_url: string;
  cover_image: string;
  opening_message: string;
  created_at: string;
  updated_at: string;
}

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const DEFAULT_TEMPLATES: InvitationTemplate[] = [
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

export function isValidSlug(slug: string): boolean {
  return slug !== "" && slug.length <= 80 && SLUG_PATTERN.test(slug);
}

function getTemplateStore() {
  return getStore({ name: "templates", consistency: "strong" });
}

async function ensureSeeded(): Promise<void> {
  const store = getTemplateStore();
  const seeded = await store.get("__seeded");
  if (seeded !== null) {
    return;
  }
  for (const tpl of DEFAULT_TEMPLATES) {
    const existing = await store.get(tpl.slug);
    if (existing === null) {
      await store.setJSON(tpl.slug, tpl);
    }
  }
  await store.set("__seeded", "1");
}

export async function listTemplates(): Promise<InvitationTemplate[]> {
  try {
    await ensureSeeded();
    const store = getTemplateStore();
    const { blobs } = await store.list();
    const items: InvitationTemplate[] = [];

    for (const blob of blobs) {
      if (blob.key === "__seeded" || !isValidSlug(blob.key)) {
        continue;
      }
      const data = (await store.get(blob.key, {
        type: "json",
        consistency: "strong",
      })) as InvitationTemplate | null;
      if (data && typeof data.title === "string") {
        items.push({ ...data, slug: blob.key });
      }
    }

    items.sort((a, b) => (b.updated_at || "").localeCompare(a.updated_at || ""));
    return items;
  } catch {
    return [...DEFAULT_TEMPLATES];
  }
}

export async function getTemplate(slug: string): Promise<InvitationTemplate | null> {
  if (!isValidSlug(slug)) {
    return null;
  }
  try {
    await ensureSeeded();
    const store = getTemplateStore();
    const data = (await store.get(slug, {
      type: "json",
      consistency: "strong",
    })) as InvitationTemplate | null;
    if (data && typeof data.title === "string") {
      return { ...data, slug };
    }
    return null;
  } catch {
    return DEFAULT_TEMPLATES.find((t) => t.slug === slug) ?? null;
  }
}

export async function saveTemplate(
  slug: string,
  input: Partial<InvitationTemplate>
): Promise<InvitationTemplate> {
  if (!isValidSlug(slug)) {
    throw new Error("Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung.");
  }
  await ensureSeeded();
  const store = getTemplateStore();
  const existing = await getTemplate(slug);
  const now = new Date().toISOString();

  const payload: InvitationTemplate = {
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

  await store.setJSON(slug, payload);
  return payload;
}

export async function deleteTemplate(slug: string): Promise<boolean> {
  if (!isValidSlug(slug)) {
    return false;
  }
  await ensureSeeded();
  const store = getTemplateStore();
  await store.delete(slug);
  return true;
}

export function formatIndonesianDate(dateStr: string): string {
  if (!dateStr) return "";
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) return dateStr;
  const date = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(date);
}
