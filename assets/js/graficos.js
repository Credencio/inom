// Gráficos (ECharts) com alternância gráfico ↔ tabela e exportação JPG/Excel; mapas (Leaflet); tabelas de dados
import { S, corDs, nomeDs, DATASETS } from "./estado.js";
import { h, icone, fmtNum, fmtData, download, toCSV, toast, norm, contar, esc, precisa } from "./util.js";
import { t } from "./i18n.js";
import { alternarCruz, limparCruz } from "./dados.js";
import { agregar, indicador, registos, linhaLegivel, rotuloCampo, rotuloValor, tabelasDe, rotuloTabela, camposDe } from "./dados.js";

export const PALETAS = {
  natureza: ["#0F4C3A", "#2F9E6B", "#1F6F8B", "#E07A3F", "#D4A017", "#8C6BB1", "#2BA6A0", "#C8553D", "#6B7A8F", "#A3B18A", "#5E8C61", "#F2C14E"],
  oceano: ["#03396C", "#005B96", "#2A9D8F", "#6497B1", "#B3CDE0", "#264653", "#4F9DA6", "#0E7C7B", "#17BEBB", "#7FB7BE"],
  terra: ["#7F4F24", "#936639", "#A68A64", "#B6AD90", "#C2C5AA", "#656D4A", "#414833", "#E07A3F", "#C8553D", "#582F0E"],
  vibrante: ["#E63946", "#F4A261", "#2A9D8F", "#264653", "#E9C46A", "#8338EC", "#3A86FF", "#FB5607", "#FF006E", "#06D6A0"]
};
export const TIPOS_GRAFICO = { barras: "Barras verticais", barrasH: "Barras horizontais", empilhado: "Barras empilhadas", circular: "Circular", anel: "Anel", linhas: "Linhas", area: "Área", treemap: "Mosaico (treemap)" };

const instancias = new Set();
window.addEventListener("resize", () => instancias.forEach(c => { try { c.resize(); } catch { /* */ } }));
export function limparGraficos() { instancias.forEach(c => { try { c.dispose(); } catch { /* */ } }); instancias.clear(); }

function cores(b) {
  const pal = PALETAS[b.paleta] || PALETAS.natureza;
  if (b.dimensao === "_dataset" && !b.serie) return null;
  return pal;
}

export function opcaoEChart(b, ag, { animar = true } = {}) {
  const tipo = b.tipoGrafico || "barras";
  const selK = animar ? (S.cruz || []).find(f => f.origem === b.id)?.valor : undefined;   // categoria escolhida ao clicar
  const apagado = k => selK !== undefined && k !== selK;
  const pal = cores(b) || PALETAS.natureza;
  const catRot = ag.cats.map(c => c.rotulo);
  const suf = b.percentagem ? "%" : (b.sufixo || "");
  const fmt = v => fmtNum(v) + suf;
  const base = { animation: animar, color: pal, textStyle: { fontFamily: "Inter, Arial, sans-serif" },
    tooltip: { trigger: ["circular", "anel", "treemap"].includes(tipo) ? "item" : "axis", valueFormatter: v => fmt(v), confine: true },
    grid: { left: 12, right: 24, top: ag.series.length > 1 ? 44 : 20, bottom: 12, containLabel: true },
    legend: ag.series.length > 1 && !["circular", "anel", "treemap"].includes(tipo) ? { top: 0, type: "scroll" } : undefined };
  if (["circular", "anel"].includes(tipo)) {
    const s = ag.series[0] || { valores: [] };
    return { ...base, legend: { type: "scroll", bottom: 0 },
      series: [{ type: "pie", radius: tipo === "anel" ? ["45%", "72%"] : ["0%", "72%"], center: ["50%", "45%"], itemStyle: { borderColor: "#fff", borderWidth: 2, borderRadius: tipo === "anel" ? 6 : 2 },
        label: { formatter: p => `${p.name}\n${fmt(p.value)} (${p.percent}%)`, fontSize: 12 },
        data: ag.cats.map((c, i) => ({ name: c.rotulo, value: s.valores[i], selected: selK === c.k, itemStyle: { ...(b.dimensao === "_dataset" ? { color: corDs(c.k) } : {}), opacity: apagado(c.k) ? 0.3 : 1 } })) }] };
  }
  if (tipo === "treemap") {
    const s = ag.series[0] || { valores: [] };
    return { ...base, series: [{ type: "treemap", roam: false, nodeClick: false, breadcrumb: { show: false }, label: { formatter: p => `${p.name}\n${fmt(p.value)}` },
      data: ag.cats.map((c, i) => ({ name: c.rotulo, value: s.valores[i], itemStyle: { opacity: apagado(c.k) ? 0.3 : 1 } })) }] };
  }
  const horiz = tipo === "barrasH";
  const eixoCat = { type: "category", data: catRot, axisLabel: { interval: horiz ? 0 : "auto", width: horiz ? 180 : 110, overflow: "truncate", rotate: !horiz && catRot.length > 8 ? 30 : 0 }, axisTick: { show: false } };
  const eixoVal = { type: "value", axisLabel: { formatter: v => fmtNum(v) + suf }, splitLine: { lineStyle: { color: "#E7E3D8" } } };
  const empilha = tipo === "empilhado" || b.empilhar;
  return { ...base, xAxis: horiz ? eixoVal : eixoCat, yAxis: horiz ? { ...eixoCat, inverse: true } : eixoVal,
    series: ag.series.map(s => ({
      name: s.rotulo, type: ["linhas", "area"].includes(tipo) ? "line" : "bar", stack: empilha ? "t" : undefined, smooth: true,
      areaStyle: tipo === "area" ? { opacity: 0.25 } : undefined, symbolSize: 7, barMaxWidth: 46,
      itemStyle: { borderRadius: horiz ? [0, 6, 6, 0] : empilha ? 0 : [6, 6, 0, 0] },
      label: { show: !empilha && ag.series.length === 1 && ag.cats.length <= 14 && !["linhas", "area"].includes(tipo), position: horiz ? "right" : "top", formatter: p => fmtNum(p.value) + suf, fontSize: 11 },
      data: s.valores.map((v, i) => ({ value: v, itemStyle: { ...(b.dimensao === "_dataset" && ag.series.length === 1 ? { color: corDs(ag.cats[i].k) } : {}), opacity: apagado(ag.cats[i].k) ? 0.3 : 1 } }))
    })) };
}

