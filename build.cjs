const fs = require("node:fs");
const path = require("node:path");
const esbuild = require("esbuild");

process.env.NODE_ENV = "production";
process.chdir(__dirname);

const shared = {
  bundle: true,
  jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"' },
  logLevel: "warning"
};
const temporary = path.resolve(".build-" + process.pid + ".cjs");
try {
  esbuild.buildSync({
    ...shared,
    entryPoints: ["src/render.tsx"],
    platform: "node",
    packages: "external",
    outfile: temporary
  });
  const html = require(temporary).render();
  const headLinks = html.match(/^(?:<link [^>]+>)+/)?.[0] || "";
  const template = fs.readFileSync("src/page.html", "utf8");
  const index = template.replace("<!-- preloads -->", () => headLinks)
    .replace("<!-- boutique -->", () => html.slice(headLinks.length));

  esbuild.buildSync({
    ...shared,
    entryPoints: ["src/main.tsx"],
    outfile: "boutique.js",
    platform: "browser",
    format: "iife",
    target: "es2020",
    minify: true,
    legalComments: "eof"
  });
  fs.writeFileSync("index.html", index);
} finally {
  fs.rmSync(temporary, { force: true });
}
