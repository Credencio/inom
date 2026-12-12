// Junta o código num só ficheiro (assets/js/portal.js) e cria as cópias .js da configuração,
// para o portal abrir também com duplo clique no index.html (sem servidor).
// Uso: node tools/construir.mjs   (precisa do esbuild: npm i -D esbuild)
import fs from "fs";
import { createRequire } from "module";
const require = createRequire(import.meta.url);
let esbuild;
try { esbuild = require("esbuild"); } catch { esbuild = require(process.env.ESBUILD || "/opt/npm-tools/node_modules/esbuild"); }
const raiz = new URL("..", import.meta.url).pathname;
await esbuild.build({ entryPoints: [raiz + "assets/js/app.js"], bundle: true, format: "iife", target: "es2020", minify: true, outfile: raiz + "assets/js/portal.js", legalComments: "none" });
for (const [json, js, nome] of [["config/portal.json", "config/portal.js", "PORTAL_CONFIG"], ["data/schema.json", "data/schema.js", "PORTAL_SCHEMA"]])
  fs.writeFileSync(raiz + js, `window.${nome}=${fs.readFileSync(raiz + json, "utf8").trim()};\n`);
console.log("assets/js/portal.js, config/portal.js e data/schema.js actualizados");

// Carimbo de versão no index.html: o navegador descarrega sempre o código novo depois de cada actualização
import crypto from "crypto";
const carimbo = f => crypto.createHash("sha1").update(fs.readFileSync(raiz + f)).digest("hex").slice(0, 10);
let idx = fs.readFileSync(raiz + "index.html", "utf8");
for (const f of ["assets/js/portal.js", "assets/css/app.css"])
  idx = idx.replace(new RegExp(f.replace(/[./]/g, "\\$&") + "(\\?v=[0-9a-f]+)?\"", "g"), `${f}?v=${carimbo(f)}"`);
fs.writeFileSync(raiz + "index.html", idx);
console.log("index.html com carimbo de versão");