function tabelaAgregada(b, ag) {
  const dsR = b.dataset === "*" || !b.dataset ? "restauracao" : b.dataset;
  const cab = [rotuloCampo(dsR, b.dimensao || "_dataset"), ...ag.series.map(s => s.rotulo)];
  if (ag.series.length > 1) cab.push(t("Total"));
  const linhas = ag.cats.map((c, i) => {
    const vs = ag.series.map(s => s.valores[i]);
    return [c.rotulo, ...vs, ...(ag.series.length > 1 ? [vs.reduce((a, x) => a + (x || 0), 0)] : [])];
  });
  return { cab, linhas };
}
export function dadosDoGrafico(b) { const ag = agregar(b); return { ag, ...tabelaAgregada(b, ag) }; }

export function renderGrafico(b) {
  const caixa = h("div", { class: "grafico-caixa" });
  const corpo = h("div", { class: "grafico-corpo", style: { height: (b.altura || 360) + "px" } });
  let modo = b.modoInicial === "tabela" ? "tabela" : "grafico";
  let chart = null;
  const desenhar = () => {
    const ag = agregar(b);
    corpo.innerHTML = "";
    if (chart) { instancias.delete(chart); chart.dispose(); chart = null; }
    if (!ag.cats.length) { corpo.append(h("div", { class: "vazio" }, icone("grafico", 28), h("p", {}, t("Sem dados para mostrar com os filtros actuais.")))); return; }
    if (modo === "tabela" || !window.echarts) {
      const { cab, linhas } = tabelaAgregada(b, ag);
      corpo.append(h("div", { class: "tabela-scroll" }, h("table", { class: "tabela" },
        h("thead", {}, h("tr", {}, cab.map((c, i) => h("th", { class: i ? "num" : "" }, c)))),
        h("tbody", {}, linhas.map((l, j) => h("tr", { class: (clicavel(ag.cats[j]) ? "clicavel" : "") + (selK() === ag.cats[j].k ? " escolhido" : ""), title: clicavel(ag.cats[j]) ? t("Clique para filtrar o dashboard") : null, onclick: () => clicavel(ag.cats[j]) && alternarCruz(b, ag.cats[j]) },
          l.map((v, i) => h("td", { class: i ? "num" : "" }, i ? fmtNum(v) + (b.percentagem ? "%" : "") : v))))))));
      corpo.style.height = "auto"; corpo.style.maxHeight = (b.altura || 360) + 60 + "px";
    } else {
      corpo.style.height = (b.altura || 360) + "px"; corpo.style.maxHeight = "";
      const alvo = h("div", { class: "grafico-alvo" }); corpo.append(alvo);
      requestAnimationFrame(() => {
        chart = window.echarts.init(alvo, null, { renderer: "canvas" });
        chart.setOption(opcaoEChart(b, ag)); instancias.add(chart);
        if (b.interactivo !== false) chart.on("click", p => {
          const cat = ag.cats[p.dataIndex] && (p.name === undefined || ag.cats[p.dataIndex].rotulo === p.name) ? ag.cats[p.dataIndex] : ag.cats.find(c => c.rotulo === p.name);
          if (clicavel(cat)) alternarCruz(b, cat);
        });
      });
    }
    nota.textContent = `${fmtNum(ag.n)} ${t("registos")}${b.percentagem ? " · " + t("valores em %") : ""}`;
    const sel = (S.cruz || []).find(f => f.origem === b.id);
    dica.replaceChildren(sel ? h("button", { class: "cruz-chip", onclick: () => limparCruz(b.id) }, icone("filtro", 13), ` ${sel.rotulo} `, icone("x", 13))
      : b.interactivo !== false ? h("span", {}, icone("filtro", 13), " " + t("Clique para filtrar o dashboard")) : "");
  };
  const btTroca = h("button", { class: "btn-icone", title: t(modo === "grafico" ? "Mostrar como tabela" : "Mostrar como gráfico"), "aria-label": t("Alternar gráfico e tabela"), onclick: () => {
    modo = modo === "grafico" ? "tabela" : "grafico";
    btTroca.replaceChildren(icone(modo === "grafico" ? "tabela" : "grafico", 18));
    btTroca.title = t(modo === "grafico" ? "Mostrar como tabela" : "Mostrar como gráfico"); desenhar();
  } }, icone(modo === "grafico" ? "tabela" : "grafico", 18));
  const btJpg = h("button", { class: "btn-icone", title: t("Exportar imagem JPG"), "aria-label": t("Exportar imagem JPG"), onclick: () => exportarJPG(b, chart, modo) }, icone("imagem", 18));
  const btXls = h("button", { class: "btn-icone", title: t("Descarregar os dados do gráfico (Excel)"), "aria-label": "Excel", onclick: () => exportarDadosGrafico(b) }, icone("excel", 18));
  const nota = h("span", { class: "grafico-nota" });
  const dica = h("span", { class: "grafico-dica" });
  const selK = () => (S.cruz || []).find(f => f.origem === b.id)?.valor;
  const clicavel = c => b.interactivo !== false && c && c.k !== "__outros__";
  caixa.append(h("div", { class: "grafico-cab" },
    h("div", {}, b.titulo ? h("h3", {}, b.titulo) : null, b.descricao ? h("p", { class: "suave" }, b.descricao) : null),
    h("div", { class: "grafico-acoes" }, btTroca, btJpg, btXls)), corpo, h("div", { class: "grafico-pe" }, dica, nota));
  caixa._actualizar = desenhar;
  desenhar();
  return caixa;
}

