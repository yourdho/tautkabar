import type { Config, Context } from "@netlify/functions";
import { getTemplate, listTemplates } from "../lib/templates.mts";
import { render404Html, renderGuestDashboardHtml } from "../lib/renderers.mts";

export default async (req: Request, context: Context) => {
  const url = new URL(req.url);
  const slug = context.params?.slug;

  if (!slug) {
    const all = await listTemplates();
    const first = all[0];
    if (!first) {
      return new Response(
        render404Html("Belum ada template undangan yang tersedia."),
        {
          status: 404,
          headers: { "content-type": "text/html; charset=utf-8" },
        }
      );
    }
    return Response.redirect(`${url.origin}/tamu/${first.slug}`, 302);
  }

  const tpl = await getTemplate(slug);
  if (!tpl) {
    return new Response(
      render404Html("Template undangan tidak ditemukan. Pastikan link dashboard tamu sudah benar."),
      {
        status: 404,
        headers: { "content-type": "text/html; charset=utf-8" },
      }
    );
  }

  return new Response(renderGuestDashboardHtml(tpl, url.origin), {
    status: 200,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
    },
  });
};

export const config: Config = {
  path: ["/tamu", "/tamu/:slug", "/dashboard/:slug", "/g/:slug"],
  method: ["GET", "HEAD"],
};
