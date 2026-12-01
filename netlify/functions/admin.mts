import { createHmac, timingSafeEqual } from "node:crypto";
import type { Config, Context } from "@netlify/functions";
import {
  deleteTemplate,
  formatIndonesianDate,
  getTemplate,
  isValidSlug,
  listTemplates,
  saveTemplate,
} from "../lib/templates.mts";
import {
  escapeHtml,
  render404Html,
  renderAdminFormHtml,
  renderAdminLayout,
  resolveCoverImage,
} from "../lib/renderers.mts";

const COOKIE_NAME = "tautkabar_admin";

function signToken(secret: string, expiresAt: number): string {
  const payload = String(expiresAt);
  const sig = createHmac("sha256", secret).update(payload).digest("hex");
  return `${payload}.${sig}`;
}

function verifyToken(token: string | undefined, secret: string): boolean {
  if (!token || !secret) return false;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return false;
  const exp = Number(payload);
  if (!Number.isFinite(exp) || exp < Date.now()) return false;
  const expected = createHmac("sha256", secret).update(payload).digest("hex");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  return bufA.length === bufB.length && timingSafeEqual(bufA, bufB);
}

function htmlResponse(html: string, status = 200, extraHeaders?: HeadersInit): Response {
  return new Response(html, {
    status,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      ...extraHeaders,
    },
  });
}

function renderLoginPage(passwordConfigured: boolean, error?: string): string {
  const body = `
    <div class="min-h-[75vh] flex items-center justify-center">
        <div class="w-full max-w-md rounded-2xl border-2 border-keraton-gold/80 bg-keraton-ivory p-7 shadow-xl">
            <div class="text-center mb-6">
                <p class="text-xs font-semibold uppercase tracking-[0.25em] text-keraton-gold">Panel Pengelola</p>
                <h1 class="mt-1 font-serif text-3xl font-bold text-keraton-maroon">Admin Undangan</h1>
                <p class="mt-1 text-sm text-keraton-ink/75">Masukkan password admin dari konfigurasi Netlify Environment Variables.</p>
            </div>
            ${
              !passwordConfigured
                ? `<div class="mb-5 rounded-xl border border-amber-600/40 bg-amber-50 p-3.5 text-xs text-amber-950"><strong>Perhatian:</strong> Variabel <code>ADMIN_PASSWORD</code> belum diatur di Netlify Environment Variables.</div>`
                : ""
            }
            ${
              error
                ? `<div class="mb-4 rounded-xl border border-red-300 bg-red-50 p-3 text-xs text-red-800">${escapeHtml(error)}</div>`
                : ""
            }
            <form method="POST" action="/admin/login" class="space-y-4">
                <div>
                    <label for="password" class="block text-sm font-semibold text-keraton-ink mb-1.5">Password Admin</label>
                    <input id="password" name="password" type="password" required autofocus placeholder="Masukkan password admin" class="w-full rounded-xl border border-keraton-gold/70 bg-white px-4 py-2.5 text-sm">
                </div>
                <button type="submit" class="w-full rounded-full bg-gradient-to-r from-keraton-maroon to-keraton-deep border border-keraton-gold px-5 py-2.5 text-sm font-semibold text-amber-50 shadow-md hover:brightness-110 transition">
                    Masuk ke Panel Admin
                </button>
            </form>
            <div class="mt-6 text-center">
                <a href="/" class="text-xs text-keraton-maroon hover:underline">&larr; Kembali ke Undangan Utama</a>
            </div>
        </div>
    </div>`;
  return renderAdminLayout("Masuk Admin Undangan", body, false);
}

