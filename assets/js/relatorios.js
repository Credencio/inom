// Relatórios: PDF e Excel analisados (gráficos, tabelas, indicadores) e dados completos (Excel e CSV)
import { S, DATASETS, nomeDs, corDs } from "./estado.js";
import { h, icone, toast, fmtNum, download, toCSV, hoje, norm, precisa } from "./util.js";
import { registos, linhaLegivel, tabelasDe, rotuloTabela, indicador, valoresFiltro, algumDemo } from "./dados.js";
import { dadosDoGrafico, imagemGrafico } from "./graficos.js";
import { t, tr, loc, getLang, setLang } from "./i18n.js";
import { imgURL } from "./blocos.js";
import { LOGO_INOM } from "./logo_inom.js";

const NOMES_F = { provincia: "Província", distrito: "Distrito", ano: "Ano", entidade: "Entidade" };
function textoFiltros() {
  const p = [];
  for (const [k, v] of Object.entries(S.filtros)) if (v.length) { const vals = valoresFiltro(k); p.push(`${t(NOMES_F[k])}: ${v.map(x => vals.find(y => String(y.k) === String(x))?.rotulo || x).join(", ")}`); }
  for (const f of S.cruz || []) p.push(`${f.rotuloCampo}: ${f.rotulo}`);
  return p.length ? p.join(" · ") : t("Sem filtros (todos os registos)");
}
// Todos os gráficos e indicadores configurados no portal, por página e separador
function analises(dsSel) {
  const out = [];
  for (const p0 of S.cfg.paginas) for (const a0 of p0.abas || []) {
    const p = loc(p0), a = loc(a0);
    const graf = [], nums = [];
    for (const b of a.blocos || []) {
      if (b.oculto) continue;
      if (b.tipo === "grafico" && (b.dataset === "*" || !b.dataset || dsSel.includes(b.dataset))) graf.push(b);
      if (b.tipo === "numeros") for (const it of b.itens || []) if (it.dataset === "*" || !it.dataset || dsSel.includes(it.dataset)) nums.push({ ...it, grupo: b.titulo || "" });
    }
    if (graf.length || nums.length) out.push({ titulo: (p.abas.length > 1 ? `${p.titulo} · ${a.titulo}` : p.titulo), graf, nums });
  }
  return out;
}

export function montarRelatorios(el, b) {
  el.innerHTML = "";
  const escolhidas = new Set(DATASETS);
  const caixas = h("div", { class: "rel-fichas" }, DATASETS.map(ds => h("label", { class: "rel-ficha", style: { "--c": corDs(ds) } },
    h("input", { type: "checkbox", checked: true, onchange: e => { e.target.checked ? escolhidas.add(ds) : escolhidas.delete(ds); } }),
    h("span", {}, nomeDs(ds)), h("small", {}, fmtNum(registos(ds, "main").length) + " " + t("registos")))));
  const rot = h("input", { type: "checkbox", checked: true });
  let idiomaRel = getLang();
  const selIdioma = h("select", { class: "rel-idioma", onchange: e => idiomaRel = e.target.value }, [["pt", "Português"], ["en", "English"]].map(([k, r]) => h("option", { value: k, selected: k === idiomaRel }, r)));
  const estado = h("p", { class: "rel-estado", role: "status" });
  const correr = async (fn, nome) => {
    const sel = DATASETS.filter(d => escolhidas.has(d));
    if (!sel.length) return toast(t("Escolha pelo menos uma ficha."), "aviso");
    estado.textContent = `${t("A preparar")} ${nome}…`;
    const antes = getLang();
    try {
      await new Promise(r => setTimeout(r, 30));
      setLang(idiomaRel);   // o relatório sai no idioma escolhido
      const titulo = tr((b._orig || b).tituloRelatorio) || `${t("Relatório")} · ${tr(S.cfg.site.nome)}`;
      await fn(sel, { rotulos: rot.checked, titulo });
      setLang(antes); estado.textContent = `${nome} ${t("pronto.")}`;
    } catch (e) { setLang(antes); console.error(e); estado.textContent = ""; toast(t("Não foi possível gerar: ") + e.message, "erro", 8000); }
  };
  const cartao = (ic, t, d, acoes) => h("div", { class: "rel-cartao" }, h("span", { class: "rel-icone" }, icone(ic, 26)), h("h3", {}, t), h("p", {}, d), h("div", { class: "botoes" }, acoes));
  el.append(
    h("div", { class: "rel-passo" }, h("h4", {}, t("1. Fichas a incluir")), caixas),
    h("div", { class: "rel-passo" }, h("h4", {}, t("2. Filtros e idioma")), h("p", { class: "suave" }, t("Os relatórios usam os filtros escolhidos no topo do dashboard. Agora: "), h("strong", { class: "rel-filtros" }, textoFiltros())),
      h("label", { class: "rel-opcao" }, rot, " " + t("Escrever as respostas por extenso (rótulos), em vez dos códigos")),
      h("label", { class: "rel-opcao" }, t("Idioma do relatório") + ": ", selIdioma)),
    h("div", { class: "rel-cartoes" },
      cartao("pdf", t("Relatório analisado (PDF)"), t("Capa, resumo, indicadores e todos os gráficos do dashboard, cada um com a sua tabela."), [h("button", { class: "btn primario", onclick: () => correr(pdfAnalisado, "PDF") }, icone("baixar", 16), " PDF")]),
      cartao("excel", t("Relatório analisado (Excel)"), t("Uma folha de resumo, os indicadores e uma folha por gráfico, com os valores calculados."), [h("button", { class: "btn primario", onclick: () => correr(excelAnalisado, "Excel") }, icone("baixar", 16), " Excel")]),
      cartao("tabela", t("Dados completos"), t("Todos os registos de cada ficha e das suas tabelas relacionadas, sem dados pessoais."), [
        h("button", { class: "btn primario", onclick: () => correr(excelCompleto, "Excel") }, icone("baixar", 16), " Excel"),
        h("button", { class: "btn contorno", onclick: () => correr(csvCompleto, "CSV") }, icone("baixar", 16), " CSV (zip)")])),
    estado);
  document.addEventListener("filtros", () => { const f = el.querySelector(".rel-filtros"); if (f) f.textContent = textoFiltros(); });
}