function nomeFicheiro(t) { return norm(t || "grafico").replace(/[^a-z0-9]+/g, "_").slice(0, 60) || "grafico"; }
export function imagemGrafico(b, largura = 1200, altura = 600) {
  if (!window.echarts) return null;
  const div = h("div", { style: { width: largura + "px", height: altura + "px", position: "fixed", left: "-99999px", top: "0" } });
  document.body.append(div);
  const c = window.echarts.init(div, null, { renderer: "canvas" });
  const op = opcaoEChart(b, agregar(b), { animar: false });
  if (b.titulo) op.title = { text: b.titulo, left: 12, top: 6, textStyle: { fontSize: 18, fontFamily: "Inter, Arial" } };
  if (op.grid) op.grid.top = (op.grid.top || 20) + 36;
  if (op.legend && !["circular", "anel"].includes(b.tipoGrafico)) op.legend.top = 36;
  c.setOption(op);
  const url = c.getDataURL({ type: "jpeg", pixelRatio: 2, backgroundColor: "#ffffff" });
  c.dispose(); div.remove();
  return url;
}
function exportarJPG(b, chart, modo) {
  if (modo === "tabela") {   // tabela → imagem desenhada num canvas
    const { cab, linhas } = dadosDoGrafico(b);
    const cv = document.createElement("canvas"), lh = 34, w = 1000, hgt = 70 + lh * (linhas.length + 1);
    cv.width = w * 2; cv.height = hgt * 2; const x = cv.getContext("2d"); x.scale(2, 2);
    x.fillStyle = "#fff"; x.fillRect(0, 0, w, hgt); x.fillStyle = "#1B2A26"; x.font = "600 18px Inter, Arial"; x.fillText(b.titulo || "", 16, 32);
    const cw = (w - 32) / cab.length;
    [cab, ...linhas].forEach((l, i) => {
      const y = 60 + i * lh; if (i === 0) { x.fillStyle = "#0F4C3A"; x.fillRect(16, y, w - 32, lh); }
      else if (i % 2 === 0) { x.fillStyle = "#F3F1EA"; x.fillRect(16, y, w - 32, lh); }
      x.fillStyle = i === 0 ? "#fff" : "#1B2A26"; x.font = (i === 0 ? "600 " : "") + "13px Inter, Arial";
      l.forEach((v, j) => x.fillText(String(j && i ? fmtNum(v) : v).slice(0, 38), 24 + j * cw, y + 22));
    });
    cv.toBlob(bl => download(nomeFicheiro(b.titulo) + ".jpg", bl), "image/jpeg", 0.95);
    return;
  }
  const url = imagemGrafico(b);
  if (!url) return toast(t("Não foi possível gerar a imagem."), "erro");
  fetch(url).then(r => r.blob()).then(bl => download(nomeFicheiro(b.titulo) + ".jpg", bl));
}
async function exportarDadosGrafico(b) {
  const { cab, linhas } = dadosDoGrafico(b);
  if (await precisa("XLSX")) {
    const ws = window.XLSX.utils.aoa_to_sheet([cab, ...linhas]);
    const wb = window.XLSX.utils.book_new(); window.XLSX.utils.book_append_sheet(wb, ws, "Dados");
    window.XLSX.writeFile(wb, nomeFicheiro(b.titulo) + ".xlsx");
  } else download(nomeFicheiro(b.titulo) + ".csv", toCSV(linhas.map(l => Object.fromEntries(cab.map((c, i) => [c, l[i]]))), cab), "text/csv");
}

