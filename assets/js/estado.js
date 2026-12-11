// Estado global, configuração publicada e rascunho da Gestão
import { clone } from "./util.js";
import { tr } from "./i18n.js";

export const DATASETS = ["entidades", "viveiros", "degradadas", "restauracao", "monitoria", "levantamento", "ervas"];
export const NOMES_CURTOS = {
  entidades: "Entidades", viveiros: "Viveiros", degradadas: "Áreas degradadas", restauracao: "Restauração",
  monitoria: "Monitoria", levantamento: "Levantamento ecológico", ervas: "Ervas marinhas"
};
const CHAVE_RASCUNHO = "portal_rascunho_v1";

export const S = {
  cfg: null,          // configuração em uso (rascunho ou publicada)
  publicado: null,    // configuração publicada (config/portal.json)
  schema: null,       // data/schema.json
  dados: {},          // dados por ficha
  filtros: { provincia: [], ano: [], entidade: [], distrito: [] },
  cruz: [],           // filtros criados ao clicar num gráfico {ds, campo, valor, rotulo, origem}
  rascunho: false,
  pendentes: {},      // ficheiros carregados na Gestão e ainda não publicados {caminho: {base64, url}}
  pronto: null        // promessa dos dados
};

export async function carregarConfig() {
  let cfg, schema;
  if (location.protocol === "file:" && window.PORTAL_CONFIG && window.PORTAL_SCHEMA) {
    // aberto como ficheiro local (duplo clique): o navegador não deixa ler os .json, usam-se as cópias .js
    cfg = window.PORTAL_CONFIG; schema = window.PORTAL_SCHEMA; S.local = true;
  } else {
    [cfg, schema] = await Promise.all([
      fetch("config/portal.json?v=" + Date.now()).then(r => { if (!r.ok) throw new Error("config/portal.json: HTTP " + r.status); return r.json(); }),
      fetch("data/schema.json").then(r => { if (!r.ok) throw new Error("data/schema.json: HTTP " + r.status); return r.json(); })
    ]);
  }
  S.publicado = completar(cfg);
  S.schema = schema;
  let rasc = null;
  try { rasc = JSON.parse(localStorage.getItem(CHAVE_RASCUNHO) || "null"); } catch { /* */ }
  if (rasc && rasc.cfg) { S.cfg = completar(rasc.cfg); S.rascunho = true; }
  else S.cfg = clone(S.publicado);
}

export function guardarRascunho() {
  try { localStorage.setItem(CHAVE_RASCUNHO, JSON.stringify({ cfg: S.cfg, em: new Date().toISOString() })); S.rascunho = true; }
  catch (e) { console.warn("rascunho não guardado", e); }
}
export function descartarRascunho() {
  localStorage.removeItem(CHAVE_RASCUNHO);
  S.cfg = clone(S.publicado); S.rascunho = false; S.pendentes = {};
}
export function marcarPublicado() {
  S.publicado = clone(S.cfg); localStorage.removeItem(CHAVE_RASCUNHO); S.rascunho = false;
}

// Garante que todas as chaves existem (configurações antigas ou restauradas de backup)
export function completar(cfg) {
  cfg = cfg || {};
  cfg.versao = cfg.versao || 1;
  cfg.site = Object.assign({ nome: "Portal de Monitoria", subtitulo: "", logo: "", favicon: "", fonteTitulos: "Fraunces", fonteTexto: "Inter",
    cores: {}, rodape: "", redes: [], aviso: "", idiomaPadrao: "pt", bilingue: true, logoRelatorio: "assets/img/inom.png",
    apoiosTitulo: { pt: "Desenvolvido com apoio de", en: "Developed with support from" }, apoios: [] }, cfg.site || {});
  cfg.site.cores = Object.assign({ primaria: "#0F4C3A", secundaria: "#1F6F8B", destaque: "#E07A3F", fundo: "#F7F5EF", texto: "#1B2A26" }, cfg.site.cores);
  cfg.paginas = cfg.paginas || [];
  cfg.dados = cfg.dados || {};
  cfg.dados.fontes = cfg.dados.fontes || {};
  for (const ds of DATASETS) {
    const f = cfg.dados.fontes[ds] = Object.assign({ nome: NOMES_CURTOS[ds], url: "", tabelas: {}, cor: "" }, cfg.dados.fontes[ds] || {});
    f.tabelas = f.tabelas || {};
  }
  cfg.dados.demo = cfg.dados.demo !== false;
  cfg.dados.privados = cfg.dados.privados || [];
  // validação em níveis: o portal só mostra registos aprovados nos níveis escolhidos
  const vd = cfg.dados.validacao = Object.assign({ activa: false, niveis: ["nacional"], semCampos: "todos", valor: "validado" }, cfg.dados.validacao || {});
  vd.campos = Object.assign({ distrital: "estado_distrital", provincial: "estado_provincial", nacional: "estado_nacional" }, vd.campos || {});
  vd.porFicha = Object.assign({ entidades: { nacional: "estado_entidade" } }, vd.porFicha || {});
  cfg.github = Object.assign({ owner: "", repo: "", branch: "main" }, cfg.github || {});
  return cfg;
}

export const NOMES_EN = { entidades: "Organisations", viveiros: "Nurseries", degradadas: "Degraded areas", restauracao: "Restoration", monitoria: "Monitoring", levantamento: "Ecological survey", ervas: "Seagrass" };
export const nomeDs = ds => tr((S.cfg.dados.fontes[ds] && S.cfg.dados.fontes[ds].nome) || { pt: NOMES_CURTOS[ds], en: NOMES_EN[ds] }) || ds;
export const corDs = ds => (S.cfg.dados.fontes[ds] && S.cfg.dados.fontes[ds].cor) || (S.schema.datasets[ds] || {}).cor || "#1F6F8B";