/* ---------- Excel ---------- */
const nomeFolha = (s, usados) => { let n = String(s).replace(/[\\/?*[\]:]/g, " ").slice(0, 31).trim() || "Folha"; let i = 2; while (usados.has(n)) n = n.slice(0, 28) + " " + i++; usados.add(n); return n; };
async function precisaXLSX() { if (!(await precisa("XLSX"))) throw new Error(t("a biblioteca de Excel não carregou (verifique a ligação à internet)")); return window.XLSX; }
const agora = () => new Date().toLocaleString(getLang() === "en" ? "en-GB" : "pt-PT");
function folhaLeiaMe(sel, titulo, extra = []) {
  return [[t("Portal"), tr(S.cfg.site.nome)], [t("Relatório"), titulo], [t("Gerado em"), agora()], [t("Filtros"), textoFiltros()],
    [t("Fichas"), sel.map(nomeDs).join(", ")], ...(algumDemo() ? [[t("ATENÇÃO"), t("Contém dados fictícios de demonstração (fichas ainda sem Feature Service).")]] : []), ...extra];
}
async function excelAnalisado(sel, { titulo }) {
  const X = await precisaXLSX(), wb = X.utils.book_new(), usados = new Set();
  X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet(folhaLeiaMe(sel, titulo)), nomeFolha(t("Leia-me"), usados));
  const res = [[t("Ficha"), t("Registos"), t("Província(s)"), t("Primeiro ano"), t("Último ano")]];
  for (const ds of sel) { const rs = registos(ds, "main"); const anos = rs.map(r => r.v?._ano).filter(Boolean).sort(); res.push([nomeDs(ds), rs.length, new Set(rs.flatMap(r => [].concat(r.v?._provincia || []))).size, anos[0] || "", anos.at(-1) || ""]); }
  X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet(res), nomeFolha(t("Resumo"), usados));
  const an = analises(sel);
  const ind = [[t("Secção"), t("Grupo"), t("Indicador"), t("Valor")]];
  for (const s of an) for (const it of s.nums) { const v = indicador(it); ind.push([s.titulo, it.grupo, it.rotulo, v === null ? "" : +(+v).toFixed(it.decimais ?? 2)]); }
  if (ind.length > 1) X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet(ind), nomeFolha(t("Indicadores"), usados));
  for (const s of an) for (const g of s.graf) {
    const { cab, linhas } = dadosDoGrafico(g);
    X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet([[g.titulo || t("Gráfico")], [s.titulo], [], cab, ...linhas]), nomeFolha(g.titulo || t("Gráfico"), usados));
  }
  X.writeFile(wb, `${getLang() === "en" ? "analysed_report" : "relatorio_analisado"}_${hoje()}.xlsx`);
}
async function excelCompleto(sel, { titulo, rotulos }) {
  const X = await precisaXLSX(), wb = X.utils.book_new(), usados = new Set();
  const conteudo = [];
  const folhas = [];
  for (const ds of sel) for (const tb of tabelasDe(ds)) {
    const rows = registos(ds, tb).map(r => linhaLegivel(r, { rotulos }));
    if (!rows.length) continue;
    const nome = nomeFolha(`${nomeDs(ds)}${tb === "main" ? "" : " - " + rotuloTabela(ds, tb)}`, usados);
    folhas.push([nome, rows]); conteudo.push([nome, nomeDs(ds), rotuloTabela(ds, tb), rows.length]);
  }
  X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet([...folhaLeiaMe(sel, titulo, [[], [t("Folha"), t("Ficha"), t("Tabela"), t("Linhas")], ...conteudo])]), t("Leia-me"));
  for (const [n, rows] of folhas) X.utils.book_append_sheet(wb, X.utils.json_to_sheet(rows, { cellDates: true }), n);
  X.writeFile(wb, `${getLang() === "en" ? "complete_data" : "dados_completos"}_${hoje()}.xlsx`);
}
async function csvCompleto(sel, { rotulos }) {
  if (!(await precisa("JSZip"))) throw new Error(t("a biblioteca ZIP não carregou"));
  const zip = new window.JSZip();
  zip.file(getLang() === "en" ? "README.csv" : "LEIA-ME.csv", toCSV(folhaLeiaMe(sel, t("Dados completos")).map(([a, b]) => ({ campo: a, valor: b })), ["campo", "valor"]));
  for (const ds of sel) for (const tb of tabelasDe(ds)) {
    const rows = registos(ds, tb).map(r => linhaLegivel(r, { rotulos }));
    if (rows.length) zip.file(`${ds}/${tb}.csv`, toCSV(rows));
  }
  download(`${getLang() === "en" ? "complete_data" : "dados_completos"}_${hoje()}.zip`, await zip.generateAsync({ type: "blob" }));
}