/* ---------- indicadores (cartões) ---------- */
const ESCURO = c => { const m = String(c || "").replace("#", ""); if (m.length < 6) return false; const [r, g, b] = [0, 2, 4].map(i => parseInt(m.slice(i, i + 2), 16)); return (0.299 * r + 0.587 * g + 0.114 * b) < 150; };
export function faixaDe(it, v) {
  if (v === null || v === undefined || isNaN(v)) return null;
  const fs = [...(it.faixas || [])].filter(f => f.min !== undefined && f.min !== "").sort((a, b) => Number(a.min) - Number(b.min));
  let r = null; for (const f of fs) if (v >= Number(f.min)) r = f;
  return r;
}
export function renderNumeros(b) {
  const grelha = h("div", { class: "numeros", style: { "--cols": Math.min(b.itens?.length || 1, b.colunas || 4) } });
  const desenhar = () => {
    grelha.innerHTML = "";
    (b.itens || []).forEach((it, i) => {
      const v = indicador(it);
      const fx = faixaDe(it, v);
      const cor = (fx && fx.cor) || it.cor || (it.destaque ? "var(--destaque)" : "var(--primaria)");
      const dec = it.decimais ?? (v !== null && v % 1 ? 1 : 0);
      const valor = h("span", { class: "numero-valor" }, "0");
      const temRef = it.referencia !== undefined && it.referencia !== null && it.referencia !== "" && v !== null;
      let comp = null;
      if (temRef) {
        const ref = Number(it.referencia), d = v - ref, melhor = it.melhor === "menor" ? d < 0 : d > 0;
        const sinal = d === 0 ? "=" : d > 0 ? "▲" : "▼";
        comp = h("div", { class: "numero-comp" }, `${it.rotuloReferencia || t("Linha de base")}: `, h("strong", {}, fmtNum(ref, dec)), " · ",
          h("span", { class: "delta " + (d === 0 ? "igual" : melhor ? "bom" : "mau") }, `${sinal} ${d > 0 ? "+" : ""}${fmtNum(d, dec)}`));
      }
      const barra = it.barraMax && v !== null ? h("div", { class: "numero-barra" }, h("i", { style: { width: Math.max(0, Math.min(100, 100 * v / Number(it.barraMax))) + "%", background: cor } })) : null;
      const etiqueta = fx && fx.rotulo ? h("span", { class: "numero-faixa", style: { background: fx.cor || cor, color: ESCURO(fx.cor) ? "#fff" : "#1d2a24" } }, fx.rotulo) : null;
      const card = h("div", { class: "numero revela" + (it.destaque ? " destaque" : ""), style: { "--c": it.cor || (fx && fx.cor) || (it.destaque ? "var(--destaque)" : "var(--primaria)"), "--topo": (fx && fx.cor) || it.cor || (it.destaque ? "var(--destaque)" : "var(--primaria)") } },
        h("div", { class: "numero-cab" }, !it.destaque ? h("i", { class: "numero-ponto", style: { background: it.cor || cor } }) : null, it.icone && it.destaque ? icone(it.icone, 18) : null, h("span", { class: "numero-rotulo" }, it.rotulo || "")),
        h("div", { class: "numero-linha" }, it.prefixo ? h("span", { class: "numero-suf" }, it.prefixo) : null, valor, it.sufixo ? h("span", { class: "numero-suf" }, it.sufixo) : null),
        etiqueta, barra, it.nota ? h("div", { class: "numero-nota" }, it.nota) : null, comp);
      grelha.append(card);
      contar(valor, v, dec);
    });
  };
  grelha._actualizar = desenhar; desenhar();
  return grelha;
}

