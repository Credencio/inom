// Dados: leitura dos Feature Services (ArcGIS Online), dados de demonstração, rótulos, filtros e agregação
import { S, DATASETS, nomeDs } from "./estado.js";
import { norm } from "./util.js";
import { t, getLang } from "./i18n.js";
import { gerarDemo } from "./demo.js";

const VAZIO = "__vazio__";
const PRIVADOS_PADRAO = ["codigo_tecnico", "nome_digitalizador", "tec_utilizador", "utilizador_sessao", "tecnico_valido", "utilizador_arcgis",
  "telefone_tecnico", "email_tecnico", "nome_tecnico", "telefone_entidade", "email_entidade", "email", "contacto_entidade_responsavel",
  "responsavel_nome", "endereco", "obs_gestor", "obs_tecnico", "validador_distrital", "validador_provincial", "validador_nacional", "obs_validacao_distrital", "obs_validacao_provincial", "obs_validacao_nacional", "cod_acesso_provincial", "cod_acesso_nacional", "cod_nac_tecnicos", "cod_nac_apoio_externo_rpt", "cod_nac_caules", "cod_nac_dominancia", "cod_nac_especie_q", "cod_nac_executores_rpt", "cod_nac_financiadores_grp", "cod_nac_financiadores_rpt", "cod_nac_folhas_med", "cod_nac_gestores_rpt", "cod_nac_material_vegetal", "cod_nac_medicoes", "cod_nac_parcelas", "cod_nac_partes_executoras_rpt", "cod_nac_partes_interessadas_rp", "cod_nac_regenera", "cod_nac_registo_especies", "cod_nac_registro_plot", "cod_prov_apoio_externo_rpt", "cod_prov_caules", "cod_prov_dominancia", "cod_prov_especie_q", "cod_prov_executores_rpt", "cod_prov_financiadores_grp", "cod_prov_financiadores_rpt", "cod_prov_folhas_med", "cod_prov_gestores_rpt", "cod_prov_material_vegetal", "cod_prov_medicoes", "cod_prov_parcelas", "cod_prov_partes_executoras_rpt", "cod_prov_partes_interessadas_rp", "cod_prov_regenera", "cod_prov_registo_especies", "cod_prov_registro_plot", "creator", "editor", "creationdate", "editdate", "created_user", "last_edited_user",
  "created_date", "last_edited_date", "globalid", "parentglobalid", "objectid", "fid", "shape__area", "shape__length"];

/* ---------- esquema ---------- */
export const esquema = ds => S.schema.datasets[ds];
export function tabelasDe(ds) { return Object.keys(esquema(ds)?.tabelas || {}); }
export function rotuloTabela(ds, tab) { const x = esquema(ds)?.tabelas[tab]; return tab === "main" ? t("Registo principal") : ((getLang() === "en" && x?.en) || x?.rotulo || tab); }
export function camposDe(ds, tab = "main") { return esquema(ds)?.tabelas[tab]?.campos || []; }
const _idx = {};
function indice(ds) {
  if (_idx[ds]) return _idx[ds];
  const m = {};
  for (const t of Object.values(esquema(ds)?.tabelas || {})) for (const c of t.campos) m[c.nome.toLowerCase()] = c;
  return (_idx[ds] = m);
}
export const campo = (ds, nome) => indice(ds)[String(nome || "").toLowerCase()];
export const VIRTUAIS = {
  _ano: "Ano", _mes: "Mês", _provincia: "Província", _distrito: "Distrito", _entidade: "Entidade", _dataset: "Ficha"
};
export function rotuloCampo(ds, nome) {
  if (VIRTUAIS[nome]) return t(VIRTUAIS[nome]);
  const c = campo(ds, nome);
  return (c && ((getLang() === "en" && c.en) || c.rotulo)) || nome;
}
export function opcoes(ds, nome) {
  const c = campo(ds, nome);
  return (c && c.lista && esquema(ds).listas[c.lista]) || [];
}
const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
export function rotuloValor(ds, nome, v) {
  if (v === VAZIO) return t("Sem resposta");
  if (v === "__outros__") return t("Outros");
  const en = getLang() === "en";
  if (v === null || v === undefined || v === "") return "";
  if (nome === "_dataset") return nomeDs(v);
  if (nome === "_mes") { const [a, m] = String(v).split("-"); return `${t(MESES[+m - 1] || m)} ${a}`; }
  if (nome === "_provincia" || nome === "_distrito") {
    const base = nome.slice(1);
    for (const d of [ds, ...DATASETS]) { const o = d && d !== "*" ? opcoes(d, base === "provincia" && d === "entidades" ? "provincias_actuacao" : base).find(x => x.name === String(v)) : null; if (o) return (en && o.en) || o.label; }
    return String(v).replace(/_/g, " ").replace(/^\w/, c => c.toUpperCase());
  }
  const o = opcoes(ds, nome).find(x => x.name === String(v));
  if (o) return (en && o.en) || o.label;
  if (v instanceof Date) return v.toLocaleDateString(en ? "en-GB" : "pt-PT");
  return String(v);
}
export function privados() {
  return new Set([...PRIVADOS_PADRAO, ...(S.cfg.dados.privados || [])].map(x => x.toLowerCase()));
}

