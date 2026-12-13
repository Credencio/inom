// Utilitários partilhados
import { localeNum, t } from "./i18n.js";
export function h(tag, attrs = {}, ...filhos) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k === "class") el.className = v;
    else if (k === "style" && typeof v === "object") for (const [p, x] of Object.entries(v)) { if (x === null || x === undefined) continue; p.startsWith("--") ? el.style.setProperty(p, x) : (el.style[p] = x); }
    else if (k === "html") el.innerHTML = v;
    else if (k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2), v);
    else if (v === true) el.setAttribute(k, "");
    else el.setAttribute(k, v);
  }
  const add = f => {
    if (f === null || f === undefined || f === false) return;
    if (Array.isArray(f)) return f.forEach(add);
    el.append(f instanceof Node ? f : document.createTextNode(String(f)));
  };
  filhos.forEach(add);
  return el;
}

export const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const norm = s => String(s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
export const slug = s => norm(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "item";
export const uid = (p = "b") => p + Math.random().toString(36).slice(2, 8);
export const clone = o => JSON.parse(JSON.stringify(o));
export const debounce = (f, ms = 250) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => f(...a), ms); }; };

export function fmtNum(v, dec = null) {
  if (v === null || v === undefined || v === "" || isNaN(v)) return "—";
  const n = Number(v);
  const d = dec ?? (Math.abs(n) < 10 && n % 1 ? 2 : Math.abs(n) < 100 && n % 1 ? 1 : 0);
  return n.toLocaleString(localeNum(), { minimumFractionDigits: d, maximumFractionDigits: d });
}
export function fmtData(d) {
  if (!d) return "—";
  const x = d instanceof Date ? d : new Date(d);
  return isNaN(x) ? String(d) : x.toLocaleDateString(localeNum());
}
export const hoje = () => new Date().toISOString().slice(0, 10);

// gerador pseudo-aleatório com semente (dados de demonstração estáveis)
export function rng(seed = 42) {
  let s = seed >>> 0;
  const r = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  r.int = (a, b) => a + Math.floor(r() * (b - a + 1));
  r.pick = arr => arr[Math.floor(r() * arr.length)];
  r.some = (arr, max = 3) => { const c = [...arr].sort(() => r() - 0.5); return c.slice(0, Math.max(1, r.int(1, Math.min(max, arr.length)))); };
  return r;
}

// Markdown seguro
export function md(txt) {
  const s = String(txt ?? "");
  let html;
  if (window.marked && window.marked.parse) html = window.marked.parse(s, { breaks: true });
  else html = mdSimples(s);
  return window.DOMPurify ? window.DOMPurify.sanitize(html, { ADD_ATTR: ["target"] }) : html;
}