/* ---------- PDF ---------- */
function hexRGB(hx) { const m = String(hx).replace("#", ""); return [0, 2, 4].map(i => parseInt(m.slice(i, i + 2), 16) || 0); }
// Lê uma imagem e devolve {url (PNG em base64), w, h}; com reserva embutida para o logótipo do InOM
function lerImagem(src) {
  return new Promise(res => {
    if (!src) return res(null);
    const img = new Image(); img.crossOrigin = "anonymous";
    img.onload = () => { try { const c = document.createElement("canvas"); c.width = img.naturalWidth; c.height = img.naturalHeight; c.getContext("2d").drawImage(img, 0, 0); res({ url: c.toDataURL("image/png"), w: c.width, h: c.height }); } catch { res(null); } };
    img.onerror = () => res(null);
    img.src = imgURL(src);
  });
}
async function logoRelatorio() {
  const src = S.cfg.site.logoRelatorio;
  let l = await lerImagem(src);
  if (!l && (!src || /inom/i.test(src))) l = await lerImagem(LOGO_INOM);
  return l;
}
async function pdfAnalisado(sel, { titulo }) {
  if (!(await precisa("jspdf"))) throw new Error(t("a biblioteca de PDF não carregou (verifique a ligação à internet)"));
  const doc = new window.jspdf.jsPDF({ unit: "mm", format: "a4" });
  const W = 210, M = 16, prim = hexRGB(S.cfg.site.cores.primaria), dest = hexRGB(S.cfg.site.cores.destaque);
  const logo = await logoRelatorio();
  const nomeSite = tr(S.cfg.site.nome) || "";
  const logoEm = (x, y, alt) => { if (!logo) return 0; const w = alt * logo.w / logo.h; doc.addImage(logo.url, "PNG", x, y, w, alt); return w; };
  // capa
  doc.setFillColor(...prim); doc.rect(0, 0, W, 297, "F");
  if (logo) { doc.setFillColor(255, 255, 255); doc.circle(M + 21, 44, 23, "F"); logoEm(M + 21 - 19 * logo.w / logo.h, 25, 38); }
  doc.setFillColor(...dest); doc.rect(M, 98, 28, 2.2, "F");
  doc.setTextColor(255, 255, 255); doc.setFont("helvetica", "normal"); doc.setFontSize(12); doc.text(doc.splitTextToSize(nomeSite, W - 2 * M), M, 86);
  doc.setFont("helvetica", "bold"); doc.setFontSize(26); doc.text(doc.splitTextToSize(titulo, W - 2 * M), M, 116);
  doc.setFont("helvetica", "normal"); doc.setFontSize(11);
  doc.text(doc.splitTextToSize(`${t("Fichas")}: ${sel.map(nomeDs).join(", ")}`, W - 2 * M), M, 156);
  doc.text(doc.splitTextToSize(`${t("Filtros")}: ${textoFiltros()}`, W - 2 * M), M, 172);
  doc.text(`${t("Gerado em ")}${agora()}`, M, 270);
  if (algumDemo()) { doc.setTextColor(...dest); doc.text(t("Contém dados fictícios de demonstração."), M, 278); }
  // resumo
  const novaPagina = () => { doc.addPage(); return M + 14; };
  let y = novaPagina();
  const titulo2 = tx => { doc.setTextColor(...prim); doc.setFont("helvetica", "bold"); doc.setFontSize(15); doc.text(doc.splitTextToSize(tx, W - 2 * M), M, y); y += 8; doc.setFont("helvetica", "normal"); doc.setTextColor(40, 40, 40); };
  titulo2(t("Resumo por ficha"));
  const corpoRes = sel.map(ds => { const rs = registos(ds, "main"); const anos = rs.map(r => r.v?._ano).filter(Boolean).sort(); return [nomeDs(ds), fmtNum(rs.length), anos.length ? `${anos[0]}–${anos.at(-1)}` : "—"]; });
  doc.autoTable({ startY: y, head: [[t("Ficha"), t("Registos"), t("Anos")]], body: corpoRes, margin: { left: M, right: M, top: M + 12 }, headStyles: { fillColor: prim }, styles: { fontSize: 10 } });
  y = doc.lastAutoTable.finalY + 10;
  const an = analises(sel);
  for (const s of an) {
    if (y > 250) y = novaPagina();
    titulo2(s.titulo);
    if (s.nums.length) {
      doc.autoTable({ startY: y, head: [[t("Indicador"), t("Valor")]], body: s.nums.map(it => { const v = indicador(it); return [it.rotulo || "", v === null ? "—" : `${it.prefixo || ""}${fmtNum(v, it.decimais ?? (v % 1 ? 1 : 0))}${it.sufixo ? " " + it.sufixo : ""}`]; }),
        margin: { left: M, right: M, top: M + 12 }, headStyles: { fillColor: prim }, styles: { fontSize: 10 }, columnStyles: { 1: { halign: "right" } } });
      y = doc.lastAutoTable.finalY + 8;
    }
    for (const g of s.graf) {
      const { cab, linhas } = dadosDoGrafico(g);
      if (!linhas.length) continue;
      const img = imagemGrafico(g, 1200, 600);
      const altImg = img ? 86 : 0;
      if (y + altImg + 20 > 282) y = novaPagina();
      doc.setFont("helvetica", "bold"); doc.setFontSize(12); doc.setTextColor(30, 30, 30); doc.text(doc.splitTextToSize(g.titulo || t("Gráfico"), W - 2 * M), M, y); y += 5;
      if (g.descricao) { doc.setFont("helvetica", "normal"); doc.setFontSize(9); doc.setTextColor(90, 90, 90); doc.text(doc.splitTextToSize(g.descricao, W - 2 * M), M, y); y += 5; }
      if (img) { doc.addImage(img, "JPEG", M, y, W - 2 * M, altImg - 4); y += altImg; }
      doc.autoTable({ startY: y, head: [cab], body: linhas.slice(0, 40).map(l => l.map((v, i) => i ? fmtNum(v) + (g.percentagem ? "%" : "") : v)), margin: { left: M, right: M, top: M + 12 },
        headStyles: { fillColor: prim, fontSize: 8 }, styles: { fontSize: 8, cellPadding: 1.4 }, columnStyles: Object.fromEntries(cab.map((_, i) => [i, i ? { halign: "right" } : {}])) });
      y = doc.lastAutoTable.finalY + 10;
    }
  }
  // cabeçalho (logótipo) e rodapé em todas as páginas, menos na capa
  const n = doc.getNumberOfPages();
  for (let i = 2; i <= n; i++) {
    doc.setPage(i);
    const lw = logoEm(M, 7, 11);
    doc.setFontSize(8); doc.setTextColor(110, 110, 110); doc.text(nomeSite, M + (lw ? lw + 3 : 0), 13.5);
    doc.setDrawColor(...prim); doc.setLineWidth(0.4); doc.line(M, 20, W - M, 20);
    doc.text(`${nomeSite} · ${titulo}`.slice(0, 110), M, 291); doc.text(`${i - 1} / ${n - 1}`, W - M, 291, { align: "right" });
  }
  doc.save(`${getLang() === "en" ? "report" : "relatorio"}_${norm(nomeSite).replace(/[^a-z0-9]+/g, "_").slice(0, 30)}_${hoje()}.pdf`);
}