/* ---------- leitura ---------- */
export async function carregarDados() {
  S.dados = {};
  const usarDemo = S.cfg.dados.demo;
  let demo = null;
  // as fichas ligadas ao ArcGIS lêem-se todas ao mesmo tempo
  await Promise.all(DATASETS.map(async ds => {
    const f = S.cfg.dados.fontes[ds];
    if (!(f.url && f.url.trim())) return;
    try { S.dados[ds] = await lerArcGIS(ds, f); }
    catch (e) { console.error(ds, e); S.dados[ds] = { estado: "erro", erro: e.message, tabelas: vazias(ds) }; }
  }));
  for (const ds of DATASETS) {
    const f = S.cfg.dados.fontes[ds];
    if (f.url && f.url.trim()) continue;
    else if (usarDemo) {
      demo = demo || gerarDemo(S.schema);
      S.dados[ds] = { estado: "demo", tabelas: demo[ds] };
    } else S.dados[ds] = { estado: "vazio", tabelas: vazias(ds) };
  }
  S.dados = Object.fromEntries(DATASETS.map(ds => [ds, S.dados[ds]]));   // ordem fixa das fichas
  derivar();
  return S.dados;
}
const vazias = ds => Object.fromEntries(tabelasDe(ds).map(t => [t, []]));
export const algumDemo = () => Object.values(S.dados).some(d => d.estado === "demo");