// Markdown básico, usado se a biblioteca não carregar
function mdSimples(s) {
  const inline = t => esc(t).replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, '<img src="$2" alt="$1">').replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>')
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/\*([^*]+)\*/g, "<em>$1</em>");
  return s.split(/\n{2,}/).map(bl => {
    const l = bl.split("\n");
    if (l.every(x => /^\s*[-*] /.test(x))) return "<ul>" + l.map(x => "<li>" + inline(x.replace(/^\s*[-*] /, "")) + "</li>").join("") + "</ul>";
    const m = bl.match(/^(#{1,4}) (.*)/); if (m) return `<h${m[1].length + 1}>${inline(m[2])}</h${m[1].length + 1}>`;
    return "<p>" + l.map(inline).join("<br>") + "</p>";
  }).join("");
}

export function download(nome, conteudo, tipo = "text/plain") {
  const blob = conteudo instanceof Blob ? conteudo : new Blob([conteudo], { type: tipo });
  const a = h("a", { href: URL.createObjectURL(blob), download: nome });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

export function toCSV(linhas, colunas) {
  const c = colunas || [...new Set(linhas.flatMap(r => Object.keys(r)))];
  const q = v => { const s = v === null || v === undefined ? "" : v instanceof Date ? v.toISOString() : String(v); return /[",;\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  return "﻿" + [c.join(","), ...linhas.map(r => c.map(k => q(r[k])).join(","))].join("\n");
}

let toastBox;
export function toast(msg, tipo = "info", ms = 3500) {
  if (!toastBox) { toastBox = h("div", { class: "toasts", "aria-live": "polite" }); document.body.append(toastBox); }
  const t = h("div", { class: "toast " + tipo }, msg);
  toastBox.append(t);
  setTimeout(() => { t.classList.add("sai"); setTimeout(() => t.remove(), 400); }, ms);
}

export function modal(titulo, corpo, { largura = 560, botoes = [] } = {}) {
  const fundo = h("div", { class: "modal-fundo" });
  const fechar = () => { fundo.classList.add("sai"); setTimeout(() => fundo.remove(), 200); document.removeEventListener("keydown", esc_); };
  const esc_ = e => { if (e.key === "Escape") fechar(); };
  const caixa = h("div", { class: "modal", role: "dialog", "aria-modal": "true", style: { maxWidth: largura + "px" } },
    h("div", { class: "modal-cab" }, h("h3", {}, titulo), h("button", { class: "btn-icone", "aria-label": t("Fechar"), onclick: fechar }, icone("x"))),
    h("div", { class: "modal-corpo" }, corpo),
    botoes.length ? h("div", { class: "modal-pe" }, botoes.map(b => h("button", { class: "btn " + (b.classe || ""), onclick: () => { if (b.acao?.() !== false) fechar(); } }, b.texto))) : null);
  fundo.append(caixa);
  fundo.addEventListener("click", e => { if (e.target === fundo) fechar(); });
  document.addEventListener("keydown", esc_);
  document.body.append(fundo);
  return { fechar, caixa };
}

export function confirmar(msg, texto = "Confirmar") {
  return new Promise(res => {
    modal("Confirmar", h("p", {}, msg), { botoes: [{ texto: "Cancelar", acao: () => res(false) }, { texto, classe: "primario", acao: () => res(true) }] });
  });
}

// Ícones (traço simples, 24×24)
const P = {
  folha: "M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z|M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12",
  grafico: "M3 3v18h18|M7 16v-5|M12 16V8|M17 16v-9",
  doc: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z|M14 2v6h6|M8 13h8|M8 17h8",
  ferramenta: "M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z",
  mail: "M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z|M22 6l-10 7L2 6",
  engrenagem: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z|M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z",
  cima: "M12 19V5|M5 12l7-7 7 7",
  baixar: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4|M7 10l5 5 5-5|M12 15V3",
  imagem: "M3 5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z|M8.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z|M21 15l-5-5L5 21",
  tabela: "M3 3h18v18H3z|M3 9h18|M3 15h18|M9 3v18",
  mapa: "M1 6v16l7-4 8 4 7-4V2l-7 4-8-4-7 4z|M8 2v16|M16 6v16",
  externo: "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6|M15 3h6v6|M10 14L21 3",
  qr: "M3 3h7v7H3z|M14 3h7v7h-7z|M3 14h7v7H3z|M14 14h3v3h-3z|M20 14v3|M14 20h3|M20 20h1",
  procurar: "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z|M21 21l-4.35-4.35",
  mais: "M12 5v14|M5 12h14",
  lixo: "M3 6h18|M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6|M10 11v6|M14 11v6|M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2",
  sobe: "M18 15l-6-6-6 6", desce: "M6 9l6 6 6-6", direita: "M9 18l6-6-6-6", esquerda: "M15 18l-6-6 6-6",
  editar: "M12 20h9|M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z",
  copiar: "M9 9h11v11H9z|M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1",
  x: "M18 6L6 18|M6 6l12 12", menu: "M3 6h18|M3 12h18|M3 18h18", check: "M20 6L9 17l-5-5",
  olho: "M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z|M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  telefone: "M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z",
  local: "M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z|M12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  relogio: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z|M12 6v6l4 2",
  pdf: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z|M14 2v6h6|M9 15h1.5a1.5 1.5 0 0 0 0-3H9v6",
  excel: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z|M14 2v6h6|M8 12l4 6|M12 12l-4 6",
  telemovel: "M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z|M12 18h.01",
  escudo: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z|M9 12l2 2 4-4",
  filtro: "M22 3H2l8 9.46V19l4 2v-8.54L22 3z",
  pessoas: "M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2|M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z|M23 21v-2a4 4 0 0 0-3-3.87|M16 3.13a4 4 0 0 1 0 7.75",
  onda: "M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1|M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1|M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1",
  guardar: "M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z|M17 21v-8H7v8|M7 3v5h8",
  nuvem: "M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z|M12 12v6|M9 15l3-3 3 3",
  ligacao: "M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71|M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71",
  arrastar: "M9 5h.01|M9 12h.01|M9 19h.01|M15 5h.01|M15 12h.01|M15 19h.01",
  casa: "M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z|M9 22V12h6v10",
  info: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z|M12 16v-4|M12 8h.01",
  estrela: "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z",
};
export const ICONES = Object.keys(P);
export function icone(nome, tam = 20) {
  const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("width", tam); s.setAttribute("height", tam);
  s.setAttribute("fill", "none"); s.setAttribute("stroke", "currentColor"); s.setAttribute("stroke-width", "2");
  s.setAttribute("stroke-linecap", "round"); s.setAttribute("stroke-linejoin", "round"); s.setAttribute("aria-hidden", "true");
  s.classList.add("ic");
  for (const d of (P[nome] || P.info).split("|")) { const p = document.createElementNS("http://www.w3.org/2000/svg", "path"); p.setAttribute("d", d); s.append(p); }
  return s;
}

// Animação de entrada ao rolar
let obs;
export function revelar(raiz = document) {
  if (!("IntersectionObserver" in window)) return;
  obs = obs || new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("visivel"); obs.unobserve(e.target); } }), { threshold: 0.08 });
  raiz.querySelectorAll(".revela:not(.visivel)").forEach(el => obs.observe(el));
}