function validateFormInput(form: FormData, origin: string): {
  valid: boolean;
  error?: string;
  data?: Record<string, string>;
} {
  const title = String(form.get("title") ?? "").trim();
  const slug = String(form.get("slug") ?? "").trim().toLowerCase();
  const event_date = String(form.get("event_date") ?? "").trim();
  const event_time = String(form.get("event_time") ?? "").trim();
  const event_end_time = String(form.get("event_end_time") ?? "").trim();
  const location = String(form.get("location") ?? "").trim();
  const address = String(form.get("address") ?? "").trim();
  const maps_url = String(form.get("maps_url") ?? "").trim();
  const cover_image = String(form.get("cover_image") ?? "").trim();
  const opening_message = String(form.get("opening_message") ?? "").trim();

  if (!title || !slug || !event_date || !event_time || !location || !address || !maps_url || !opening_message) {
    return { valid: false, error: "Semua kolom bertanda * wajib diisi." };
  }
  if (!isValidSlug(slug)) {
    return { valid: false, error: "Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung." };
  }
  try {
    const parsedMap = new URL(maps_url);
    if (parsedMap.protocol !== "http:" && parsedMap.protocol !== "https:") {
      return { valid: false, error: "Link Google Maps harus berupa URL http:// atau https://." };
    }
  } catch {
    return { valid: false, error: "Link Google Maps tidak valid." };
  }
  if (cover_image) {
    const { url } = resolveCoverImage(cover_image, origin);
    if (!url) {
      return { valid: false, error: "Foto cover tidak valid." };
    }
  }

  return {
    valid: true,
    data: {
      slug,
      title,
      event_date,
      event_time,
      event_end_time,
      location,
      address,
      maps_url,
      cover_image,
      opening_message,
    },
  };
}

