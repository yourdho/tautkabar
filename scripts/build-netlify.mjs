import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const publicDir = path.join(rootDir, "public");
const distDir = path.join(rootDir, "netlify-dist");

function copyRecursive(src, dest) {
  if (!fs.existsSync(src)) return;
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src)) {
      copyRecursive(path.join(src, entry), path.join(dest, entry));
    }
  } else {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }
}

fs.rmSync(distDir, { recursive: true, force: true });
fs.mkdirSync(distDir, { recursive: true });

for (const folder of ["assets", "css", "js"]) {
  copyRecursive(path.join(publicDir, folder), path.join(distDir, folder));
}

// Render static index.html and 404.html using esbuild/ts or direct import via node?
// Keep build script zero-dependency by importing the TypeScript modules? Node 22+ supports strip-types,
// or we can use esbuild (installed with @netlify/functions) to evaluate/bundle!
import { buildSync } from "esbuild";

const tmpBundle = path.join(distDir, "_render.mjs");
buildSync({
  entryPoints: [path.join(rootDir, "netlify/lib/renderers.mts")],
  bundle: true,
  platform: "node",
  format: "esm",
  outfile: tmpBundle,
});

const { renderInvitationHtml, render404Html } = await import(
  `file://${tmpBundle.replace(/\\/g, "/")}`
);
const templatesBundle = path.join(distDir, "_templates.mjs");
buildSync({
  entryPoints: [path.join(rootDir, "netlify/lib/templates.mts")],
  bundle: true,
  platform: "node",
  format: "esm",
  outfile: templatesBundle,
});
const { DEFAULT_TEMPLATES } = await import(
  `file://${templatesBundle.replace(/\\/g, "/")}`
);

const homeTpl =
  DEFAULT_TEMPLATES.find((t) => t.slug === "wahyu-riski") || DEFAULT_TEMPLATES[0];
const siteOrigin =
  process.env.URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "https://tautkabar.vercel.app");
const assetVersion = String(Math.floor(Date.now() / 1000));

fs.writeFileSync(
  path.join(distDir, "index.html"),
  renderInvitationHtml(homeTpl, {
    guestName: null,
    origin: siteOrigin,
    canonicalPath: "/",
    assetVersion,
  }),
  "utf8"
);

fs.writeFileSync(path.join(distDir, "404.html"), render404Html(), "utf8");

fs.rmSync(tmpBundle, { force: true });
fs.rmSync(templatesBundle, { force: true });

console.log("Netlify publish directory built at:", distDir);
