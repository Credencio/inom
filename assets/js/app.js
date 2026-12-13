// Arranque, navegação flutuante, páginas e separadores
import { S, carregarConfig, descartarRascunho } from "./estado.js";
import { h, icone, md, revelar, toast, esc } from "./util.js";
import { carregarDados, linhaLegivel } from "./dados.js";
import { guardarRascunho } from "./estado.js";
import { renderBloco, imgURL } from "./blocos.js";
import { limparGraficos } from "./graficos.js";
import { t, tr, loc, getLang, setLang, iniciarLang } from "./i18n.js";

const DADOS = new Set(["grafico", "numeros", "mapa", "tabela", "filtros", "estado_dados", "relatorios"]);
let dadosProntos = false;

export function aplicarTema() {
  const c = S.cfg.site.cores, r = document.documentElement.style;
  r.setProperty("--primaria", c.primaria); r.setProperty("--secundaria", c.secundaria); r.setProperty("--destaque", c.destaque);
  r.setProperty("--fundo", c.fundo); r.setProperty("--texto", c.texto);
  // largura do conteúdo: «ecrã» ocupa toda a largura da janela; «larga» e «normal» ficam centradas
  r.setProperty("--largura", { normal: "1240px", larga: "1600px", ecra: "100%" }[S.cfg.site.largura || "ecra"] || "100%");
  r.setProperty("--f-titulos", `"${S.cfg.site.fonteTitulos}", Georgia, serif`);
  r.setProperty("--f-texto", `"${S.cfg.site.fonteTexto}", Arial, sans-serif`);
  const fams = [...new Set([S.cfg.site.fonteTitulos, S.cfg.site.fonteTexto])].filter(Boolean);
  const href = "https://fonts.googleapis.com/css2?" + fams.map(f => "family=" + f.trim().replace(/ /g, "+") + ":wght@400;500;600;700").join("&") + "&display=swap";
  let link = document.getElementById("fontes"); if (!link) { link = h("link", { id: "fontes", rel: "stylesheet" }); document.head.append(link); }
  if (link.href !== href) link.href = href;
  document.title = tr(S.cfg.site.nome) || "Portal";
  if (S.cfg.site.favicon) { let fi = document.querySelector("link[rel=icon]"); if (fi) fi.href = imgURL(S.cfg.site.favicon); }
}

