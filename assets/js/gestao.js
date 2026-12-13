// Gestão do portal: muda tudo sem programar. Rascunho guardado no navegador; publicar grava no GitHub.
import { S, DATASETS, nomeDs, guardarRascunho, descartarRascunho, marcarPublicado, completar } from "./estado.js";
import { h, icone, ICONES, toast, modal, confirmar, debounce, slug, uid, clone, download, lerFicheiro, hoje, norm, esc, precisa } from "./util.js";
import { BLOCOS, IMAGENS, imgURL } from "./blocos.js";
import { camposDe, tabelasDe, rotuloTabela, VIRTUAIS, opcoes, inspeccionar, campo as campoSchema, privados, NIVEIS, campoNivel } from "./dados.js";
import { desenharMoldura, desenharPagina, recarregarDados, aplicarTema } from "./app.js";
import * as GH from "./github.js";
import { blocosFicha } from "./auto.js";
import { tr } from "./i18n.js";
import { pedirSenha, temSenha, definirSenha, retirarSenha, terminarSessao, criptoDisponivel } from "./acesso.js";

let painel, corpo, tituloEl, voltarBt, pilha = [];
const abertos = new WeakSet();
const FONTES = ["Fraunces", "Playfair Display", "Merriweather", "Lora", "DM Serif Display", "Space Grotesk", "Inter", "DM Sans", "Nunito Sans", "Public Sans", "Rubik", "Source Sans 3", "IBM Plex Sans", "Montserrat", "Poppins", "Work Sans"];

/* ---------- painel ---------- */
export async function abrirGestao(seccao) {
  if (!(await pedirSenha())) return;
  if (!painel) criarPainel();
  painel.classList.add("aberto"); document.body.classList.add("com-gestao");
  pilha = [{ t: "Gestão do portal", f: vMenu }];
  if (seccao === "publicar") pilha.push({ t: "Publicar", f: vPublicar });
  mostrar();
}
function fechar() { painel.classList.remove("aberto"); document.body.classList.remove("com-gestao"); }
function criarPainel() {
  tituloEl = h("h2", {}, "");
  voltarBt = h("button", { class: "btn-icone", "aria-label": "Voltar", onclick: () => { pilha.pop(); mostrar(); } }, icone("esquerda", 20));
  corpo = h("div", { class: "g-corpo" });
  const estado = h("span", { class: "g-estado" });
  painel = h("aside", { class: "gestao", "aria-label": "Gestão do portal" },
    h("div", { class: "g-cab" }, voltarBt, tituloEl, h("button", { class: "btn-icone", "aria-label": "Fechar a gestão", onclick: fechar }, icone("x", 20))),
    corpo,
    h("div", { class: "g-pe" }, estado, h("button", { class: "btn contorno pequeno", onclick: () => ir("Cópia de segurança", vBackup) }, icone("guardar", 15), " Backup"), h("button", { class: "btn primario pequeno", onclick: () => ir("Publicar", vPublicar) }, icone("nuvem", 15), " Publicar")));
  painel._estado = estado;
  document.body.append(painel);
  actualizarEstado();
}
function actualizarEstado() {
  if (!painel) return;
  const n = Object.keys(S.pendentes).length;
  painel._estado.textContent = S.rascunho ? `Rascunho por publicar${n ? ` · ${n} ficheiro(s)` : ""}` : "Tudo publicado";
  painel._estado.className = "g-estado " + (S.rascunho ? "aviso" : "ok");
}
function ir(t, f, ...args) { pilha.push({ t, f, args }); mostrar(); }
function mostrar() {
  const v = pilha.at(-1);
  tituloEl.textContent = v.t; voltarBt.style.visibility = pilha.length > 1 ? "visible" : "hidden";
  const y = corpo.scrollTop;
  corpo.innerHTML = "";
  v.f(corpo, ...(v.args || []));
  corpo.scrollTop = v._mesma ? y : 0;
}
function refazer() { const v = pilha.at(-1); v._mesma = true; mostrar(); v._mesma = false; }

const redesenhar = debounce(() => desenharPagina({ manterScroll: true }), 350);
const redesenharTudo = debounce(() => { desenharMoldura(); }, 300);
function alterou({ estrutura = false } = {}) {
  guardarRascunho(); actualizarEstado();
  if (estrutura) redesenharTudo(); else redesenhar();
}

/* ---------- elementos de formulário ---------- */
const grupo = (rot, ctrl, ajuda) => h("label", { class: "g-campo" }, h("span", { class: "g-rot" }, rot), ctrl, ajuda ? h("small", { class: "g-ajuda" }, ajuda) : null);
const sel = (opts, valor, onchange, vazio) => h("select", { onchange: e => onchange(e.target.value) },
  vazio !== undefined ? h("option", { value: "" }, vazio) : null,
  (Array.isArray(opts) ? opts : Object.entries(opts)).map(([k, r]) => h("option", { value: k, selected: String(valor ?? "") === String(k) }, r)));

function opcoesCampo(ds, tab, { virtuais, numerico } = {}) {
  const out = [];
  if (virtuais || ds === "*") for (const [k, r] of Object.entries(VIRTUAIS)) if (ds === "*" || k !== "_dataset") out.push([k, `${r} (automático)`]);
  if (ds && ds !== "*") for (const c of camposDe(ds, tab || "main")) {
    if (["image"].includes(c.tipo)) continue;
    if (numerico && !["integer", "decimal", "calculate"].includes(c.tipo)) continue;
    out.push([c.nome, `${c.rotulo.slice(0, 60)} · ${c.nome}`]);
  }
  if (numerico && (ds === "*" || !ds)) out.push(["_provincia", "Província (para «valores distintos»)"], ["_entidade", "Entidade (para «valores distintos»)"]);
  return out;
}

async function carregarFicheiro(aceitar, pasta) {
  return new Promise(res => {
    const inp = h("input", { type: "file", accept: aceitar, style: { display: "none" }, onchange: async () => {
      const f = inp.files[0]; inp.remove(); if (!f) return res(null);
      if (f.size > 25e6) { toast("Ficheiro demasiado grande (máximo 25 MB).", "erro"); return res(null); }
      let dataURL = await lerFicheiro(f);
      let nome = f.name;
      if (/^image\/(jpeg|png|webp)/.test(f.type) && f.size > 500e3) { dataURL = await reduzir(dataURL); nome = nome.replace(/\.\w+$/, ".jpg"); }
      const ext = (nome.split(".").pop() || "bin").toLowerCase();
      const caminho = `${pasta}/${hoje()}-${slug(nome.replace(/\.\w+$/, "")).slice(0, 40)}.${ext}`;
      const base64 = dataURL.split(",")[1];
      const blob = await (await fetch(dataURL)).blob();
      S.pendentes[caminho] = { base64, url: URL.createObjectURL(blob), nome: f.name, bytes: blob.size };
      actualizarEstado();
      if (!GH.ligado()) toast("Ficheiro preparado. Ligue o GitHub e publique para ele ficar no site.", "aviso", 6000);
      res(caminho);
    } });
    document.body.append(inp); inp.click();
  });
}
function reduzir(dataURL, max = 1920) {
  return new Promise(res => { const img = new Image(); img.onload = () => {
    const k = Math.min(1, max / Math.max(img.width, img.height)); const c = document.createElement("canvas");
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    res(c.toDataURL("image/jpeg", 0.85)); }; img.src = dataURL; });
}

function escolherImagem(atual, cb) {
  const lista = [...IMAGENS.map(i => ({ url: i.url, nome: i.nome })), ...Object.keys(S.pendentes).filter(k => /\.(jpe?g|png|webp|gif|svg)$/i.test(k)).map(k => ({ url: k, nome: S.pendentes[k].nome + " (por publicar)" }))];
  const grelha = h("div", { class: "g-galeria" });
  const m = modal("Escolher imagem", h("div", {}, h("p", { class: "suave" }, "Imagens incluídas, as que carregou e as já publicadas no site."), grelha), { largura: 760 });
  const pintar = arr => { grelha.innerHTML = ""; arr.forEach(i => grelha.append(h("button", { class: "g-gal-item" + (i.url === atual ? " activo" : ""), onclick: () => { cb(i.url); m.fechar(); } }, h("img", { src: imgURL(i.url), alt: "" }), h("small", {}, i.nome)))); };
  pintar(lista);
  if (GH.ligado()) GH.arvore().then(t => { const ext = t.ficheiros.filter(f => /^assets\/(uploads|img)\/.*\.(jpe?g|png|webp|gif|svg)$/i.test(f.path)).map(f => ({ url: f.path, nome: f.path.split("/").pop() })); pintar([...lista, ...ext]); }).catch(() => { /* */ });
}