export async function getJSON(url, params = {}) {
  const u = new URL(url);
  Object.entries({ f: "json", ...params }).forEach(([k, v]) => u.searchParams.set(k, v));
  const onde = url.replace(/^.*\/services\//, "").replace(/service_([0-9a-f]{6})[0-9a-f]+/, "service_$1…");
  let r;
  try { r = await fetch(u.toString()); }
  catch (e) { throw new Error(`Sem resposta do serviço (${onde}): sem rede ou pedido bloqueado pelo navegador`); }
  if (!r.ok) throw new Error(`HTTP ${r.status} em ${onde}`);
  const j = await r.json();
  if (j.error) {
    const c = j.error.code, det = (j.error.details || []).filter(Boolean).join("; ");
    const motivo = c === 499 || c === 498 || c === 403 || c === 401 ? "o serviço não está partilhado publicamente (exige sessão)"
      : c === 400 && /not found|does not exist|invalid url/i.test(j.error.message + det) ? "o endereço não existe (serviço apagado ou republicado com outro endereço)" : "";
    throw new Error(`${j.error.message || "Erro"} [código ${c}] em ${onde}${det ? " — " + det : ""}${motivo ? ": " + motivo : ""}`);
  }
  return j;
}
export function partesURL(url) {
  const limpo = String(url).trim().replace(/\/+$/, "").split("?")[0];
  const m = limpo.match(/^(.*\/(?:FeatureServer|MapServer))(?:\/(\d+))?$/i);
  return m ? { servico: m[1], camada: m[2] !== undefined ? +m[2] : null } : { servico: limpo, camada: null };
}
const simples = s => norm(s).replace(/[^a-z0-9]/g, "");

// Descobre camadas e tabelas do serviço e associa cada uma a uma tabela da ficha
export async function inspeccionar(ds, f) {
  const { servico, camada } = partesURL(f.url);
  const info = await getJSON(servico);
  const todas = [...(info.layers || []).map(l => ({ ...l, tipo: "camada" })), ...(info.tables || []).map(t => ({ ...t, tipo: "tabela" }))];
  const reps = tabelasDe(ds).filter(t => t !== "main");
  const mapa = {};
  const usados = new Set();
  for (const r of reps) {
    const conf = (f.tabelas || {})[r] || {};
    if (conf.url) { mapa[r] = { url: conf.url.replace(/\/+$/, ""), nome: "(URL própria)" }; continue; }
    const alvo = simples(conf.nome || r);
    const l = todas.find(x => simples(x.name) === alvo) || todas.find(x => simples(x.name).startsWith(alvo) || alvo.startsWith(simples(x.name)));
    if (l) { mapa[r] = { url: `${servico}/${l.id}`, nome: l.name }; usados.add(l.id); }
  }
  let principal = camada !== null ? todas.find(x => x.id === camada) : null;
  if (!principal) principal = todas.find(x => x.tipo === "camada" && !usados.has(x.id)) || todas.find(x => !usados.has(x.id));
  if (!principal) throw new Error("o serviço não tem camadas nem tabelas");
  mapa.main = { url: `${servico}/${principal.id}`, nome: principal.name };
  return { servico, todas, mapa, faltam: reps.filter(r => !mapa[r]) };
}

export const NIVEIS = ["distrital", "provincial", "nacional"];
// Campo de validação de um nível numa ficha (a ficha de Entidades usa estado_entidade)
export function campoNivel(ds, nivel) {
  const v = S.cfg.dados.validacao;
  return ((v.porFicha[ds] || {})[nivel] || v.campos[nivel] || "").toLowerCase();
}
// Decide a condição de validação a partir dos campos que a camada tem
function regraValidacao(ds, campos) {
  const v = S.cfg.dados.validacao;
  if (!v.activa) return { where: "1=1", aplicados: [], emFalta: [], nota: "validação desligada" };
  const escolhidos = NIVEIS.filter(n => v.niveis.includes(n));
  const aplicados = escolhidos.filter(n => campos.has(campoNivel(ds, n)));
  const emFalta = escolhidos.filter(n => !aplicados.includes(n));
  const valor = String(v.valor || "validado").replace(/'/g, "''");
  if (!aplicados.length) return v.semCampos === "nenhum"
    ? { where: "1=0", aplicados, emFalta, nota: "sem campos de validação: nenhum registo é mostrado" }
    : { where: "1=1", aplicados, emFalta, nota: "sem campos de validação: todos os registos são mostrados" };
  return { where: aplicados.map(n => `${campoNivel(ds, n)} = '${valor}'`).join(" AND "), aplicados, emFalta, nota: "" };
}

async function lerCamada(url, regra) {
  const meta = await getJSON(url);
  const campos = new Set((meta.fields || []).map(x => x.name.toLowerCase()));
  const val = regra ? regra(campos) : null;
  const where = val ? val.where : "1=1";
  const datas = new Set((meta.fields || []).filter(x => x.type === "esriFieldTypeDate").map(x => x.name.toLowerCase()));
  const passo = Math.min(meta.maxRecordCount || 1000, 2000);
  const feats = [];
  const temGeo = meta.type !== "Table" && !!meta.geometryType;
  const pedido = off => getJSON(url + "/query", temGeo
    ? { where, outFields: "*", returnGeometry: "true", outSR: "4326", geometryPrecision: 6, returnZ: "false", returnM: "false", resultOffset: off, resultRecordCount: passo }
    : { where, outFields: "*", returnGeometry: "false", resultOffset: off, resultRecordCount: passo });
  if (where !== "1=0") {
    const j = await pedido(0);
    feats.push(...(j.features || []));
    if (j.exceededTransferLimit || (j.features || []).length >= passo) {
      // camada grande: pede o total e descarrega as páginas restantes em grupos de 4
      const tot = Math.min((await getJSON(url + "/query", { where, returnCountOnly: "true" })).count || 0, 200000);
      const offs = []; for (let o = passo; o < tot; o += passo) offs.push(o);
      for (let i = 0; i < offs.length; i += 4) (await Promise.all(offs.slice(i, i + 4).map(pedido))).forEach(r => feats.push(...(r.features || [])));
    }
  }
  const lista = feats.map(ft => {
    const a = {};
    for (const [k, v] of Object.entries(ft.attributes || {})) { const kk = k.toLowerCase(); a[kk] = datas.has(kk) && v !== null ? new Date(v) : v; }
    return { a, g: esriParaGeo(ft.geometry) };
  });
  if (val) lista.validacao = val;
  return lista;
}
function esriParaGeo(g) {
  if (!g) return null;
  if ("x" in g) return g.x === null || isNaN(g.x) ? null : { type: "Point", coordinates: [g.x, g.y] };
  if (g.rings) return g.rings.length ? { type: "Polygon", coordinates: g.rings } : null;
  if (g.paths) return g.paths.length ? { type: "MultiLineString", coordinates: g.paths } : null;
  return null;
}

async function lerArcGIS(ds, f) {
  const insp = await inspeccionar(ds, f);
  const tabelas = {};
  await Promise.all(tabelasDe(ds).map(async t => {
    tabelas[t] = insp.mapa[t] ? await lerCamada(insp.mapa[t].url, t === "main" ? campos => regraValidacao(ds, campos) : null) : [];
  }));
  const validacao = tabelas.main.validacao || null;
  // ligar filhos aos pais (parentglobalid → globalid)
  const porGid = {};
  for (const t of tabelasDe(ds)) for (const r of tabelas[t]) if (r.a.globalid) porGid[norm(r.a.globalid).replace(/[{}]/g, "")] = r;
  for (const t of tabelasDe(ds)) for (const r of tabelas[t]) {
    r.tab = t; r.ds = ds;
    if (t !== "main") r.pai = porGid[norm(r.a.parentglobalid).replace(/[{}]/g, "")] || null;
  }
  // com a validação activa, as partes repetidas só ficam se o seu registo principal foi aprovado
  if (validacao && validacao.where !== "1=1") {
    const raiz = r => { let x = r, n = 0; while (x.pai && n++ < 6) x = x.pai; return x; };
    const aprovados = new Set(tabelas.main);
    for (const t of tabelasDe(ds)) if (t !== "main") tabelas[t] = tabelas[t].filter(r => aprovados.has(raiz(r)));
  }
  return { estado: "arcgis", tabelas, faltam: insp.faltam, mapa: insp.mapa, validacao };
}

/* ---------- campos derivados ---------- */
function primeiroData(a, ds) {
  const e = esquema(ds);
  const cands = [e.campoData, "creationdate", "created_date", "editdate", "last_edited_date"].filter(Boolean);
  for (const c of cands) { const v = a[c.toLowerCase()]; if (v) { const d = v instanceof Date ? v : new Date(v); if (!isNaN(d)) return d; } }
  return null;
}
function derivar() {
  const indiceHerda = {};
  for (const ds of DATASETS) {
    const e = esquema(ds), D = S.dados[ds];
    for (const t of tabelasDe(ds)) for (const r of D.tabelas[t] || []) {
      r.ds = ds; r.tab = t;
      let raiz = r; let n = 0; while (raiz.pai && n++ < 6) raiz = raiz.pai;
      r.raiz = raiz;
    }
    const cp = (e.campoProvincia || "").toLowerCase();
    for (const r of D.tabelas.main || []) {
      const v = r.v = {};
      v._data = primeiroData(r.a, ds);
      if (!v._data && ds === "levantamento") {   // a data do levantamento está nas quadrículas
        const f = (D.tabelas.registro_plot || []).find(x => x.pai === r && x.a.data_1);
        if (f) v._data = new Date(f.a.data_1);
      }
      v._ano = v._data ? String(v._data.getFullYear()) : null;
      v._mes = v._data ? `${v._data.getFullYear()}-${String(v._data.getMonth() + 1).padStart(2, "0")}` : null;
      const pv = cp ? r.a[cp] : null;
      v._provincia = pv ? (ds === "entidades" ? String(pv).split(/\s+/).filter(Boolean) : pv) : null;
      v._distrito = r.a.distrito || null;
      v._entidade = r.a.nome_entidade || r.a.codigo_entidade || null;
      v._dataset = ds;
      v._rotulo = r.a.nome_do_projecto || r.a.nome_projecto || r.a.nome_viveiro || r.a.nome_tapete || r.a.nome_floresta || r.a.nome_entidade || r.a.nome_comunidade || r.a.id_area_degradada || "";
    }
    if (ds === "restauracao") for (const r of D.tabelas.main || []) if (r.a.id_area_restauracao) indiceHerda[r.a.id_area_restauracao] = r;
  }
  for (const ds of DATASETS) {          // herança da localização (ex.: monitoria ← restauração)
    const hd = esquema(ds).herda; if (!hd) continue;
    for (const r of S.dados[ds].tabelas.main || []) {
      const alvo = indiceHerda[r.a[hd.campo.toLowerCase()]];
      if (alvo) { r.v._provincia = r.v._provincia || alvo.v._provincia; r.v._distrito = r.v._distrito || alvo.v._distrito; r.v._rotulo = r.v._rotulo || alvo.v._rotulo; }
      if (!r.g && alvo && alvo.g) r.gHerdada = alvo.g;
    }
  }
}

/* ---------- acesso, filtros e agregação ---------- */
export function valor(r, nome) {
  if (!nome) return null;
  if (nome.startsWith("_")) return (r.raiz || r).v?.[nome] ?? null;
  return r.a[nome.toLowerCase()];
}
function passaGlobais(r) {
  const F = S.filtros, v = (r.raiz || r).v || {};
  const em = (lista, x) => !lista.length || (Array.isArray(x) ? x.some(y => lista.includes(String(y))) : lista.includes(String(x)));
  return em(F.provincia, v._provincia) && em(F.ano, v._ano) && em(F.entidade, v._entidade) && em(F.distrito, v._distrito);
}
function passaFiltro(r, f) {
  if (!f || !f.campo) return true;
  let x = valor(r, f.campo);
  const alvo = String(f.valor ?? "");
  const c = campo(r.ds, f.campo);
  const lista = c && c.tipo === "select_multiple" ? String(x ?? "").split(/\s+/) : [String(x ?? "")];
  switch (f.op || "=") {
    case "=": return lista.includes(alvo);
    case "!=": return !lista.includes(alvo);
    case "contém": return norm(x).includes(norm(alvo));
    case ">": return Number(x) > Number(alvo);
    case "<": return Number(x) < Number(alvo);
    case "preenchido": return x !== null && x !== undefined && x !== "";
    case "vazio": return x === null || x === undefined || x === "";
    default: return true;
  }
}
export function registos(ds, tab = "main", { filtros = [], globais = true, ignorarCruz = null } = {}) {
  const lista = ds === "*" ? DATASETS.filter(d => d !== "entidades").flatMap(d => S.dados[d]?.tabelas.main || [])
    : (S.dados[ds]?.tabelas[tab] || []);
  const cruz = globais ? (S.cruz || []).filter(f => f.origem !== ignorarCruz) : [];
  return lista.filter(r => (!globais || passaGlobais(r)) && cruz.every(f => passaCruz(r, f)) && (filtros || []).every(f => passaFiltro(r, f)));
}
/* ---------- filtros cruzados (clicar num gráfico) ---------- */
function tabelaDoCampo(ds, nome) {
  const n = String(nome).toLowerCase();
  for (const [t, def] of Object.entries(esquema(ds)?.tabelas || {})) if (def.campos.some(c => c.nome.toLowerCase() === n)) return t;
  return "main";
}
function passaCruz(r, f) {
  if (f.campo === "_dataset") return r.ds === f.valor;
  if (f.campo.startsWith("_")) return chaves(r.raiz || r, f.campo, true).includes(f.valor);
  if (r.ds !== f.ds) return true;                       // um campo de outra ficha não afecta esta
  const tf = f._tab || (f._tab = tabelaDoCampo(f.ds, f.campo));
  if (tf === r.tab) return chaves(r, f.campo, true).includes(f.valor);
  if (tf === "main") return chaves(r.raiz || r, f.campo, true).includes(f.valor);
  if (!f._raizes) {                                     // campo de uma repetição: raízes com alguma linha que corresponde
    f._raizes = new Set((S.dados[f.ds]?.tabelas[tf] || []).filter(x => chaves(x, f.campo, true).includes(f.valor)).map(x => x.raiz || x));
  }
  return f._raizes.has(r.raiz || r);
}
export function alternarCruz(b, cat) {
  const i = S.cruz.findIndex(f => f.origem === b.id);
  const igual = i >= 0 && S.cruz[i].valor === cat.k;
  if (i >= 0) S.cruz.splice(i, 1);
  if (!igual) S.cruz.push({ ds: b.dataset || "*", campo: b.dimensao || "_dataset", valor: cat.k, rotulo: cat.rotulo, rotuloCampo: rotuloCampo(b.dataset && b.dataset !== "*" ? b.dataset : "restauracao", b.dimensao || "_dataset"), origem: b.id, titulo: b.titulo || "" });
  document.dispatchEvent(new CustomEvent("filtros"));
}
export function limparCruz(origem) {
  S.cruz = origem ? S.cruz.filter(f => f.origem !== origem) : [];
  document.dispatchEvent(new CustomEvent("filtros"));
}
function chaves(r, nome, vazios) {
  let x = valor(r, nome);
  if (Array.isArray(x)) return x.length ? x : (vazios ? [VAZIO] : []);
  if (x === null || x === undefined || x === "") return vazios ? [VAZIO] : [];
  if (x instanceof Date) return [x.toISOString().slice(0, 10)];
  const c = campo(r.ds, nome);
  if (c && c.tipo === "select_multiple") return String(x).split(/\s+/).filter(Boolean);
  return [String(x)];
}
const num = x => { const n = Number(x); return x === null || x === undefined || x === "" || isNaN(n) ? null : n; };

/** Agrega registos para gráficos e tabelas.
 *  spec: {dataset, tabela, dimensao, serie, metrica, campoMetrica, filtros, topN, ordenar, vazios} */
export function agregar(spec) {
  const ds = spec.dataset || "*", tab = spec.tabela || "main";
  const rs = registos(ds, tab, { filtros: spec.filtros, ignorarCruz: spec.interactivo === false ? null : spec.id });
  const dim = spec.dimensao || "_dataset", ser = spec.serie || "";
  const met = spec.metrica || "contagem", cm = spec.campoMetrica;
  const acc = new Map(); // cat -> serie -> {s, n}
  const series = new Set();
  for (const r of rs) {
    const cats = chaves(r, dim, spec.vazios);
    const ss = ser ? chaves(r, ser, spec.vazios) : ["_"];
    const val = met === "contagem" ? 1 : num(valor(r, cm));
    if (met !== "contagem" && val === null) continue;
    for (const c of cats) for (const s of ss) {
      series.add(s);
      if (!acc.has(c)) acc.set(c, new Map());
      const m = acc.get(c); const o = m.get(s) || { s: 0, n: 0, max: -Infinity, min: Infinity };
      o.s += val; o.n++; o.max = Math.max(o.max, val); o.min = Math.min(o.min, val); m.set(s, o);
    }
  }
  const fim = o => !o ? 0 : met === "media" ? o.s / o.n : met === "max" ? o.max : met === "min" ? o.min : o.s;
  const dsRot = ds === "*" ? "restauracao" : ds;
  let cats = [...acc.keys()].map(k => ({ k, rotulo: rotuloValor(dsRot, dim, k), total: [...acc.get(k).values()].reduce((a, o) => a + fim(o), 0) }));
  const temporal = dim === "_ano" || dim === "_mes" || campo(dsRot, dim)?.tipo === "date";
  if (temporal || spec.ordenar === "rotulo") cats.sort((a, b) => String(a.k).localeCompare(String(b.k), "pt", { numeric: true }));
  else if (spec.ordenar === "opcoes") { const ord = opcoes(dsRot, dim).map(o => o.name); cats.sort((a, b) => (ord.indexOf(a.k) + 1 || 999) - (ord.indexOf(b.k) + 1 || 999)); }
  else cats.sort((a, b) => b.total - a.total);
  if (spec.topN && !temporal && cats.length > spec.topN) {
    const resto = cats.slice(spec.topN); cats = cats.slice(0, spec.topN);
    if (spec.agruparResto !== false) {
      const k = "__outros__";
      acc.set(k, new Map()); for (const c of resto) for (const [s, o] of acc.get(c.k)) { const t = acc.get(k).get(s) || { s: 0, n: 0, max: -Infinity, min: Infinity }; t.s += o.s; t.n += o.n; t.max = Math.max(t.max, o.max); t.min = Math.min(t.min, o.min); acc.get(k).set(s, t); }
      cats.push({ k, rotulo: t("Outros"), total: resto.reduce((a, c) => a + c.total, 0) });
    }
  }
  const lsSeries = [...series].sort((a, b) => String(a).localeCompare(String(b), "pt", { numeric: true }));
  const out = {
    cats,
    series: lsSeries.map(s => ({ k: s, rotulo: s === "_" ? (met === "contagem" ? t("Registos") : rotuloCampo(dsRot, cm)) : rotuloValor(dsRot, ser, s), valores: cats.map(c => fim(acc.get(c.k)?.get(s))) })),
    n: rs.length
  };
  if (spec.percentagem) {
    const tot = out.series.reduce((a, s) => a + s.valores.reduce((x, y) => x + y, 0), 0) || 1;
    out.series.forEach(s => s.valores = s.valores.map(v => +(100 * v / tot).toFixed(1)));
  }
  return out;
}

/** Um número (indicadores) */
export function indicador(it) {
  if (it.valorFixo !== undefined && it.valorFixo !== "" && it.valorFixo !== null) return Number(it.valorFixo);
  const rs = registos(it.dataset || "*", it.tabela || "main", { filtros: it.filtros });
  const m = it.metrica || "contagem";
  if (m === "contagem") return rs.length;
  if (m === "distintos") return new Set(rs.flatMap(r => chaves(r, it.campo, false))).size;
  const vs = rs.map(r => num(valor(r, it.campo))).filter(v => v !== null);
  if (!vs.length) return null;
  if (m === "soma") return vs.reduce((a, b) => a + b, 0);
  if (m === "media") return vs.reduce((a, b) => a + b, 0) / vs.length;
  if (m === "max") return Math.max(...vs);
  if (m === "min") return Math.min(...vs);
  return null;
}

/* ---------- linhas para tabelas e exportação ---------- */
export function linhaLegivel(r, { rotulos = true, incluirPrivados = false } = {}) {
  const priv = incluirPrivados ? new Set() : privados();
  const o = {};
  const en = getLang() === "en";
  if (r.tab !== "main") o[t("Registo principal")] = (r.raiz?.v?._rotulo) || "";
  for (const c of camposDe(r.ds, r.tab)) {
    const k = c.nome.toLowerCase();
    if (priv.has(k)) continue;
    let v = r.a[k];
    if (v === undefined) continue;
    if (rotulos && v !== null && v !== "") {
      if (c.tipo === "select_multiple") v = String(v).split(/\s+/).map(x => rotuloValor(r.ds, c.nome, x)).join("; ");
      else if (c.lista) v = rotuloValor(r.ds, c.nome, v);
      else if (c.tipo === "date") v = v instanceof Date ? v : new Date(v);
    }
    o[rotulos ? ((en && c.en) || c.rotulo) : c.nome] = v;
  }
  const vv = (r.raiz || r).v || {};
  if (r.tab === "main") {
    if (rotulos) { o[t("Província (portal)")] = Array.isArray(vv._provincia) ? vv._provincia.map(x => rotuloValor(r.ds, "_provincia", x)).join("; ") : rotuloValor(r.ds, "_provincia", vv._provincia); o[t("Ano (portal)")] = vv._ano || ""; }
    if (r.g) o[rotulos ? t("Tipo de geometria") : "geometria"] = r.g.type;
    if (r.g && r.g.type === "Point") { o[rotulos ? t("Longitude") : "x"] = r.g.coordinates[0]; o[rotulos ? t("Latitude") : "y"] = r.g.coordinates[1]; }
  }
  return o;
}

export function valoresFiltro(tipo) {
  const m = new Map();
  for (const ds of DATASETS) for (const r of S.dados[ds]?.tabelas.main || []) {
    let x = r.v?.["_" + tipo]; if (x === null || x === undefined) continue;
    for (const y of Array.isArray(x) ? x : [x]) if (!m.has(y)) m.set(y, ds);
  }
  return [...m.entries()].map(([k, ds]) => ({ k, rotulo: tipo === "provincia" || tipo === "distrito" ? rotuloValor(ds, "_" + tipo, k) : String(k) })).sort((a, b) => tipo === "ano" ? b.k.localeCompare(a.k) : a.rotulo.localeCompare(b.rotulo, "pt"));
}