const paginasVisiveis = () => S.cfg.paginas.filter(p => !p.oculta);
const L = o => loc(o);
/* ---------- filtros no endereço: #/pagina/separador?provincia=sofala&provincia=gaza&ano=2025 ---------- */
const FILTROS_URL = ["provincia", "distrito", "ano", "entidade"];
function partesHash() {
  const x = (location.hash || "").replace(/^#/, ""), i = x.indexOf("?");
  return { rota: i < 0 ? x : x.slice(0, i), q: new URLSearchParams(i < 0 ? "" : x.slice(i + 1)) };
}
export function lerFiltrosEndereco() {
  const { q } = partesHash();
  if (!FILTROS_URL.some(k => q.has(k))) return false;
  for (const k of FILTROS_URL) S.filtros[k] = q.getAll(k).map(s => s.trim()).filter(Boolean);
  return true;
}
export function escreverFiltrosEndereco() {
  const { rota } = partesHash(), q = new URLSearchParams();
  for (const k of FILTROS_URL) for (const v of S.filtros[k] || []) q.append(k, v);
  const qs = q.toString();
  const novo = "#" + (rota || "/") + (qs ? "?" + qs : "");
  if (novo !== (location.hash || "#/") && (qs || location.hash.includes("?"))) history.replaceState(null, "", location.pathname + location.search + novo);
}
function rotaActual() {
  const [, pid, aid] = partesHash().rota.split("/");
  const pag = S.cfg.paginas.find(p => p.id === pid) || paginasVisiveis()[0] || S.cfg.paginas[0];
  const aba = pag && ((pag.abas || []).find(a => a.id === aid) || (pag.abas || [])[0]);
  return { pag, aba };
}

/* ---------- moldura ---------- */
export function desenharMoldura() {
  aplicarTema();
  const app = document.getElementById("app");
  app.innerHTML = "";
  const { pag } = rotaActual();
  const logo = S.cfg.site.logo ? h("img", { src: imgURL(S.cfg.site.logo), alt: "" }) : h("span", { class: "logo-marca" }, icone("folha", 22));
  const site = L(S.cfg.site);
  const nav = h("nav", { class: "nav-links", "aria-label": t("Páginas") }, paginasVisiveis().map(p => h("a", { href: `#/${p.id}`, class: p === pag ? "activo" : "" }, p.icone ? icone(p.icone, 17) : null, h("span", {}, tr(p.titulo)))));
  const idioma = S.cfg.site.bilingue !== false ? h("div", { class: "idioma", role: "group", "aria-label": "Idioma / Language" }, ["pt", "en"].map(l => h("button", { class: l === getLang() ? "activo" : "", "aria-pressed": l === getLang() ? "true" : "false", onclick: () => { if (l !== getLang()) { setLang(l); desenharMoldura(); } } }, l.toUpperCase()))) : null;
  const menuBt = h("button", { class: "btn-icone nav-menu", "aria-label": t("Menu"), "aria-expanded": "false", onclick: () => { const ab = cabec.classList.toggle("aberto"); menuBt.setAttribute("aria-expanded", ab); } }, icone("menu", 22));
  const cabec = h("header", { class: "nav" }, h("a", { class: "marca", href: "#/" }, logo, h("span", { class: "marca-texto" }, h("strong", {}, site.nome || "Portal"), site.subtitulo ? h("small", {}, site.subtitulo) : null)), nav, idioma, menuBt);
  nav.addEventListener("click", () => cabec.classList.remove("aberto"));
  const aviso = S.rascunho ? h("div", { class: "faixa-rascunho" }, icone("editar", 16), h("span", {}, t("Está a ver um rascunho que ainda não foi publicado.")),
    h("button", { class: "btn claro pequeno", onclick: () => import("./gestao.js").then(m => m.abrirGestao("publicar")) }, t("Publicar")),
    h("button", { class: "btn claro pequeno", onclick: () => { if (confirm("Descartar todas as alterações não publicadas?")) { descartarRascunho(); desenharMoldura(); } } }, t("Descartar"))) : null;
  const avisoSite = site.aviso ? h("div", { class: "faixa-aviso", html: md(site.aviso) }) : null;
  const main = h("main", { id: "conteudo", tabindex: "-1" });
  const rod = rodape();
  const topo = h("button", { class: "flutuante topo", "aria-label": t("Voltar ao topo"), title: t("Voltar ao topo"), onclick: () => window.scrollTo({ top: 0, behavior: "smooth" }) }, icone("cima", 20));
  const gest = h("button", { class: "flutuante gestao-bt", "aria-label": t("Gestão do portal"), title: t("Gestão"), onclick: () => import("./gestao.js").then(m => m.abrirGestao()) }, icone("engrenagem", 16));
  app.append(...[h("a", { class: "saltar", href: "#conteudo" }, t("Saltar para o conteúdo")), cabec, aviso, avisoSite, main, rod, topo, gest].filter(Boolean));
  desenharPagina();
}

function rodape() {
  const s = L(S.cfg.site);
  const apoios = (s.apoios || []).filter(a => a.logo || a.nome);
  return h("footer", { class: "rodape" },
    apoios.length ? h("div", { class: "apoios" }, h("small", {}, s.apoiosTitulo || t("Desenvolvido com apoio de")),
      h("div", { class: "apoios-logos" }, apoios.map(a => { const c = a.logo ? h("img", { src: imgURL(a.logo), alt: a.nome || "", title: a.nome || "" }) : h("strong", {}, a.nome);
        return a.link ? h("a", { href: a.link, target: "_blank", rel: "noopener", class: "apoio" }, c) : h("span", { class: "apoio" }, c); }))) : null,
    h("div", { class: "rodape-int" },
    h("div", { class: "rodape-marca" }, h("strong", {}, s.nome), s.subtitulo ? h("p", {}, s.subtitulo) : null, s.rodape ? h("div", { class: "md", html: md(s.rodape) }) : null),
    h("div", { class: "rodape-nav" }, h("small", {}, t("Páginas")), paginasVisiveis().map(p => h("a", { href: `#/${p.id}` }, tr(p.titulo)))),
    (s.redes || []).length ? h("div", { class: "rodape-nav" }, h("small", {}, t("Ligações")), s.redes.map(r => h("a", { href: r.link, target: "_blank", rel: "noopener" }, r.nome))) : null),
    h("div", { class: "rodape-fim" }, `© ${new Date().getFullYear()} ${s.nome}`));
}

/* ---------- página ---------- */
export function desenharPagina({ manterScroll = false } = {}) {
  const main = document.getElementById("conteudo"); if (!main) return;
  const y = window.scrollY;
  limparGraficos();
  const r0 = rotaActual(); const pag = r0.pag && L(r0.pag), aba = r0.aba && L(r0.aba);
  document.querySelectorAll(".nav-links a").forEach(a => a.classList.toggle("activo", a.getAttribute("href") === `#/${pag?.id}`));
  main.innerHTML = "";
  if (!pag) { main.append(h("div", { class: "pagina" }, h("div", { class: "vazio grande" }, h("p", {}, t("Ainda não há páginas. Abra a Gestão para criar a primeira."))))); return; }
  main.className = "pg-" + pag.id;
  const abas = pag.abas || [];
  const blocos = (r0.aba?.blocos || []).filter(b => !b.oculto);   // originais: renderBloco traduz
  const temHero = blocos[0]?.tipo === "hero";
  if (pag.semCabecalho && !temHero) main.classList.add("sem-cab");
  else if (!temHero) main.append(h("div", { class: "pagina-cab" + (pag.imagem ? " com-img" : "") , style: pag.imagem ? { backgroundImage: `linear-gradient(100deg, rgba(8,28,22,.82), rgba(8,28,22,.45)), url("${imgURL(pag.imagem)}")` } : null },
    h("div", { class: "pagina-cab-int" }, pag.eyebrow ? h("p", { class: "eyebrow" }, pag.eyebrow) : null, h("h1", {}, pag.titulo), pag.descricao ? h("div", { class: "md", html: md(pag.descricao) }) : null)));
  else main.append(renderBloco(blocos.shift()));
  if (abas.length > 1) {
    main.append(h("div", { class: "abas-barra" }, h("div", { class: "abas", role: "tablist" }, abas.map(a => h("a", { role: "tab", href: `#/${pag.id}/${a.id}`, class: a.id === aba?.id ? "activo" : "", "aria-selected": a.id === aba?.id ? "true" : "false" }, a.icone ? icone(a.icone, 16) : null, a.titulo)))));
  }
  const grelha = h("div", { class: "grelha" });
  for (const b of blocos) {
    if (DADOS.has(b.tipo) && !dadosProntos) grelha.append(h("section", { class: `bloco larg-${b.largura || (["grafico", "mapa"].includes(b.tipo) ? "metade" : "inteira")} fundo-${b.fundo || "nenhum"}` }, h("div", { class: "esqueleto", style: { height: (b.altura || (b.tipo === "filtros" ? 56 : 220)) + "px" } })));
    else grelha.append(renderBloco(b));
  }
  if (aba?.texto) main.append(h("div", { class: "aba-intro md", html: md(aba.texto) }));
  main.append(grelha);
  revelar(main);
  if (manterScroll) window.scrollTo(0, y);
  main.querySelectorAll(".abas a.activo").forEach(a => a.scrollIntoView?.({ block: "nearest", inline: "center" }));
}

function actualizarDados() { document.querySelectorAll("#conteudo .bloco > *").forEach(el => { if (typeof el._actualizar === "function") el._actualizar(); else el.querySelectorAll("*").forEach(x => typeof x._actualizar === "function" && x._actualizar()); }); }
document.addEventListener("filtros", actualizarDados);

// ECharts e Leaflet carregam em paralelo com os dados; espera-se por eles (ou pelo fim do carregamento da página) antes de desenhar
function graficasProntas() {
  if ((window.echarts && window.L) || document.readyState === "complete") return Promise.resolve();
  return new Promise(ok => {
    const fim = () => { clearInterval(iv); clearTimeout(to); ok(); };
    const iv = setInterval(() => { if (window.echarts && window.L) fim(); }, 50);
    const to = setTimeout(fim, 20000);
    window.addEventListener("load", fim, { once: true });
  });
}
export async function recarregarDados() {
  dadosProntos = false; desenharPagina({ manterScroll: true });
  try { await carregarDados(); } catch (e) { console.error(e); toast(t("Erro ao carregar os dados: ") + e.message, "erro", 8000); }
  await graficasProntas();
  dadosProntos = true; desenharPagina({ manterScroll: true });
}

/* ---------- arranque ---------- */
window.PORTAL = { S, linhaLegivel, guardarRascunho };   // acesso para diagnóstico na consola do navegador
async function iniciar() {
  try { await carregarConfig(); }
  catch (e) { window.__portalArrancou = true; document.getElementById("app").innerHTML = `<div class="erro-arranque"><h1>Não foi possível abrir o portal</h1><p>${esc(e.message)}</p><p>Confirme que existem os ficheiros config/portal.json e data/schema.json.</p></div>`; return; }
  window.__portalArrancou = true;
  iniciarLang(S.cfg.site.idiomaPadrao || "pt");
  lerFiltrosEndereco();   // um link partilhado já traz os filtros
  if (S.cfg.site.bilingue === false) setLang(S.cfg.site.idiomaPadrao || "pt");
  desenharMoldura();
  if (S.local) toast(t("Aberto como ficheiro local: para ver os dados reais e publicar, use o site no GitHub Pages."), "aviso", 7000);
  graficasProntas().then(() => setTimeout(() => { if (!window.echarts || !window.L) toast(t("Sem ligação à internet: os gráficos aparecem como tabelas e os mapas não carregam."), "aviso", 8000); }, 100));
  let ultimo = "";
  window.addEventListener("hashchange", () => {
    const [, pid] = partesHash().rota.split("/");
    const vieram = lerFiltrosEndereco();
    const mudouPagina = pid !== ultimo; ultimo = pid;
    if (document.getElementById(decodeURIComponent(location.hash.slice(1)))) return;
    S.cruz = [];   // os filtros feitos ao clicar num gráfico valem só para a página aberta
    desenharPagina();
    if (vieram) document.dispatchEvent(new CustomEvent("filtros")); else escreverFiltrosEndereco();
    if (mudouPagina) window.scrollTo({ top: 0 });
    else document.querySelector(".abas-barra")?.scrollIntoView({ block: "start", behavior: "smooth" });
  });
  ultimo = partesHash().rota.split("/")[1] || "";
  document.addEventListener("filtros", escreverFiltrosEndereco);
  const rolar = () => {
    document.body.classList.toggle("rolado", window.scrollY > 30);
    document.querySelector(".topo")?.classList.toggle("mostrar", window.scrollY > 500);
  };
  window.addEventListener("scroll", rolar, { passive: true }); rolar();
  S.pronto = recarregarDados();
}
iniciar();