function editor(sp, obj, ctx) {
  const v = obj[sp.k];
  const set = (val, opts) => { if (val === "" || val === undefined || val === null) delete obj[sp.k]; else obj[sp.k] = val; alterou(opts); };
  const dsCtx = obj.dataset ?? ctx.ds, tabCtx = obj.tabela ?? ctx.tab;
  if (["texto", "area", "md"].includes(sp.tipo) && !sp.mono && S.cfg.site.bilingue !== false) return editorBilingue(sp, obj);
  switch (sp.tipo) {
    case "texto": case "url": return grupo(sp.rotulo, h("input", { type: "text", value: v ?? "", placeholder: sp.tipo === "url" ? "https://… ou #/pagina" : "", oninput: e => set(e.target.value) }), sp.ajuda);
    case "data": return grupo(sp.rotulo, h("input", { type: "date", value: v ?? "", onchange: e => set(e.target.value) }), sp.ajuda);
    case "numero": return grupo(sp.rotulo, h("input", { type: "number", value: v ?? "", min: sp.min, max: sp.max, step: "any", oninput: e => set(e.target.value === "" ? "" : Number(e.target.value)) }), sp.ajuda);
    case "area": return grupo(sp.rotulo, h("textarea", { rows: 3, oninput: e => set(e.target.value) }, v ?? ""), sp.ajuda);
    case "md": return grupo(sp.rotulo, editorMD(v ?? "", t => set(t)), sp.ajuda || "Negrito: **texto** · Itálico: *texto* · Ligação: [texto](endereço) · Lista: - item");
    case "bool": return h("label", { class: "g-bool" }, h("input", { type: "checkbox", checked: sp.k === "pesquisa" || sp.k === "descarregar" || sp.k === "botaoAbrir" || sp.k === "qr" || sp.k === "formulario" || sp.k === "web" || sp.k === "fixo" || sp.k === "interactivo" ? v !== false : !!v, onchange: e => set(e.target.checked) }), h("span", {}, sp.rotulo));
    case "cor": return grupo(sp.rotulo, h("div", { class: "g-linha" }, h("input", { type: "color", value: v || "#1f6f8b", oninput: e => set(e.target.value) }), h("button", { class: "btn claro pequeno", onclick: e => { e.preventDefault(); set(""); refazer(); } }, "Automática")), sp.ajuda);
    case "select": return grupo(sp.rotulo, sel(sp.opcoes, v, x => set(x), "—"), sp.ajuda);
    case "multi": return grupo(sp.rotulo, h("div", { class: "g-multi" }, Object.entries(sp.opcoes).map(([k, r]) => h("label", {}, h("input", { type: "checkbox", checked: (v || []).includes(k), onchange: e => { const s = new Set(obj[sp.k] || []); e.target.checked ? s.add(k) : s.delete(k); set([...s]); } }), r))));
    case "icone": return grupo(sp.rotulo, h("div", { class: "g-icones" }, h("button", { class: "g-ic" + (!v ? " activo" : ""), title: "Nenhum", onclick: e => { e.preventDefault(); set(""); refazer(); } }, "—"), ICONES.map(n => h("button", { class: "g-ic" + (v === n ? " activo" : ""), title: n, onclick: e => { e.preventDefault(); set(n); refazer(); } }, icone(n, 18)))));
    case "imagem": {
      const prev = h("div", { class: "g-img-prev", style: { backgroundImage: v ? `url("${imgURL(v)}")` : "none" } }, v ? null : icone("imagem", 22));
      const inp = h("input", { type: "text", value: v ?? "", placeholder: "Endereço da imagem", oninput: e => { set(e.target.value); prev.style.backgroundImage = `url("${imgURL(e.target.value)}")`; } });
      return grupo(sp.rotulo, h("div", { class: "g-img" }, prev, h("div", {}, inp, h("div", { class: "g-linha" },
        h("button", { class: "btn claro pequeno", onclick: async e => { e.preventDefault(); const c = await carregarFicheiro("image/*", "assets/uploads"); if (c) { set(c); refazer(); } } }, icone("nuvem", 14), " Carregar"),
        h("button", { class: "btn claro pequeno", onclick: e => { e.preventDefault(); escolherImagem(v, u => { set(u); refazer(); }); } }, icone("imagem", 14), " Escolher"),
        v ? h("button", { class: "btn claro pequeno", onclick: e => { e.preventDefault(); set(""); refazer(); } }, "Tirar") : null))), sp.ajuda);
    }
    case "ficheiro": return grupo(sp.rotulo, h("div", {}, h("input", { type: "text", value: v ?? "", placeholder: "Endereço do documento ou ligação", oninput: e => set(e.target.value) }),
      h("div", { class: "g-linha" }, h("button", { class: "btn claro pequeno", onclick: async e => { e.preventDefault(); const c = await carregarFicheiro("*/*", "docs/uploads"); if (c) { set(c); refazer(); } } }, icone("nuvem", 14), " Carregar ficheiro"))), "PDF, Word, Excel, imagens… ou uma ligação externa");
    case "dataset": return grupo(sp.rotulo, sel([...(sp.todas ? [["*", "Todas as fichas"]] : []), ...DATASETS.map(d => [d, nomeDs(d)])], v, x => { set(x); delete obj.tabela; if (obj.dimensao && !obj.dimensao.startsWith("_")) delete obj.dimensao; refazer(); }, sp.todas ? undefined : "—"));
    case "tabela": {
      if (!dsCtx || dsCtx === "*") return null;
      const tabs = tabelasDe(dsCtx).filter(t => !sp.soGeo || t === "main" || S.schema.datasets[dsCtx].tabelas[t].geometria);
      return grupo(sp.rotulo, sel(tabs.map(t => [t, rotuloTabela(dsCtx, t)]), v || "main", x => { set(x === "main" ? "" : x); refazer(); }), "As repetições da ficha são tabelas separadas");
    }
    case "campo": return grupo(sp.rotulo, sel(opcoesCampo(dsCtx, tabCtx, sp), v, x => { set(x); refazer(); }, sp.vazio || sp.numerico ? "—" : "Escolha…"), sp.ajuda);
    case "campos": {
      const inp = h("input", { type: "text", value: v ?? "", oninput: e => set(e.target.value) });
      return grupo(sp.rotulo, h("div", {}, inp, dsCtx && dsCtx !== "*" ? sel(opcoesCampo(dsCtx, tabCtx), "", x => { if (!x) return; inp.value = [inp.value, x].filter(Boolean).join(", "); set(inp.value); }, "+ acrescentar campo…") : null));
    }
    case "valor": {
      const c = obj.campo && dsCtx && dsCtx !== "*" ? campoSchema(dsCtx, obj.campo) : null;
      if (["preenchido", "vazio"].includes(obj.op)) return null;
      const ops = c && c.lista ? opcoes(dsCtx, c.nome) : [];
      return grupo(sp.rotulo, ops.length ? sel(ops.map(o => [o.name, o.label]), v, x => set(x), "Escolha…") : h("input", { type: "text", value: v ?? "", oninput: e => set(e.target.value) }));
    }
    case "lista": return editorLista(sp, obj, { ds: dsCtx, tab: tabCtx });
    default: return null;
  }
}
// Texto em português e inglês. Guarda "texto" (só PT) ou {pt, en}.
function editorBilingue(sp, obj) {
  const v = obj[sp.k];
  const cur = typeof v === "object" && v ? { pt: v.pt || "", en: v.en || "" } : { pt: v ?? "", en: "" };
  const gravar = () => { if (!cur.pt && !cur.en) delete obj[sp.k]; else obj[sp.k] = cur.en ? { pt: cur.pt, en: cur.en } : cur.pt; alterou(); };
  const ctrl = l => sp.tipo === "md" ? editorMD(cur[l], x => { cur[l] = x; gravar(); }, l === "en" ? cur.pt : "")
    : sp.tipo === "area" ? h("textarea", { rows: 3, placeholder: l === "en" ? cur.pt : "", oninput: e => { cur[l] = e.target.value; gravar(); } }, cur[l])
    : h("input", { type: "text", value: cur[l], placeholder: l === "en" ? (cur.pt ? "EN: " + cur.pt : "") : "", oninput: e => { cur[l] = e.target.value; gravar(); } });
  return grupo(sp.rotulo, h("div", { class: "g-bi" }, h("div", { class: "g-bi-l" }, h("span", { class: "g-bi-tag" }, "PT"), ctrl("pt")), h("div", { class: "g-bi-l" }, h("span", { class: "g-bi-tag en" }, "EN"), ctrl("en"))),
    sp.ajuda || (sp.tipo === "md" ? "Negrito: **texto** · Itálico: *texto* · Ligação: [texto](endereço) · Lista: - item · EN vazio = mostra o PT" : "EN vazio = mostra o texto em português"));
}
function editorMD(valor, onchange, ph = "") {
  const ta = h("textarea", { rows: 5, placeholder: ph, oninput: () => onchange(ta.value) }, valor);
  const ins = (a, b = "", ph = "texto") => { const s = ta.selectionStart, e = ta.selectionEnd, t = ta.value.slice(s, e) || ph; ta.setRangeText(a + t + b, s, e, "end"); ta.focus(); onchange(ta.value); };
  const bt = (rot, f, t) => h("button", { class: "g-md-bt", title: t, onclick: e => { e.preventDefault(); f(); } }, rot);
  return h("div", { class: "g-md" }, h("div", { class: "g-md-barra" },
    bt(h("b", {}, "B"), () => ins("**", "**"), "Negrito"), bt(h("i", {}, "I"), () => ins("*", "*"), "Itálico"),
    bt("H", () => ins("\n### ", "", "Título"), "Subtítulo"), bt("•", () => ins("\n- ", "", "item"), "Lista"),
    bt(icone("ligacao", 14), () => { const u = prompt("Endereço da ligação:", "https://"); if (u) ins("[", `](${u})`); }, "Ligação"),
    bt(icone("imagem", 14), async () => { const c = await carregarFicheiro("image/*", "assets/uploads"); if (c) ins("![", `](${c})`, "imagem"); }, "Inserir imagem")), ta);
}
function tituloItem(it, i) { return tr(it.titulo || it.rotulo || it.nome || it.texto || it.pergunta || it.quando) || (it.campo ? `${it.campo} ${it.op || "="} ${it.valor ?? ""}` : "") || (it.dataset ? nomeDs(it.dataset) : "") || (it.min !== undefined ? `≥ ${it.min}` : "") || `Item ${i + 1}`; }
function editorLista(sp, obj, ctx) {
  const arr = obj[sp.k] = obj[sp.k] || [];
  const caixa = h("div", { class: "g-lista" });
  arr.forEach((it, i) => {
    const aberto = abertos.has(it);
    const mover = d => { const j = i + d; if (j < 0 || j >= arr.length) return; [arr[i], arr[j]] = [arr[j], arr[i]]; alterou(); refazer(); };
    caixa.append(h("div", { class: "g-item" + (aberto ? " aberto" : "") },
      h("div", { class: "g-item-cab" },
        h("button", { class: "g-item-tit", onclick: e => { e.preventDefault(); aberto ? abertos.delete(it) : abertos.add(it); refazer(); } }, icone(aberto ? "desce" : "direita", 14), h("span", {}, String(tituloItem(it, i)).slice(0, 60))),
        h("button", { class: "btn-icone mini", title: "Subir", onclick: e => { e.preventDefault(); mover(-1); } }, icone("sobe", 14)),
        h("button", { class: "btn-icone mini", title: "Descer", onclick: e => { e.preventDefault(); mover(1); } }, icone("desce", 14)),
        h("button", { class: "btn-icone mini", title: "Duplicar", onclick: e => { e.preventDefault(); arr.splice(i + 1, 0, clone(it)); alterou(); refazer(); } }, icone("copiar", 14)),
        h("button", { class: "btn-icone mini perigo", title: "Apagar", onclick: e => { e.preventDefault(); arr.splice(i, 1); alterou(); refazer(); } }, icone("lixo", 14))),
      aberto ? h("div", { class: "g-item-corpo" }, sp.item.map(s => editor(s, it, ctx))) : null));
  });
  caixa.append(h("button", { class: "btn claro pequeno g-add", onclick: e => { e.preventDefault(); const n = sp.novo ? sp.novo() : {}; arr.push(n); abertos.add(n); alterou(); refazer(); } }, icone("mais", 14), " Acrescentar"));
  return grupo(sp.rotulo, caixa);
}