export default async (req: Request, context: Context) => {
  const url = new URL(req.url);
  const path = url.pathname.replace(/\/+$/, "") || "/admin";
  const adminPassword = Netlify.env.get("ADMIN_PASSWORD") ?? "";
  const isHttps = url.protocol === "https:";
  const cookieSecure = isHttps ? "; Secure" : "";

  if (path === "/admin/login" && req.method === "GET") {
    const token = context.cookies.get(COOKIE_NAME);
    if (verifyToken(token, adminPassword)) {
      return Response.redirect(`${url.origin}/admin`, 302);
    }
    return htmlResponse(renderLoginPage(adminPassword !== ""));
  }

  if (path === "/admin/login" && req.method === "POST") {
    if (!adminPassword) {
      return htmlResponse(renderLoginPage(false, "ADMIN_PASSWORD belum diatur."), 400);
    }
    const form = await req.formData();
    const submitted = String(form.get("password") ?? "");
    if (!safeEqual(adminPassword, submitted)) {
      return htmlResponse(renderLoginPage(true, "Password admin tidak sesuai."), 401);
    }
    const token = signToken(adminPassword, Date.now() + 1000 * 60 * 60 * 12);
    return new Response(null, {
      status: 302,
      headers: {
        location: `${url.origin}/admin`,
        "set-cookie": `${COOKIE_NAME}=${token}; HttpOnly; SameSite=Lax; Path=/admin; Max-Age=43200${cookieSecure}`,
      },
    });
  }

  if (path === "/admin/logout" && req.method === "POST") {
    return new Response(null, {
      status: 302,
      headers: {
        location: `${url.origin}/admin/login`,
        "set-cookie": `${COOKIE_NAME}=; HttpOnly; SameSite=Lax; Path=/admin; Max-Age=0${cookieSecure}`,
      },
    });
  }

  // Cek autentikasi untuk semua rute /admin lainnya
  const token = context.cookies.get(COOKIE_NAME);
  if (!verifyToken(token, adminPassword)) {
    return Response.redirect(`${url.origin}/admin/login`, 302);
  }

  // GET /admin
  if (path === "/admin" && req.method === "GET") {
    const templates = await listTemplates();
    const cards = templates
      .map((item) => {
        const { url: cover } = resolveCoverImage(item.cover_image, url.origin);
        const dashboardUrl = `${url.origin}/tamu/${item.slug}`;
        const previewUrl = `${url.origin}/u/${item.slug}?to=Bapak%20Budi%20Santoso`;
        const waText = encodeURIComponent(
          `Halo, berikut link Dashboard Tamu Undangan ${item.title} untuk menambah, mengedit, dan membagikan link tamu undangan:\n${dashboardUrl}`
        );

        return `<article class="rounded-2xl border border-keraton-gold/70 bg-keraton-ivory overflow-hidden shadow-sm flex flex-col">
            <div class="flex gap-4 p-4">
                <img src="${escapeHtml(cover)}" alt="${escapeHtml(item.title)}" class="h-24 w-20 shrink-0 rounded-xl object-cover border border-keraton-gold/70" onerror="this.src='/assets/images/couple-cover.jpg'">
                <div class="min-w-0 flex-1">
                    <span class="inline-block rounded-full bg-keraton-parchment border border-keraton-gold/60 px-2.5 py-0.5 text-[11px] font-semibold text-keraton-maroon">/u/${escapeHtml(item.slug)}</span>
                    <h2 class="mt-1.5 font-serif text-2xl font-bold text-keraton-maroon truncate">${escapeHtml(item.title)}</h2>
                    <p class="text-xs text-keraton-ink/80 mt-0.5">${escapeHtml(formatIndonesianDate(item.event_date))} &middot; ${escapeHtml(item.event_time)} WIB</p>
                    <p class="text-xs text-keraton-ink/70 truncate mt-0.5">${escapeHtml(item.location)}</p>
                </div>
            </div>
            <div class="px-4 pb-3 text-xs">
                <div class="rounded-xl bg-keraton-parchment/80 border border-keraton-gold/55 p-3">
                    <p class="text-[11px] font-semibold uppercase tracking-wider text-keraton-maroon mb-1">Link Khusus Tamu (Berikan ke User)</p>
                    <div class="flex items-center justify-between gap-2">
                        <span class="truncate text-keraton-ink/90 font-medium">${escapeHtml(dashboardUrl)}</span>
                        <button type="button" data-copy="${escapeHtml(dashboardUrl)}" onclick="copyAdminLink(this)" class="shrink-0 rounded-full bg-keraton-maroon px-3 py-1 font-semibold text-amber-50 border border-keraton-gold hover:bg-keraton-deep transition">Salin Link</button>
                    </div>
                </div>
            </div>
            <div class="mt-auto border-t border-keraton-gold/40 bg-keraton-parchment/45 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
                <div class="flex flex-wrap items-center gap-2">
                    <a href="/tamu/${escapeHtml(item.slug)}" target="_blank" class="rounded-full bg-keraton-maroon text-amber-50 px-3 py-1.5 hover:bg-keraton-deep transition">Buka Dashboard Tamu</a>
                    <a href="https://wa.me/?text=${waText}" target="_blank" rel="noopener noreferrer" class="rounded-full bg-emerald-600 text-white px-3 py-1.5 hover:bg-emerald-700 transition">Kirim ke User</a>
                    <a href="${escapeHtml(previewUrl)}" target="_blank" class="rounded-full border border-keraton-gold bg-white text-keraton-maroon px-3 py-1.5">Pratinjau</a>
                </div>
                <div class="flex items-center gap-2">
                    <a href="/admin/templates/${escapeHtml(item.slug)}/edit" class="rounded-full border border-keraton-ink/20 bg-white px-3 py-1.5">Edit</a>
                    <form method="POST" action="/admin/templates/${escapeHtml(item.slug)}/delete" onsubmit="return confirm('Hapus template ini?');">
                        <button type="submit" class="rounded-full border border-red-300 bg-red-50 px-3 py-1.5 text-red-700 hover:bg-red-600 hover:text-white transition">Hapus</button>
                    </form>
                </div>
            </div>
        </article>`;
      })
      .join("");

    const body = `
      <div class="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
              <p class="text-xs font-semibold uppercase tracking-[0.22em] text-keraton-gold">Penyimpanan Netlify Blobs</p>
              <h1 class="font-serif text-3xl font-bold text-keraton-maroon">Template Undangan</h1>
              <p class="text-sm text-keraton-ink/75 mt-1">Owner cukup membuat template lalu membagikan <strong>Link Khusus Tamu</strong> (<code class="px-1.5 py-0.5 rounded bg-white/80 text-xs">/tamu/{slug}</code>) agar user bisa mengedit &amp; men-generate daftar tamu sendiri.</p>
          </div>
          <a href="/admin/templates/create" class="inline-flex items-center rounded-full bg-gradient-to-r from-keraton-maroon to-keraton-deep border border-keraton-gold px-5 py-2.5 text-sm font-semibold text-amber-50 shadow">+ Buat Template Baru</a>
      </div>
      <div class="grid gap-5 md:grid-cols-2">${cards || "<p class='text-sm'>Belum ada template.</p>"}</div>
      <script>
          function copyAdminLink(btn) {
              navigator.clipboard.writeText(btn.dataset.copy || '').then(() => {
                  const orig = btn.textContent; btn.textContent = 'Tersalin!';
                  setTimeout(() => { btn.textContent = orig; }, 1500);
              });
          }
      </script>`;

    return htmlResponse(renderAdminLayout("Daftar Template Undangan", body, true));
  }

  // GET /admin/templates/create
  if (path === "/admin/templates/create" && req.method === "GET") {
    return htmlResponse(
      renderAdminFormHtml(
        {
          event_time: "10:00",
          event_end_time: "13:00",
          cover_image: "/assets/images/couple-cover.jpg",
          opening_message:
            "Tanpa mengurangi rasa hormat, kami mengundang Bapak/Ibu/Saudara/i untuk berkenan hadir dan memberikan doa restu pada hari bahagia kami.",
        },
        {
          action: "/admin/templates",
          heading: "Buat Template Undangan Baru",
          submitLabel: "Simpan Template",
          origin: url.origin,
        }
      )
    );
  }

  // POST /admin/templates
  if (path === "/admin/templates" && req.method === "POST") {
    const form = await req.formData();
    const check = validateFormInput(form, url.origin);
    if (!check.valid || !check.data) {
      return htmlResponse(
        renderAdminFormHtml(Object.fromEntries(form.entries()) as Record<string, string>, {
          action: "/admin/templates",
          heading: "Buat Template Undangan Baru",
          submitLabel: "Simpan Template",
          error: check.error,
          origin: url.origin,
        }),
        422
      );
    }
    const existing = await getTemplate(check.data.slug);
    if (existing) {
      return htmlResponse(
        renderAdminFormHtml(check.data, {
          action: "/admin/templates",
          heading: "Buat Template Undangan Baru",
          submitLabel: "Simpan Template",
          error: "Slug sudah digunakan template lain.",
          origin: url.origin,
        }),
        422
      );
    }
    await saveTemplate(check.data.slug, check.data);
    return Response.redirect(`${url.origin}/admin`, 302);
  }

  // Edit: GET /admin/templates/:slug/edit
  const editMatch = path.match(/^\/admin\/templates\/([^/]+)\/edit$/);
  if (editMatch && req.method === "GET") {
    const slug = editMatch[1];
    const tpl = await getTemplate(slug);
    if (!tpl) return htmlResponse(render404Html("Template tidak ditemukan."), 404);
    return htmlResponse(
      renderAdminFormHtml(tpl, {
        action: `/admin/templates/${slug}`,
        heading: `Edit Template: ${tpl.title}`,
        submitLabel: "Perbarui Template",
        origin: url.origin,
      })
    );
  }

  // Delete: POST /admin/templates/:slug/delete
  const deleteMatch = path.match(/^\/admin\/templates\/([^/]+)\/delete$/);
  if (deleteMatch && req.method === "POST") {
    await deleteTemplate(deleteMatch[1]);
    return Response.redirect(`${url.origin}/admin`, 302);
  }

  // Update: POST /admin/templates/:slug
  const updateMatch = path.match(/^\/admin\/templates\/([^/]+)$/);
  if (updateMatch && req.method === "POST") {
    const slug = updateMatch[1];
    const existing = await getTemplate(slug);
    if (!existing) return htmlResponse(render404Html("Template tidak ditemukan."), 404);

    const form = await req.formData();
    const check = validateFormInput(form, url.origin);
    if (!check.valid || !check.data) {
      return htmlResponse(
        renderAdminFormHtml(Object.fromEntries(form.entries()) as Record<string, string>, {
          action: `/admin/templates/${slug}`,
          heading: `Edit Template: ${existing.title}`,
          submitLabel: "Perbarui Template",
          error: check.error,
          origin: url.origin,
        }),
        422
      );
    }

    const newSlug = check.data.slug;
    if (newSlug !== slug && (await getTemplate(newSlug))) {
      return htmlResponse(
        renderAdminFormHtml(check.data, {
          action: `/admin/templates/${slug}`,
          heading: `Edit Template: ${existing.title}`,
          submitLabel: "Perbarui Template",
          error: "Slug baru sudah dipakai template lain.",
          origin: url.origin,
        }),
        422
      );
    }

    await saveTemplate(newSlug, { ...check.data, created_at: existing.created_at });
    if (newSlug !== slug) {
      await deleteTemplate(slug);
    }
    return Response.redirect(`${url.origin}/admin`, 302);
  }

  return htmlResponse(render404Html("Halaman admin tidak ditemukan."), 404);
};

export const config: Config = {
  path: ["/admin", "/admin/*"],
};
