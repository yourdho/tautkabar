import { getOrigin, getTemplate, listTemplates } from "./_lib/store.js";
import { render404Html, renderGuestDashboardHtml } from "./_lib/renderers.js";

export default async function handler(req, res) {
  const origin = getOrigin(req);
  const slug = String(req.query?.slug ?? "").trim();

  if (!slug) {
    const all = listTemplates();
    const first = all[0];
    if (!first) {
      res.setHeader("Content-Type", "text/html; charset=utf-8");
      return res
        .status(404)
        .send(render404Html("Belum ada template undangan yang tersedia."));
    }
    res.setHeader("Location", `/tamu/${first.slug}`);
    return res.status(302).end();
  }

  const tpl = getTemplate(slug);
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");

  if (!tpl) {
    return res
      .status(404)
      .send(
        render404Html(
          "Template undangan tidak ditemukan. Pastikan link dashboard tamu sudah benar."
        )
      );
  }

  return res.status(200).send(renderGuestDashboardHtml(tpl, origin));
}