/* ---------- vistas ---------- */
function vMenu(el) {
  const { pag } = (() => { const [, pid] = location.hash.replace(/^#/, "").split("?")[0].split("/"); return { pag: S.cfg.paginas.find(p => p.id === pid) || S.cfg.paginas.find(p => !p.oculta) }; })();
  const item = (ic, t, d, f) => h("button", { class: "g-menu-item", onclick: f }, h("span", { class: "g-menu-ic" }, icone(ic, 20)), h("span", {}, h("strong", {}, t), h("small", {}, d)), icone("direita", 16));
  if (!temSenha()) el.append(h("div", { class: "g-caixa aviso" }, h("strong", {}, "O painel de Gestão não tem senha"), h("p", {}, "Qualquer visitante consegue abri-lo (embora só publique quem tiver o token do GitHub). Defina uma senha de administração."), h("div", { class: "g-linha" }, h("button", { class: "btn primario pequeno", onclick: () => ir("Senha da Gestão", vSenha) }, "Definir a senha"))));
  el.append(
    h("div", { class: "g-caixa " + (S.rascunho ? "aviso" : "ok") }, h("strong", {}, S.rascunho ? "Há alterações por publicar" : "O site está igual ao publicado"),
      h("p", {}, S.rascunho ? "As alterações já se vêem neste navegador. Para todos as verem, publique-as." : "Todas as alterações que fizer aparecem logo neste navegador, como rascunho."),
      S.rascunho ? h("div", { class: "g-linha" }, h("button", { class: "btn primario pequeno", onclick: () => ir("Publicar", vPublicar) }, "Publicar agora"), h("button", { class: "btn claro pequeno", onclick: async () => { if (await confirmar("Descartar todas as alterações não publicadas?", "Descartar")) { descartarRascunho(); desenharMoldura(); actualizarEstado(); refazer(); } } }, "Descartar")) : null),
    pag ? item("editar", `Editar esta página: ${tr(pag.titulo)}`, "Textos, imagens, gráficos e blocos da página aberta", () => ir(tr(pag.titulo), vPagina, pag)) : null,
    item("estrela", "Identidade e aspecto", "Nome, logótipo, cores, letra, rodapé", () => ir("Identidade e aspecto", vIdentidade)),
    item("menu", "Páginas e conteúdo", "Criar, ordenar, esconder e editar páginas, separadores e blocos", () => ir("Páginas e conteúdo", vPaginas)),
    item("nuvem", "Fontes de dados", "Links dos Feature Services de cada ficha e das suas tabelas", () => ir("Fontes de dados", vFontes)),
    item("check", "Validação dos dados", "Que níveis de validação um registo precisa para aparecer no portal", () => ir("Validação dos dados", vValidacao)),
    item("procurar", "Qualidade dos dados", "Estado da validação por ficha e província, e registos com problemas", () => ir("Qualidade dos dados", el => import("./qualidade.js").then(m => m.vQualidade(el)))),
    item("escudo", "Senha da Gestão", temSenha() ? "Definida. Mudar ou retirar a senha de administração" : "Ainda não há senha: qualquer pessoa abre este painel", () => ir("Senha da Gestão", vSenha)),
    item("escudo", "Privacidade", "Campos que nunca aparecem nem se descarregam", () => ir("Privacidade", vPrivacidade)),
    item("imagem", "Ficheiros", "Imagens e documentos carregados", () => ir("Ficheiros", vFicheiros)),
    item("guardar", "Cópia de segurança", "Backup completo do portal e restauro", () => ir("Cópia de segurança", vBackup)),
    item("ligacao", "Ligação ao GitHub", GH.ligado() ? `Ligado a ${GH.repo().owner}/${GH.repo().repo}` : "Necessária para publicar", () => ir("Ligação ao GitHub", vGitHub)),
    item("info", "Ajuda", "Como funciona a Gestão", () => ir("Ajuda", vAjuda)));
}

function vIdentidade(el) {
  const s = S.cfg.site;
  const E = (sp, o = s) => { const x = editor(sp, o, {}); x?.addEventListener("input", () => alterou({ estrutura: true })); x?.addEventListener("change", () => alterou({ estrutura: true })); return x; };
  el.append(h("h3", { class: "g-sec" }, "Nome e logótipo"),
    E({ k: "nome", rotulo: "Nome do portal", tipo: "texto" }), E({ k: "subtitulo", rotulo: "Subtítulo", tipo: "texto" }),
    E({ k: "logo", rotulo: "Logótipo (vazio = ícone de folha)", tipo: "imagem" }), E({ k: "favicon", rotulo: "Ícone do separador do navegador", tipo: "imagem" }),
    E({ k: "largura", rotulo: "Largura do conteúdo", tipo: "select", opcoes: [["ecra", "Ajustar ao ecrã (toda a largura)"], ["larga", "Larga (até 1600 px, centrada)"], ["normal", "Normal (até 1240 px, centrada)"]] }),
    h("h3", { class: "g-sec" }, "Cores"),
    ...[["primaria", "Principal (menus, títulos, botões)"], ["secundaria", "Secundária"], ["destaque", "Destaque (etiquetas, detalhes)"], ["fundo", "Fundo das páginas"], ["texto", "Texto"]].map(([k, r]) =>
      grupo(r, h("input", { type: "color", value: s.cores[k], oninput: e => { s.cores[k] = e.target.value; aplicarTema(); guardarRascunho(); actualizarEstado(); } }))),
    h("div", { class: "g-linha" }, ...[["Mangal", { primaria: "#0F4C3A", secundaria: "#1F6F8B", destaque: "#E07A3F", fundo: "#F7F5EF", texto: "#1B2A26" }], ["Oceano", { primaria: "#0B3C5D", secundaria: "#328CC1", destaque: "#D9B310", fundo: "#F4F7F9", texto: "#14232E" }], ["Terra", { primaria: "#5B3A29", secundaria: "#7A8B4E", destaque: "#D1803C", fundo: "#F8F4EC", texto: "#2A1F18" }], ["Sóbrio", { primaria: "#22313F", secundaria: "#4B6584", destaque: "#2BAE66", fundo: "#F5F6F8", texto: "#1E272E" }]]
      .map(([n, c]) => h("button", { class: "btn claro pequeno", onclick: () => { s.cores = { ...c }; alterou({ estrutura: true }); refazer(); } }, h("i", { class: "g-amostra", style: { background: c.primaria } }), n))),
    h("h3", { class: "g-sec" }, "Letra"),
    grupo("Títulos", sel(FONTES.map(f => [f, f]), s.fonteTitulos, x => { s.fonteTitulos = x; alterou({ estrutura: true }); })),
    grupo("Texto", sel(FONTES.map(f => [f, f]), s.fonteTexto, x => { s.fonteTexto = x; alterou({ estrutura: true }); })),
    h("h3", { class: "g-sec" }, "Idiomas"),
    editor({ k: "bilingue", rotulo: "Site bilingue (botão PT/EN no menu)", tipo: "bool" }, s, {}),
    grupo("Idioma em que o site abre", sel({ pt: "Português", en: "English" }, s.idiomaPadrao || "pt", x => { s.idiomaPadrao = x; alterou({ estrutura: true }); })),
    h("h3", { class: "g-sec" }, "Logótipos"),
    E({ k: "logoRelatorio", rotulo: "Logótipo nos relatórios em PDF", tipo: "imagem" }),
    E({ k: "apoiosTitulo", rotulo: "Título da faixa de apoios (rodapé)", tipo: "texto" }),
    E({ k: "apoios", rotulo: "Logótipos de apoio (rodapé)", tipo: "lista", item: [{ k: "nome", rotulo: "Nome", tipo: "texto", mono: true }, { k: "logo", rotulo: "Logótipo", tipo: "imagem" }, { k: "link", rotulo: "Ligação (opcional)", tipo: "url" }], novo: () => ({ nome: "Parceiro", logo: "" }) }),
    h("h3", { class: "g-sec" }, "Faixa de aviso e rodapé"),
    E({ k: "aviso", rotulo: "Faixa de aviso no topo (vazio = sem faixa)", tipo: "md" }), E({ k: "rodape", rotulo: "Texto do rodapé", tipo: "md" }),
    E({ k: "redes", rotulo: "Ligações no rodapé", tipo: "lista", item: [{ k: "nome", rotulo: "Nome", tipo: "texto" }, { k: "link", rotulo: "Endereço", tipo: "url" }], novo: () => ({ nome: "Ligação", link: "https://" }) }));
}

const MODELOS = {
  vazia: ["Página em branco", () => [{ id: uid(), tipo: "texto", titulo: "Título", texto: "Texto da página." }]],
  texto: ["Texto e imagens", () => ["hero", "texto_imagem", "cartoes"].map(t => ({ id: uid(), tipo: t, ...BLOCOS[t].novo() }))],
  documentos: ["Documentos", () => [{ id: uid(), tipo: "documentos", ...BLOCOS.documentos.novo() }]],
  incorporar: ["Página incorporada", () => [{ id: uid(), tipo: "incorporar", ...BLOCOS.incorporar.novo() }]],
  incorporar_abas: ["Páginas incorporadas em separadores", () => [{ id: uid(), tipo: "incorporar_abas", ...BLOCOS.incorporar_abas.novo() }]],
  contacto: ["Contacto", () => [{ id: uid(), tipo: "contacto", ...BLOCOS.contacto.novo() }]],
  ficha: ["Dashboard de uma ficha (automático)", null]
};
function vPaginas(el) {
  const P = S.cfg.paginas;
  el.append(h("p", { class: "suave" }, "A ordem desta lista é a ordem do menu. Páginas escondidas não aparecem no menu, mas continuam acessíveis pelo endereço."));
  P.forEach((p, i) => {
    const mover = d => { const j = i + d; if (j < 0 || j >= P.length) return; [P[i], P[j]] = [P[j], P[i]]; alterou({ estrutura: true }); refazer(); };
    el.append(h("div", { class: "g-linha-item" + (p.oculta ? " oculto" : "") },
      h("button", { class: "g-linha-tit", onclick: () => ir(tr(p.titulo), vPagina, p) }, p.icone ? icone(p.icone, 18) : null, h("span", {}, tr(p.titulo)), h("small", {}, `${(p.abas || []).length} separador(es)`)),
      h("button", { class: "btn-icone mini", title: "Subir", onclick: () => mover(-1) }, icone("sobe", 14)),
      h("button", { class: "btn-icone mini", title: "Descer", onclick: () => mover(1) }, icone("desce", 14)),
      h("button", { class: "btn-icone mini", title: p.oculta ? "Mostrar no menu" : "Esconder do menu", onclick: () => { p.oculta = !p.oculta; alterou({ estrutura: true }); refazer(); } }, icone(p.oculta ? "olho" : "x", 14)),
      h("button", { class: "btn-icone mini perigo", title: "Apagar", onclick: async () => { if (await confirmar(`Apagar a página «${tr(p.titulo)}» e todo o seu conteúdo?`, "Apagar")) { P.splice(i, 1); alterou({ estrutura: true }); refazer(); } } }, icone("lixo", 14))));
  });
  el.append(h("button", { class: "btn primario pequeno g-add", onclick: () => novaPagina() }, icone("mais", 14), " Nova página"));
}
function novaPagina() {
  let modelo = "vazia", titulo = "Nova página", ds = "restauracao";
  const corpoM = h("div", {},
    grupo("Nome da página", h("input", { value: titulo, oninput: e => titulo = e.target.value })),
    grupo("Começar com", sel(Object.entries(MODELOS).map(([k, [r]]) => [k, r]), modelo, x => { modelo = x; dsBox.hidden = x !== "ficha"; })),
    h("div", { class: "dsbox", hidden: true }, grupo("Ficha", sel(DATASETS.map(d => [d, nomeDs(d)]), ds, x => ds = x))));
  const dsBox = corpoM.querySelector(".dsbox");
  modal("Nova página", corpoM, { botoes: [{ texto: "Cancelar" }, { texto: "Criar", classe: "primario", acao: () => {
    let id = slug(titulo); while (S.cfg.paginas.some(p => p.id === id)) id += "-2";
    const blocos = modelo === "ficha" ? blocosFicha(S.schema, ds, S.cfg.dados.fontes[ds].nome) : MODELOS[modelo][1]();
    const p = { id, titulo, icone: modelo === "ficha" ? "grafico" : "doc", abas: [{ id: "principal", titulo, blocos }] };
    S.cfg.paginas.push(p); alterou({ estrutura: true }); location.hash = `#/${id}`; ir(tr(p.titulo), vPagina, p);
  } }] });
}
function vPagina(el, p) {
  const E = sp => { const x = editor(sp, p, {}); x?.addEventListener("input", () => alterou({ estrutura: true })); return x; };
  el.append(h("div", { class: "g-linha" }, h("a", { class: "btn claro pequeno", href: `#/${p.id}` }, icone("olho", 14), " Ver a página")),
    E({ k: "titulo", rotulo: "Nome no menu e título", tipo: "texto" }),
    grupo("Endereço (#/…)", h("input", { value: p.id, onchange: e => { const n = slug(e.target.value); if (S.cfg.paginas.some(x => x !== p && x.id === n)) return toast("Já existe uma página com esse endereço.", "erro"); p.id = n; alterou({ estrutura: true }); location.hash = `#/${n}`; refazer(); } }), "Só letras, números e hífens"),
    E({ k: "icone", rotulo: "Ícone no menu", tipo: "icone" }), E({ k: "eyebrow", rotulo: "Etiqueta acima do título", tipo: "texto" }),
    E({ k: "descricao", rotulo: "Descrição no topo", tipo: "md" }), E({ k: "imagem", rotulo: "Imagem de fundo do cabeçalho (opcional)", tipo: "imagem" }),
    editor({ k: "oculta", rotulo: "Esconder do menu", tipo: "bool" }, p, {}),
    editor({ k: "semCabecalho", rotulo: "Sem cabeçalho (o primeiro bloco começa no topo)", tipo: "bool" }, p, {}),
    h("h3", { class: "g-sec" }, "Separadores"), h("p", { class: "suave" }, "Com mais de um separador, aparece uma barra de separadores no topo da página."));
  const A = p.abas = p.abas || [];
  A.forEach((a, i) => {
    const mover = d => { const j = i + d; if (j < 0 || j >= A.length) return; [A[i], A[j]] = [A[j], A[i]]; alterou(); refazer(); };
    el.append(h("div", { class: "g-linha-item" },
      h("button", { class: "g-linha-tit", onclick: () => { location.hash = `#/${p.id}/${a.id}`; ir(tr(a.titulo), vAba, p, a); } }, a.icone ? icone(a.icone, 16) : null, h("span", {}, tr(a.titulo)), h("small", {}, `${(a.blocos || []).length} blocos`)),
      h("button", { class: "btn-icone mini", title: "Subir", onclick: () => mover(-1) }, icone("sobe", 14)),
      h("button", { class: "btn-icone mini", title: "Descer", onclick: () => mover(1) }, icone("desce", 14)),
      h("button", { class: "btn-icone mini", title: "Duplicar", onclick: () => { const c = clone(a); c.id = a.id + "-copia"; c.titulo = tr(a.titulo) + " (cópia)"; A.splice(i + 1, 0, c); alterou(); refazer(); } }, icone("copiar", 14)),
      h("button", { class: "btn-icone mini perigo", title: "Apagar", onclick: async () => { if (A.length < 2) return toast("A página precisa de pelo menos um separador.", "aviso"); if (await confirmar(`Apagar o separador «${tr(a.titulo)}»?`, "Apagar")) { A.splice(i, 1); alterou(); refazer(); } } }, icone("lixo", 14))));
  });
  el.append(h("div", { class: "g-linha" },
    h("button", { class: "btn claro pequeno", onclick: () => { const t = prompt("Nome do separador:", "Novo separador"); if (!t) return; let id = slug(t); while (A.some(a => a.id === id)) id += "-2"; A.push({ id, titulo: t, blocos: [] }); alterou(); refazer(); } }, icone("mais", 14), " Separador em branco"),
    h("button", { class: "btn claro pequeno", onclick: () => {
      let ds = "restauracao";
      modal("Separador automático de uma ficha", h("div", {}, h("p", {}, "Cria um separador com filtros, indicadores, gráficos das perguntas de escolha, das tabelas relacionadas, mapa e tabela de registos. Depois pode editar tudo."), grupo("Ficha", sel(DATASETS.map(d => [d, nomeDs(d)]), ds, x => ds = x))),
        { botoes: [{ texto: "Cancelar" }, { texto: "Criar", classe: "primario", acao: () => { let id = ds; while (A.some(a => a.id === id)) id += "-2"; A.push({ id, titulo: S.cfg.dados.fontes[ds].nome, blocos: blocosFicha(S.schema, ds, S.cfg.dados.fontes[ds].nome) }); alterou(); location.hash = `#/${p.id}/${id}`; refazer(); } }] });
    } }, icone("grafico", 14), " Separador automático de uma ficha")));
}
function vAba(el, p, a) {
  const E = sp => { const x = editor(sp, a, {}); x?.addEventListener("input", () => alterou({ estrutura: true })); return x; };
  el.append(E({ k: "titulo", rotulo: "Nome do separador", tipo: "texto" }), E({ k: "icone", rotulo: "Ícone", tipo: "icone" }), E({ k: "texto", rotulo: "Texto de introdução (opcional)", tipo: "md" }),
    h("h3", { class: "g-sec" }, "Blocos"), h("p", { class: "suave" }, "Os blocos aparecem por esta ordem. Clique num bloco para o editar; as alterações vêem-se logo na página."));
  const B = a.blocos = a.blocos || [];
  B.forEach((b, i) => {
    const def = BLOCOS[b.tipo] || { nome: b.tipo, icone: "info" };
    const mover = d => { const j = i + d; if (j < 0 || j >= B.length) return; [B[i], B[j]] = [B[j], B[i]]; alterou(); refazer(); };
    el.append(h("div", { class: "g-linha-item" + (b.oculto ? " oculto" : "") },
      h("button", { class: "g-linha-tit", onclick: () => { ir(def.nome, vBloco, p, a, b); destacar(b); } }, icone(def.icone, 16), h("span", {}, tr(b.titulo) || def.nome), h("small", {}, def.nome)),
      h("button", { class: "btn-icone mini", title: "Subir", onclick: () => mover(-1) }, icone("sobe", 14)),
      h("button", { class: "btn-icone mini", title: "Descer", onclick: () => mover(1) }, icone("desce", 14)),
      h("button", { class: "btn-icone mini", title: "Duplicar", onclick: () => { const c = clone(b); c.id = uid(); B.splice(i + 1, 0, c); alterou(); refazer(); } }, icone("copiar", 14)),
      h("button", { class: "btn-icone mini", title: b.oculto ? "Mostrar" : "Esconder", onclick: () => { b.oculto = !b.oculto; alterou(); refazer(); } }, icone(b.oculto ? "olho" : "x", 14)),
      h("button", { class: "btn-icone mini perigo", title: "Apagar", onclick: async () => { if (await confirmar(`Apagar o bloco «${tr(b.titulo) || def.nome}»?`, "Apagar")) { B.splice(i, 1); alterou(); refazer(); } } }, icone("lixo", 14))));
  });
  el.append(h("button", { class: "btn primario pequeno g-add", onclick: () => escolherBloco(t => { const n = { id: uid(), tipo: t, ...BLOCOS[t].novo() }; B.push(n); alterou(); ir(BLOCOS[t].nome, vBloco, p, a, n); setTimeout(() => destacar(n), 500); }) }, icone("mais", 14), " Acrescentar bloco"));
}
function escolherBloco(cb) {
  const m = modal("Que bloco quer acrescentar?", h("div", { class: "g-blocos" }, Object.entries(BLOCOS).map(([k, d]) => h("button", { class: "g-bloco-op", onclick: () => { m.fechar(); cb(k); } }, icone(d.icone, 22), h("strong", {}, d.nome), h("small", {}, d.desc)))), { largura: 820 });
}
function destacar(b) {
  const el = document.querySelector(`#conteudo [data-id="${CSS.escape(b.id || "")}"]`);
  if (el) { el.scrollIntoView({ behavior: "smooth", block: "center" }); el.classList.add("g-destaque"); setTimeout(() => el.classList.remove("g-destaque"), 1600); }
}
function vBloco(el, p, a, b) {
  const def = BLOCOS[b.tipo];
  if (!b.id) b.id = uid();
  el.append(h("div", { class: "g-linha" }, h("button", { class: "btn claro pequeno", onclick: () => destacar(b) }, icone("olho", 14), " Mostrar na página"), h("span", { class: "suave" }, def?.desc || "")));
  if (!def) { el.append(h("p", {}, "Tipo de bloco desconhecido.")); return; }
  for (const sp of def.campos) { const x = editor(sp, b, {}); if (x) el.append(x); }
}

/* ---------- fontes de dados ---------- */
function vFontes(el) {
  const F = S.cfg.dados.fontes;
  el.append(h("div", { class: "g-caixa" }, h("p", {}, "Cole o endereço do ", h("strong", {}, "Feature Service"), " de cada ficha (termina em ", h("code", {}, "/FeatureServer"), "). Use a camada original da ficha ou uma vista pública sem dados pessoais, partilhada com «Todos». As repetições da ficha são tabelas do mesmo serviço: o portal encontra-as pelo nome, e aqui pode corrigir a associação ou dar um endereço próprio a cada uma.")),
    editor({ k: "demo", rotulo: "Mostrar dados de demonstração nas fichas ainda sem endereço", tipo: "bool" }, S.cfg.dados, {}),
    h("div", { class: "g-linha" }, h("button", { class: "btn primario pequeno", onclick: async () => { toast("A recarregar os dados…"); await recarregarDados(); toast("Dados recarregados.", "ok"); refazer(); } }, icone("nuvem", 14), " Recarregar os dados agora")));
  for (const ds of DATASETS) {
    const f = F[ds];
    const D = S.dados[ds] || {};
    const resultado = h("div", { class: "g-teste" });
    const estado = { demo: ["demonstração", "aviso"], arcgis: ["ligado", "ok"], erro: ["erro", "erro"], vazio: ["sem dados", "neutro"] }[D.estado] || ["—", "neutro"];
    const reps = tabelasDe(ds).filter(t => t !== "main");
    const cartao = h("details", { class: "g-fonte", open: abertos.has(f) ? true : null, ontoggle: e => e.target.open ? abertos.add(f) : abertos.delete(f) },
      h("summary", {}, h("strong", {}, nomeDs(ds)), h("span", { class: "pilula " + estado[1] }, estado[0]), h("small", {}, `${(D.tabelas?.main || []).length} registos`)),
      editor({ k: "nome", rotulo: "Nome no portal", tipo: "texto" }, f, {}),
      editor({ k: "url", rotulo: "Endereço do Feature Service", tipo: "url", ajuda: "Ex.: https://services.arcgis.com/…/arcgis/rest/services/survey123_…/FeatureServer" }, f, {}),
      editor({ k: "cor", rotulo: "Cor nos gráficos e mapas", tipo: "cor" }, f, {}),
      reps.length ? h("div", { class: "g-reps" }, h("h4", {}, `Tabelas relacionadas desta ficha (${reps.length})`),
        h("table", { class: "g-tab" }, h("thead", {}, h("tr", {}, h("th", {}, "Repetição na ficha"), h("th", {}, "Nome da tabela no serviço"), h("th", {}, "Ou endereço próprio"))),
          h("tbody", {}, reps.map(r => { const conf = f.tabelas[r] = f.tabelas[r] || {}; return h("tr", {}, h("td", {}, h("strong", {}, r), h("br"), h("small", {}, rotuloTabela(ds, r))),
            h("td", {}, h("input", { value: conf.nome || "", placeholder: "automático", list: `l-${ds}`, oninput: e => { conf.nome = e.target.value; alterou(); } })),
            h("td", {}, h("input", { value: conf.url || "", placeholder: "…/FeatureServer/2", oninput: e => { conf.url = e.target.value; alterou(); } }))); })))) : h("p", { class: "suave" }, "Esta ficha não tem repetições."),
      h("datalist", { id: `l-${ds}` }),
      h("div", { class: "g-linha" }, h("button", { class: "btn claro pequeno", disabled: !f.url, onclick: async () => {
        resultado.innerHTML = "A testar…";
        try {
          const r = await inspeccionar(ds, f);
          cartao.querySelector("datalist").replaceChildren(...r.todas.map(x => h("option", { value: x.name })));
          resultado.innerHTML = "";
          resultado.append(h("p", { class: "ok" }, icone("check", 14), ` Serviço encontrado: ${r.todas.length} camada(s)/tabela(s).`),
            h("table", { class: "g-tab" }, h("tbody", {}, [["main", r.mapa.main], ...reps.map(x => [x, r.mapa[x]])].map(([t, m]) => h("tr", {}, h("td", {}, t === "main" ? "Registo principal" : t), h("td", { class: m ? "" : "erro" }, m ? `${m.nome}  →  ${m.url.split("/").slice(-1)[0]}` : "não encontrada"))))),
            r.faltam.length ? h("p", { class: "erro" }, `Faltam ${r.faltam.length} tabela(s): escreva o nome certo ou o endereço próprio.`) : h("p", { class: "ok" }, "Todas as tabelas foram associadas."));
        } catch (e) { resultado.innerHTML = ""; resultado.append(h("p", { class: "erro" }, "Erro: " + e.message)); }
      } }, icone("procurar", 14), " Testar ligação e ver as tabelas")),
      resultado, D.erro ? h("p", { class: "erro" }, "Último erro: " + D.erro) : null,
      D.validacao && D.validacao.nota ? h("p", { class: "erro" }, "Validação: " + D.validacao.nota + ". Acrescente os campos de validação à ficha (ver Validação dos dados).") : null);
    el.append(cartao);
  }
}

const NOME_NIVEL = { distrital: "Distrital", provincial: "Provincial", nacional: "Nacional (central)" };
function vValidacao(el) {
  const vd = S.cfg.dados.validacao;
  el.append(h("div", { class: "g-caixa" }, h("p", {}, "Cada ficha tem um campo de estado por nível de validação (distrital, provincial e nacional). O portal só mostra um registo se ele estiver ",
    h("strong", {}, "«validado» em todos os níveis escolhidos"), " abaixo. As partes repetidas (quadrículas, espécies, medições…) seguem sempre o seu registo principal.")),
    editor({ k: "activa", rotulo: "Mostrar só registos validados (desligado: o portal mostra todos os registos)", tipo: "bool" }, vd, {}),
    editor({ k: "niveis", rotulo: "Níveis exigidos para um registo ser considerado válido", tipo: "multi", opcoes: NOME_NIVEL }, vd, {}),
    h("p", { class: "suave" }, "Por agora basta o nível nacional. Quando os distritos e as províncias começarem a validar, marque também esses níveis: o portal passa a exigir a aprovação em todos."),
    editor({ k: "semCampos", rotulo: "Fichas que ainda não têm os campos dos níveis escolhidos", tipo: "select",
      opcoes: [["todos", "Mostrar todos os registos e assinalar em Fontes de dados"], ["nenhum", "Não mostrar nenhum registo"]] }, vd, {}),
    h("details", { class: "g-fonte" }, h("summary", {}, h("strong", {}, "Nomes dos campos de validação"), h("small", {}, "avançado")),
      h("p", { class: "suave" }, "Nomes dos campos nas camadas. Mude só se as fichas usarem outros nomes. A ficha de Entidades e Técnicos usa estado_entidade como nível nacional."),
      ...NIVEIS.map(n => editor({ k: n, rotulo: NOME_NIVEL[n], tipo: "texto", mono: true }, vd.campos, {})),
      editor({ k: "valor", rotulo: "Valor que significa aprovado", tipo: "texto", mono: true }, vd, {})),
    h("div", { class: "g-linha" }, h("button", { class: "btn primario pequeno", onclick: async () => { toast("A aplicar e a recarregar os dados…"); await recarregarDados(); toast("Dados recarregados com a nova regra.", "ok"); refazer(); } }, icone("check", 14), " Aplicar e recarregar os dados")),
    h("h3", { class: "g-sec" }, "Situação de cada ficha"),
    h("table", { class: "g-tab" }, h("thead", {}, h("tr", {}, h("th", {}, "Ficha"), h("th", {}, "Níveis aplicados"), h("th", {}, "Campos em falta"), h("th", {}, "Registos"))),
      h("tbody", {}, DATASETS.map(ds => { const D = S.dados[ds] || {}, V = D.validacao;
        const aplic = V ? (V.aplicados.length ? V.aplicados.map(n => NOME_NIVEL[n]).join(", ") : "—") : (D.estado === "demo" ? "demonstração" : "—");
        const falta = V && V.emFalta.length ? V.emFalta.map(n => campoNivel(ds, n)).join(", ") : "—";
        return h("tr", {}, h("td", {}, nomeDs(ds)), h("td", {}, aplic), h("td", { class: V && V.emFalta.length ? "erro" : "" }, falta, V && V.nota ? h("br") : null, V && V.nota ? h("small", {}, V.nota) : null), h("td", {}, String((D.tabelas?.main || []).length))); }))));
}

function vSenha(el) {
  const s1 = h("input", { type: "password", autocomplete: "new-password" }), s2 = h("input", { type: "password", autocomplete: "new-password" });
  const tem = temSenha();
  el.append(h("div", { class: "g-caixa" }, h("p", {}, "A senha é pedida a quem carregar no botão da Gestão. Fica guardada na configuração só de forma cifrada (PBKDF2), nunca a própria senha. ",
      h("strong", {}, "Só passa a valer para todos depois de publicar."), " Quem já tiver entrado continua com o painel aberto até fechar o separador do navegador."),
      h("p", { class: "suave" }, "A senha protege o painel. A publicação continua a exigir o token do GitHub, que é a protecção principal: sem ele nada muda no site.")),
    tem ? h("p", {}, icone("check", 15), ` Há uma senha definida${S.cfg.acesso.alterada ? " desde " + S.cfg.acesso.alterada : ""}.`) : h("p", { class: "erro" }, "Ainda não há senha."),
    grupo(tem ? "Nova senha" : "Senha", s1, "Pelo menos 10 caracteres. Use uma frase fácil de lembrar e difícil de adivinhar."),
    grupo("Repetir a senha", s2),
    h("div", { class: "g-linha" },
      h("button", { class: "btn primario pequeno", onclick: async () => {
        if (!criptoDisponivel()) return toast("Abra o portal pelo endereço https para definir a senha.", "erro");
        if (s1.value.length < 10) return toast("A senha precisa de pelo menos 10 caracteres.", "erro");
        if (s1.value !== s2.value) return toast("As duas senhas não são iguais.", "erro");
        await definirSenha(s1.value); alterou(); toast("Senha definida. Publique para que passe a valer para todos.", "ok", 6000); refazer();
      } }, icone("guardar", 14), tem ? " Mudar a senha" : " Definir a senha"),
      tem ? h("button", { class: "btn claro pequeno", onclick: async () => { if (await confirmar("Retirar a senha? Depois de publicar, qualquer pessoa volta a conseguir abrir o painel de Gestão.", "Retirar")) { retirarSenha(); alterou(); refazer(); } } }, "Retirar a senha") : null,
      tem ? h("button", { class: "btn claro pequeno", onclick: () => { terminarSessao(); fechar(); toast("Saiu da Gestão neste navegador."); } }, "Sair da Gestão") : null));
}

function vPrivacidade(el) {
  const extra = S.cfg.dados.privados;
  el.append(h("p", { class: "suave" }, "Campos marcados nunca aparecem nas tabelas, nos mapas nem nos descarregamentos. Os campos pessoais dos técnicos e os campos internos já estão sempre excluídos (marcados a cinzento)."));
  const fixos = new Set([...privados()].filter(x => !extra.includes(x)));
  for (const ds of DATASETS) {
    const lista = tabelasDe(ds).flatMap(t => camposDe(ds, t).map(c => ({ ...c, t })));
    el.append(h("details", { class: "g-fonte" }, h("summary", {}, h("strong", {}, nomeDs(ds)), h("small", {}, `${lista.length} campos`)),
      h("div", { class: "g-multi coluna" }, lista.map(c => { const k = c.nome.toLowerCase(), fixo = fixos.has(k);
        return h("label", { class: fixo ? "fixo" : "" }, h("input", { type: "checkbox", disabled: fixo, checked: fixo || extra.includes(k), onchange: e => { const s = new Set(S.cfg.dados.privados); e.target.checked ? s.add(k) : s.delete(k); S.cfg.dados.privados = [...s]; alterou(); } }), `${c.rotulo.slice(0, 70)} `, h("code", {}, c.nome), c.t !== "main" ? h("small", {}, ` (${c.t})`) : null); }))));
  }
}

function vFicheiros(el) {
  const pend = Object.entries(S.pendentes);
  el.append(h("div", { class: "g-linha" },
    h("button", { class: "btn primario pequeno", onclick: async () => { const c = await carregarFicheiro("image/*", "assets/uploads"); if (c) refazer(); } }, icone("imagem", 14), " Carregar imagem"),
    h("button", { class: "btn primario pequeno", onclick: async () => { const c = await carregarFicheiro("*/*", "docs/uploads"); if (c) refazer(); } }, icone("doc", 14), " Carregar documento")),
    h("p", { class: "suave" }, "Ficheiros carregados ficam por publicar até carregar em Publicar. Copie o endereço para o usar num bloco."),
    h("h3", { class: "g-sec" }, `Por publicar (${pend.length})`),
    pend.length ? h("div", {}, pend.map(([k, f]) => h("div", { class: "g-linha-item" }, /\.(jpe?g|png|webp|gif|svg)$/i.test(k) ? h("img", { class: "g-mini", src: f.url, alt: "" }) : icone("doc", 18),
      h("span", { class: "g-linha-tit" }, h("span", {}, f.nome), h("small", {}, `${k} · ${(f.bytes / 1024).toFixed(0)} KB`)),
      h("button", { class: "btn-icone mini", title: "Copiar endereço", onclick: () => { navigator.clipboard?.writeText(k); toast("Endereço copiado: " + k); } }, icone("copiar", 14)),
      h("button", { class: "btn-icone mini perigo", title: "Retirar", onclick: () => { delete S.pendentes[k]; actualizarEstado(); refazer(); } }, icone("lixo", 14))))) : h("p", { class: "suave" }, "Nenhum."));
  const pub = h("div", {}, GH.ligado() ? "A ler o repositório…" : "Ligue o GitHub para ver os ficheiros já publicados.");
  el.append(h("h3", { class: "g-sec" }, "Já publicados"), pub);
  if (GH.ligado()) GH.arvore().then(t => {
    const fs = t.ficheiros.filter(f => /^(assets\/(uploads|img)|docs)\//.test(f.path));
    pub.innerHTML = ""; if (!fs.length) pub.append(h("p", { class: "suave" }, "Nenhum."));
    fs.forEach(f => pub.append(h("div", { class: "g-linha-item" }, /\.(jpe?g|png|webp|gif|svg)$/i.test(f.path) ? h("img", { class: "g-mini", src: f.path, alt: "" }) : icone("doc", 18),
      h("span", { class: "g-linha-tit" }, h("span", {}, f.path.split("/").pop()), h("small", {}, `${f.path} · ${((f.size || 0) / 1024).toFixed(0)} KB`)),
      h("button", { class: "btn-icone mini", title: "Copiar endereço", onclick: () => { navigator.clipboard?.writeText(f.path); toast("Endereço copiado: " + f.path); } }, icone("copiar", 14)))));
  }).catch(e => { pub.textContent = "Erro: " + e.message; });
}

/* ---------- GitHub e publicação ---------- */
function vGitHub(el) {
  const g = S.cfg.github, r = GH.repo();
  const res = h("div", { class: "g-teste" });
  const tok = h("input", { type: "password", value: GH.token(), placeholder: "github_pat_…", autocomplete: "off" });
  el.append(h("div", { class: "g-caixa" }, h("p", {}, "Para publicar, a Gestão grava os ficheiros no repositório do site no GitHub. Precisa de um ", h("strong", {}, "token de acesso"), " (fine-grained) só para este repositório, com permissão ", h("strong", {}, "Contents: Read and write"), "."),
    h("p", {}, "O token fica só nesta janela do navegador: não é gravado no site nem no rascunho, e desaparece ao fechar o separador."),
    h("a", { href: "https://github.com/settings/personal-access-tokens/new", target: "_blank", rel: "noopener" }, "Criar um token no GitHub ", icone("externo", 12))),
    grupo("Dono do repositório (utilizador ou organização)", h("input", { value: g.owner || "", placeholder: r.owner || "", oninput: e => { g.owner = e.target.value.trim(); alterou(); } })),
    grupo("Nome do repositório", h("input", { value: g.repo || "", placeholder: r.repo || "", oninput: e => { g.repo = e.target.value.trim(); alterou(); } })),
    grupo("Ramo", h("input", { value: g.branch || "main", oninput: e => { g.branch = e.target.value.trim() || "main"; alterou(); } })),
    grupo("Token (só nesta sessão)", tok),
    h("div", { class: "g-linha" },
      h("button", { class: "btn primario pequeno", onclick: async () => { GH.definirToken(tok.value); res.textContent = "A testar…"; try { const t = await GH.testar(); res.innerHTML = ""; res.append(h("p", { class: t.escrita ? "ok" : "erro" }, t.escrita ? `Ligado a ${t.nome}, com permissão de escrita.` : `Ligado a ${t.nome}, mas sem permissão de escrita.`)); } catch (e) { res.innerHTML = ""; res.append(h("p", { class: "erro" }, e.message)); } } }, icone("ligacao", 14), " Guardar e testar"),
      h("button", { class: "btn claro pequeno", onclick: () => { GH.definirToken(""); tok.value = ""; res.textContent = "Token removido desta sessão."; } }, "Esquecer o token")),
    res);
}
function vPublicar(el) {
  const pend = Object.entries(S.pendentes);
  const msg = h("input", { value: `Actualização do portal (${new Date().toLocaleString("pt-PT")})` });
  const res = h("div", { class: "g-teste" });
  el.append(h("p", {}, S.rascunho ? "Vai gravar no GitHub a configuração actual (textos, páginas, gráficos, ligações) e os ficheiros carregados." : "Não há alterações por publicar."),
    h("ul", { class: "g-lista-simples" }, h("li", {}, h("code", {}, "config/portal.json")), h("li", {}, h("code", {}, "config/portal.js")), pend.map(([k]) => h("li", {}, h("code", {}, k)))),
    grupo("Descrição da alteração", msg),
    GH.ligado() ? null : h("div", { class: "g-caixa aviso" }, h("p", {}, "Ainda não há ligação ao GitHub. "), h("button", { class: "btn claro pequeno", onclick: () => ir("Ligação ao GitHub", vGitHub) }, "Ligar ao GitHub")),
    h("div", { class: "g-linha" },
      h("button", { class: "btn primario", disabled: !GH.ligado(), onclick: async e => {
        e.target.disabled = true; res.textContent = "A publicar…";
        try {
          const cfg = clone(S.cfg);
          const files = [{ caminho: "config/portal.json", base64: GH.b64DeTexto(JSON.stringify(cfg, null, 1)) },
            { caminho: "config/portal.js", base64: GH.b64DeTexto(`window.PORTAL_CONFIG=${JSON.stringify(cfg)};\n`) },
            ...pend.map(([k, f]) => ({ caminho: k, base64: f.base64 }))];
          const sha = await GH.commit(files, msg.value || "Actualização do portal");
          S.pendentes = {}; marcarPublicado(); actualizarEstado(); desenharMoldura();
          res.innerHTML = ""; res.append(h("p", { class: "ok" }, `Publicado (${sha.slice(0, 7)}). O GitHub Pages actualiza o site em 1 a 2 minutos.`));
        } catch (err) { res.innerHTML = ""; res.append(h("p", { class: "erro" }, err.message)); e.target.disabled = false; }
      } }, icone("nuvem", 16), " Publicar"),
      h("button", { class: "btn claro", onclick: () => download(`portal_${hoje()}.json`, JSON.stringify(S.cfg, null, 1), "application/json") }, icone("baixar", 16), " Descarregar a configuração")),
    res);
}

/* ---------- cópia de segurança ---------- */
const NUCLEO = ["index.html", "README.md", "404.html", ".nojekyll", "assets/css/app.css", "assets/js/portal.js", "assets/vendor/jszip.min.js", "assets/vendor/marked.min.js", "assets/vendor/purify.min.js", "config/portal.js", "data/schema.js", "tools/construir.mjs", "assets/js/app.js", "assets/js/estado.js", "assets/js/dados.js", "assets/js/demo.js", "assets/js/graficos.js", "assets/js/blocos.js", "assets/js/relatorios.js", "assets/js/gestao.js", "assets/js/github.js", "assets/js/util.js", "assets/js/auto.js", "assets/img/logo.svg", "assets/img/inom.png", "assets/img/likhulu.png", "assets/js/i18n.js", "assets/js/logo_inom.js", "tools/traducoes_en.py", "tools/rotulos_en.json", "data/schema.json", "tools/extrair_esquema.py", "tools/gerar_config.mjs"];
function referenciados(cfg) {
  const s = new Set(); const v = x => { if (typeof x === "string" && /^(assets|docs)\/[^\s"']+\.[a-z0-9]{2,5}$/i.test(x)) s.add(x); else if (x && typeof x === "object") Object.values(x).forEach(v); };
  v(cfg); JSON.stringify(cfg).replace(/\]\(((?:assets|docs)\/[^)\s]+)\)/g, (m, p) => s.add(p)); return [...s];
}
function vBackup(el) {
  const res = h("div", { class: "g-teste" });
  const incDados = h("input", { type: "checkbox", checked: true });
  el.append(
    h("div", { class: "g-caixa" }, h("strong", {}, "Backup completo"), h("p", {}, "Um ficheiro ZIP com tudo o que o portal tem: o código, a configuração (incluindo o rascunho actual), as imagens, os documentos e as fichas. Com a ligação ao GitHub, inclui todos os ficheiros do repositório."),
      h("label", { class: "g-bool" }, incDados, h("span", {}, "Incluir também os dados actuais das fichas (JSON)")),
      h("button", { class: "btn primario", onclick: () => backup(res, incDados.checked) }, icone("baixar", 16), " Descarregar o backup completo")),
    h("div", { class: "g-caixa" }, h("strong", {}, "Restaurar"), h("p", {}, "Escolha um backup (.zip) ou uma configuração (.json). A configuração passa a rascunho e os ficheiros ficam por publicar: reveja e carregue em Publicar."),
      h("button", { class: "btn contorno", onclick: () => restaurar(res) }, icone("nuvem", 16), " Restaurar a partir de um ficheiro")),
    h("div", { class: "g-caixa" }, h("strong", {}, "Só a configuração"), h("p", {}, "Textos, páginas, gráficos, ligações e cores num único ficheiro JSON."),
      h("button", { class: "btn claro", onclick: () => download(`portal_config_${hoje()}.json`, JSON.stringify(S.cfg, null, 1), "application/json") }, icone("baixar", 16), " Descarregar a configuração")),
    res);
}
async function backup(res, incDados) {
  if (!(await precisa("JSZip"))) return toast("A biblioteca ZIP não carregou.", "erro");
  const zip = new window.JSZip(); const log = [];
  res.textContent = "A juntar os ficheiros…";
  try {
    if (GH.ligado()) {
      const t = await GH.arvore();
      let i = 0;
      for (const f of t.ficheiros) { res.textContent = `A copiar do GitHub ${++i}/${t.ficheiros.length}: ${f.path}`; zip.file(f.path, await GH.blob(f.sha), { base64: true }); }
      log.push(`Origem: GitHub ${GH.repo().owner}/${GH.repo().repo} (${GH.repo().branch}), commit ${t.commit.slice(0, 7)}, ${t.ficheiros.length} ficheiros.`);
    } else {
      const lista = [...new Set([...NUCLEO, "config/portal.json", ...referenciados(S.publicado), ...referenciados(S.cfg)])].filter(p => !S.pendentes[p]);
      let i = 0, falhas = [];
      for (const p of lista) {
        res.textContent = `A copiar do site ${++i}/${lista.length}: ${p}`;
        try { const r = await fetch(p, { cache: "no-store" }); if (!r.ok) throw 0; zip.file(p, await r.arrayBuffer()); } catch { falhas.push(p); }
      }
      log.push(`Origem: site publicado (${location.origin}${location.pathname}). ${lista.length - falhas.length} ficheiros.` + (falhas.length ? ` Não encontrados: ${falhas.join(", ")}` : ""));
    }
    for (const [k, f] of Object.entries(S.pendentes)) zip.file(k, f.base64, { base64: true });
    if (S.rascunho) { zip.file("config/portal.json", JSON.stringify(S.cfg, null, 1)); log.push("config/portal.json = rascunho actual (não publicado)."); }
    if (incDados) {
      const d = {}; for (const ds of DATASETS) { const D = S.dados[ds]; if (!D) continue; d[ds] = { estado: D.estado, tabelas: Object.fromEntries(Object.entries(D.tabelas).map(([t, rs]) => [t, rs.map(r => ({ atributos: r.a, geometria: r.g || null }))])) }; }
      zip.file("backup_dados/dados_fichas.json", JSON.stringify(d)); log.push("backup_dados/dados_fichas.json: dados das fichas no momento do backup" + (Object.values(S.dados).some(x => x.estado === "demo") ? " (contém dados de demonstração)." : "."));
    }
    zip.file("BACKUP_LEIA-ME.txt", `Backup do portal «${tr(S.cfg.site.nome)}»\nCriado em ${new Date().toLocaleString("pt-PT")}\n\n${log.join("\n")}\n\nPara restaurar: Gestão › Cópia de segurança › Restaurar, ou copie estes ficheiros para o repositório do site.\n`);
    res.textContent = "A comprimir…";
    download(`backup_portal_${hoje()}.zip`, await zip.generateAsync({ type: "blob", compression: "DEFLATE" }));
    res.innerHTML = ""; res.append(h("p", { class: "ok" }, "Backup descarregado. " + log[0]));
  } catch (e) { res.innerHTML = ""; res.append(h("p", { class: "erro" }, "Erro no backup: " + e.message)); }
}
function restaurar(res) {
  const inp = h("input", { type: "file", accept: ".zip,.json", style: { display: "none" }, onchange: async () => {
    const f = inp.files[0]; inp.remove(); if (!f) return;
    try {
      if (/\.json$/i.test(f.name)) {
        const cfg = JSON.parse(await lerFicheiro(f, "texto"));
        if (!cfg.paginas || !cfg.site) throw new Error("este JSON não é uma configuração do portal");
        S.cfg = completar(cfg); alterou({ estrutura: true }); res.innerHTML = ""; res.append(h("p", { class: "ok" }, "Configuração restaurada como rascunho. Reveja e publique."));
        return;
      }
      if (!(await precisa("JSZip"))) throw new Error("a biblioteca ZIP não carregou");
      const zip = await window.JSZip.loadAsync(await lerFicheiro(f, "buffer"));
      const cfgF = zip.file("config/portal.json"); if (!cfgF) throw new Error("o ZIP não tem config/portal.json");
      S.cfg = completar(JSON.parse(await cfgF.async("string")));
      let n = 0;
      const outros = Object.values(zip.files).filter(z => !z.dir && /^(assets\/(uploads|img)|docs)\//.test(z.name));
      for (const z of outros) { const b64 = await z.async("base64"); const blob = await z.async("blob"); S.pendentes[z.name] = { base64: b64, url: URL.createObjectURL(blob), nome: z.name.split("/").pop(), bytes: blob.size }; n++; }
      alterou({ estrutura: true });
      res.innerHTML = ""; res.append(h("p", { class: "ok" }, `Restaurado: configuração (como rascunho) e ${n} imagem(ns)/documento(s) por publicar. Os ficheiros de código não são alterados pela Gestão: para os repor, copie-os do ZIP para o repositório.`));
    } catch (e) { res.innerHTML = ""; res.append(h("p", { class: "erro" }, "Não foi possível restaurar: " + e.message)); }
  } });
  document.body.append(inp); inp.click();
}

function vAjuda(el) {
  el.append(h("div", { class: "md g-ajuda-txt", html: `
<p><strong>Tudo o que muda aqui aparece logo na página</strong>, só neste navegador (rascunho). Quando estiver satisfeito, carregue em <strong>Publicar</strong> para gravar no GitHub; o site actualiza para todos em 1 a 2 minutos.</p>
<p><strong>Páginas e conteúdo:</strong> cada página tem separadores e cada separador tem blocos (texto, imagens, cartões, indicadores, gráficos, mapas, tabelas, documentos, formulários, páginas incorporadas, contacto…). Pode acrescentar, mover, duplicar, esconder e apagar qualquer bloco.</p>
<p><strong>Gráficos:</strong> escolha a ficha, a tabela (registo principal ou repetição), o campo das categorias e o cálculo. Os campos «automáticos» (ano, província, entidade, ficha) funcionam em todas as fichas.</p>
<p><strong>Fontes de dados:</strong> cole o link do Feature Service de cada ficha. O portal deixa de usar os dados de demonstração dessa ficha e passa a ler os dados reais. Use «Testar ligação» para ver se encontrou todas as tabelas.</p>
<p><strong>Backup:</strong> descarregue um backup completo antes de mudanças grandes. Para voltar atrás, use Restaurar.</p>
<p><strong>Atalho:</strong> pode abrir a Gestão a qualquer momento no botão discreto do canto inferior direito.</p>` }));
}
