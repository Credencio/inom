// Copia para assets/vendor as bibliotecas que o portal hoje vai buscar à internet (jsDelivr).
// Uso: node tools/copiar_bibliotecas.mjs   (precisa de Node 18 ou mais recente e de internet)
// O workflow «Copiar bibliotecas» do GitHub faz o mesmo sem instalar nada.
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CDN = "https://cdn.jsdelivr.net/npm/";
const FICHEIROS = [
  ["echarts@5.5.1/dist/echarts.min.js", "echarts.min.js"],
  ["leaflet@1.9.4/dist/leaflet.js", "leaflet/leaflet.js"],
  ["leaflet@1.9.4/dist/leaflet.css", "leaflet/leaflet.css"],
  ["leaflet@1.9.4/dist/images/marker-icon.png", "leaflet/images/marker-icon.png"],
  ["leaflet@1.9.4/dist/images/marker-icon-2x.png", "leaflet/images/marker-icon-2x.png"],
  ["leaflet@1.9.4/dist/images/marker-shadow.png", "leaflet/images/marker-shadow.png"],
  ["leaflet@1.9.4/dist/images/layers.png", "leaflet/images/layers.png"],
  ["leaflet@1.9.4/dist/images/layers-2x.png", "leaflet/images/layers-2x.png"],
  ["qrcode-generator@1.4.4/qrcode.min.js", "qrcode.min.js"],
  ["xlsx@0.18.5/dist/xlsx.full.min.js", "xlsx.full.min.js"],
  ["jspdf@2.5.1/dist/jspdf.umd.min.js", "jspdf.umd.min.js"],
  ["jspdf-autotable@3.8.2/dist/jspdf.plugin.autotable.min.js", "jspdf.plugin.autotable.min.js"]
];
let falhas = 0;
for (const [origem, destino] of FICHEIROS) {
  const alvo = path.join(raiz, "assets/vendor", destino);
  try {
    const r = await fetch(CDN + origem);
    if (!r.ok) throw new Error("HTTP " + r.status);
    const buf = Buffer.from(await r.arrayBuffer());
    if (buf.length < 100) throw new Error("ficheiro vazio");
    fs.mkdirSync(path.dirname(alvo), { recursive: true });
    fs.writeFileSync(alvo, buf);
    console.log(`ok   ${destino} (${Math.round(buf.length / 1024)} KB)`);
  } catch (e) { falhas++; console.error(`ERRO ${destino}: ${e.message}`); }
}
if (falhas) { console.error(`${falhas} ficheiro(s) não foram copiados.`); process.exit(1); }
console.log("Bibliotecas copiadas para assets/vendor.");
