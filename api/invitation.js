import { getOrigin, getTemplate } from "./_lib/store.js";
import { render404Html, renderInvitationHtml } from "./_lib/renderers.js";

export default async function handler(req, res) {
  const origin = getOrigin(req);
  const slug = String(req.query?.slug ?? "").trim();
  const tpl = getTemplate(slug);

  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");

  if (!tpl) {
    return res
      .status(404)
      .send(
        render404Html(
          "Undangan yang Anda cari tidak ditemukan atau sudah tidak tersedia."
        )
      );
  }

  const rawGuest = Array.isArray(req.query?.to)
    ? req.query.to[0]
    : String(req.query?.to ?? "");
  const cleaned = rawGuest
    .replace(/[\r\n\t\x00-\x1F\x7F]+/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim()
    .slice(0, 120);
  const guestName = cleaned || "Tamu Undangan";

  const html = renderInvitationHtml(tpl, {
    guestName,
    origin,
    canonicalPath: `/u/${tpl.slug}`,
  });

  return res.status(200).send(html);
}