/* ---------- mapas ---------- */
const BASES = {
  satelite: ["https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", "Esri, Maxar, Earthstar Geographics"],
  ruas: ["https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", "© OpenStreetMap"],
  claro: ["https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}", "Esri"],
  topografico: ["https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}", "Esri"]
};
export function renderMapa(b) {
  const el = h("div", { class: "mapa", style: { height: (b.altura || 480) + "px" } });
  const legenda = h("div", { class: "mapa-legenda" });
  const caixa = h("div", { class: "mapa-caixa" }, el, legenda);
  let mapa = null, grupo = null;
  const desenhar = () => {
    const L = window.L; if (!L) { el.textContent = t("O mapa não carregou (sem ligação à biblioteca Leaflet)."); return; }
    if (!mapa) {
      mapa = L.map(el, { scrollWheelZoom: false, zoomControl: true });
      const camadasBase = {};
      const NB = { satelite: t("Satélite"), ruas: t("Ruas"), claro: t("Cinzento claro"), topografico: t("Topográfico") };
      for (const [k, [url, attr]] of Object.entries(BASES)) camadasBase[NB[k]] = L.tileLayer(url, { attribution: attr, maxZoom: 19 });
      (camadasBase[NB[b.base || "satelite"]] || Object.values(camadasBase)[0]).addTo(mapa);
      L.control.layers(camadasBase, null, { position: "topright" }).addTo(mapa);
      mapa.on("focus", () => mapa.scrollWheelZoom.enable());
      grupo = L.featureGroup().addTo(mapa);
    }
    grupo.clearLayers(); legenda.innerHTML = "";
    const camadas = (b.camadas && b.camadas.length) ? b.camadas : DATASETS.filter(d => d !== "entidades").map(d => ({ dataset: d, tabela: "main" }));
    for (const c of camadas) {
      const ds = c.dataset; if (!ds || !S.dados[ds]) continue;
      const tab = c.tabela || "main";
      const cor = c.cor || corDs(ds);
      const rs = registos(ds, tab).filter(r => r.g || (tab === "main" && r.gHerdada && c.herdadas !== false));
      if (!rs.length) continue;
      const titulo = c.titulo || nomeDs(ds) + (tab !== "main" ? " · " + rotuloTabela(ds, tab) : "");
      for (const r of rs) {
        const g = r.g || r.gHerdada;
        const lay = L.geoJSON(g, { style: { color: cor, weight: 2, fillOpacity: 0.35 }, pointToLayer: (f, ll) => L.circleMarker(ll, { radius: 6, color: "#fff", weight: 1.5, fillColor: cor, fillOpacity: 0.95 }) });
        const rot = (r.raiz || r).v?._rotulo || "";
        const linhas = (c.campos || "").split(",").map(x => x.trim()).filter(Boolean).map(k => `<tr><th>${esc(rotuloCampo(ds, k))}</th><td>${esc(rotuloValor(ds, k, r.a[k.toLowerCase()]) || "—")}</td></tr>`).join("");
        lay.bindPopup(`<div class="pop"><small>${esc(titulo)}</small><strong>${esc(rot)}</strong>${linhas ? `<table>${linhas}</table>` : ""}</div>`);
        if (g.type !== "Point") lay.on("click", e => { const bb = e.layer.getBounds?.(); if (bb && mapa.getZoom() < 13) mapa.flyToBounds(bb, { maxZoom: 15, duration: 0.8 }); });
        lay.addTo(grupo);
      }
      legenda.append(h("span", {}, h("i", { style: { background: cor } }), `${titulo} (${rs.length})`));
    }
    const bb = grupo.getBounds();
    if (bb.isValid()) mapa.fitBounds(bb, { padding: [24, 24], maxZoom: 12 }); else mapa.setView([-18.5, 36], 5);
    setTimeout(() => mapa.invalidateSize(), 80);
  };
  caixa._actualizar = desenhar;
  requestAnimationFrame(desenhar);
  return caixa;
}

