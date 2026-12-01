import type { Config, Context } from "@netlify/functions";
import { getTemplate } from "../lib/templates.mts";
import { render404Html, renderInvitationHtml } from "../lib/renderers.mts";

export default async (req: Request, context: Context) => {
  const url = new URL(req.url);
  const slug = context.params?.slug || "";
  const tpl = await getTemplate(slug);

  if (!tpl) {
    return new Response(
      render404Html("Undangan yang Anda cari tidak ditemukan atau sudah tidak tersedia."),
      {
        status: 404,
        headers: { "content-type": "text/html; charset=utf-8" },
      }
    );
  }

  const rawGuest = url.searchParams.get("to") ?? "";
  const cleaned = rawGuest
    .replace(/[\r\n\t\x00-\x1F\x7F]+/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim()
    .slice(0, 120);
  const guestName = cleaned || "Tamu Undangan";

  const html = renderInvitationHtml(tpl, {
    guestName,
    origin: url.origin,
    canonicalPath: `/u/${tpl.slug}`,
  });

  return new Response(html, {
    status: 200,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
    },
  });
};

export const config: Config = {
  path: "/u/:slug",
  method: ["GET", "HEAD"],
};