// Contador animado para números
export function contar(el, alvo, dec = 0, ms = 1100) {
  if (alvo === null || isNaN(alvo)) { el.textContent = "—"; return; }
  const ini = performance.now();
  const passo = t => {
    const p = Math.min(1, (t - ini) / ms), e = 1 - Math.pow(1 - p, 3);
    el.textContent = fmtNum(alvo * e, dec);
    if (p < 1) requestAnimationFrame(passo); else el.textContent = fmtNum(alvo, dec);
  };
  requestAnimationFrame(passo);
}

export const lerFicheiro = (f, como = "dataURL") => new Promise((res, rej) => {
  const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej;
  if (como === "texto") r.readAsText(f); else if (como === "buffer") r.readAsArrayBuffer(f); else r.readAsDataURL(f);
});

/* ---------- bibliotecas pesadas, carregadas só quando são precisas ---------- */
// cada ficheiro: primeiro a cópia dentro do portal (assets/vendor), depois a CDN
const CDN = "https://cdn.jsdelivr.net/npm/";
const LIBS = {
  XLSX: [["assets/vendor/xlsx.full.min.js", CDN + "xlsx@0.18.5/dist/xlsx.full.min.js"]],
  jspdf: [["assets/vendor/jspdf.umd.min.js", CDN + "jspdf@2.5.1/dist/jspdf.umd.min.js"], ["assets/vendor/jspdf.plugin.autotable.min.js", CDN + "jspdf-autotable@3.8.2/dist/jspdf.plugin.autotable.min.js"]],
  JSZip: [["assets/vendor/jszip.min.js", CDN + "jszip@3.10.1/dist/jszip.min.js"]]
};
const pedidosScript = {};
function script(src) {
  return pedidosScript[src] ||= new Promise((ok, falha) => {
    const el = document.createElement("script"); el.src = src; el.async = false;
    el.onload = ok; el.onerror = () => { delete pedidosScript[src]; falha(new Error("não foi possível carregar " + src.split("/").pop())); };
    document.head.append(el);
  });
}
export async function precisa(nome) {
  const pronto = () => nome === "jspdf" ? !!(window.jspdf && window.jspdf.jsPDF && window.jspdf.jsPDF.API.autoTable) : !!window[nome];
  if (pronto()) return true;
  for (const alternativas of LIBS[nome]) {
    for (const u of alternativas) { try { await script(u); break; } catch (e) { console.warn(e.message); } }
  }
  return pronto();
}