/* ---------- tabela de dados ---------- */
export function renderTabelaDados(b) {
  const ds = b.dataset || "restauracao", tab = b.tabela || "main";
  const caixa = h("div", { class: "tabela-dados" });
  let pagina = 0, termo = "";
  const porPag = +b.linhasPorPagina || 10;
  const corpo = h("div", { class: "tabela-scroll" }), pe = h("div", { class: "tabela-pe" });
  const pesquisa = b.pesquisa !== false ? h("input", { type: "search", class: "campo-pesquisa", placeholder: t("Procurar…"), oninput: e => { termo = norm(e.target.value); pagina = 0; desenhar(); } }) : null;
  const desenhar = () => {
    let linhas = registos(ds, tab).map(r => linhaLegivel(r));
    const todasCols = linhas.length ? Object.keys(linhas[0]) : [];
    const pedidas = (b.colunas || "").split(",").map(x => x.trim()).filter(Boolean);
    const cols = pedidas.length ? pedidas.map(p => todasCols.find(c => norm(c) === norm(p)) || todasCols.find(c => norm(c) === norm(rotuloCampo(ds, p))) ).filter(Boolean) : todasCols.slice(0, b.maxColunas || 7);
    if (termo) linhas = linhas.filter(l => norm(Object.values(l).join(" ")).includes(termo));
    const tot = linhas.length, np = Math.max(1, Math.ceil(tot / porPag)); pagina = Math.min(pagina, np - 1);
    const vis = linhas.slice(pagina * porPag, (pagina + 1) * porPag);
    corpo.innerHTML = "";
    corpo.append(tot ? h("table", { class: "tabela" }, h("thead", {}, h("tr", {}, cols.map(c => h("th", {}, c)))),
      h("tbody", {}, vis.map(l => h("tr", {}, cols.map(c => { const v = l[c]; return h("td", { class: typeof v === "number" ? "num" : "" }, v instanceof Date ? fmtData(v) : typeof v === "number" ? fmtNum(v) : (v ?? "—")); })))))
      : h("div", { class: "vazio" }, h("p", {}, t("Sem registos."))));
    pe.innerHTML = "";
    pe.append(h("span", { class: "suave" }, `${fmtNum(tot)} ${t("registos")}`),
      h("div", { class: "paginacao" },
        h("button", { class: "btn-icone", disabled: pagina === 0, "aria-label": t("Anterior"), onclick: () => { pagina--; desenhar(); } }, icone("esquerda", 18)),
        h("span", {}, `${pagina + 1} / ${np}`),
        h("button", { class: "btn-icone", disabled: pagina >= np - 1, "aria-label": t("Seguinte"), onclick: () => { pagina++; desenhar(); } }, icone("direita", 18))),
      b.descarregar !== false ? h("button", { class: "btn pequeno", onclick: async () => {
        const rows = registos(ds, tab).map(r => linhaLegivel(r));
        if (await precisa("XLSX")) { const wb = window.XLSX.utils.book_new(); window.XLSX.utils.book_append_sheet(wb, window.XLSX.utils.json_to_sheet(rows), "Dados"); window.XLSX.writeFile(wb, `${ds}_${tab}.xlsx`); }
        else download(`${ds}_${tab}.csv`, toCSV(rows), "text/csv");
      } }, icone("baixar", 16), " Excel") : null);
  };
  caixa.append(h("div", { class: "tabela-cab" }, b.titulo ? h("h3", {}, b.titulo) : h("span"), pesquisa), corpo, pe);
  caixa._actualizar = desenhar; desenhar();
  return caixa;
}
