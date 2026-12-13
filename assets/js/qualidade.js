// Gestão › Qualidade dos dados: estado da validação (contado no servidor) e registos com problemas
import { S, DATASETS, nomeDs } from "./estado.js";
import { h, icone, toast, download, toCSV, hoje } from "./util.js";
import { getJSON, rotuloValor, campoNivel, NIVEIS } from "./dados.js";
import { recarregarDados } from "./app.js";

const NOME_NIVEL = { distrital: "Distrital", provincial: "Provincial", nacional: "Nacional" };
const ESTADOS = [["pendente", "Pendentes"], ["validado", "Validados"], ["rejeitado", "Rejeitados"], ["suspenso", "Suspensos"]];
const SISTEMA = /^(objectid|globalid|parentglobalid|created_|edited_|creationdate|creator|editdate|editor|estado_|validador_|data_validacao|obs_validacao|obs_gestor|obs_tecnico|cod_|provincia_area$|shape)/;
let nivel = "nacional";

const num = n => (n || 0).toLocaleString("pt-PT");
const pct = (a, b) => b ? Math.round(100 * a / b) + "%" : "—";
const nomeProv = (ds, k) => (k === null || k === undefined || k === "") ? "Sem província" : (rotuloValor(ds, "_provincia", k) || String(k));

export function vQualidade(el) {
  el.innerHTML = "";
  const s1 = h("div"), s2 = h("div");
  el.append(
    h("div", { class: "g-caixa" }, h("p", {}, "Esta página só aparece dentro da Gestão. Mostra quantos registos estão por validar em cada ficha e província, e lista os registos com problemas que convém corrigir no ArcGIS Online."),
      h("div", { class: "g-linha" }, h("button", { class: "btn claro pequeno", onclick: async () => { toast("A recarregar os dados…"); await recarregarDados(); vQualidade(el); } }, icone("nuvem", 14), " Recarregar os dados"))),
    s1, s2);
  estadoValidacao(s1);
  problemas(s2);
}

/* ---------- 1. estado da validação, contado no servidor (inclui os registos que o portal não mostra) ---------- */
async function contar(ds) {
  const url = S.dados[ds]?.mapa?.main?.url;
  if (!url) return { ds, erro: S.dados[ds]?.estado === "demo" ? "dados de demonstração" : "sem ligação" };
  try {
    const meta = await getJSON(url);
    const campos = new Set((meta.fields || []).map(f => f.name.toLowerCase()));
    const est = campoNivel(ds, nivel);
    if (!campos.has(est)) return { ds, erro: `sem o campo ${est}` };
    const prov = ds === "entidades" ? null : ["provincia", "provincia_area"].find(c => campos.has(c)) || null;
    const oid = meta.objectIdField || "objectid";
    const j = await getJSON(url + "/query", { where: "1=1", returnGeometry: "false", groupByFieldsForStatistics: [prov, est].filter(Boolean).join(","),
      outStatistics: JSON.stringify([{ statisticType: "count", onStatisticField: oid, outStatisticFieldName: "n" }]) });
    const linhas = (j.features || []).map(f => { const a = {}; for (const [k, v] of Object.entries(f.attributes)) a[k.toLowerCase()] = v; return { prov: prov ? a[prov] : null, est: a[est] || "", n: a.n || 0 }; });
    return { ds, linhas };
  } catch (e) { return { ds, erro: e.message }; }
}

async function estadoValidacao(el) {
  el.innerHTML = "";
  const seletor = h("select", { onchange: e => { nivel = e.target.value; estadoValidacao(el); } }, NIVEIS.map(n => h("option", { value: n, selected: n === nivel }, NOME_NIVEL[n])));
  el.append(h("h3", { class: "g-sec" }, "Estado da validação"),
    h("label", { class: "g-campo" }, h("span", { class: "g-rot" }, "Nível"), seletor, h("small", { class: "g-ajuda" }, "Contagem feita no ArcGIS Online: inclui também os registos que o portal não mostra.")),
    h("p", { class: "suave" }, "A contar…"));
  const res = await Promise.all(DATASETS.map(contar));
  el.lastChild.remove();

  // por ficha (a coluna «Suspensos» só aparece quando há algum: só existe na ficha de Entidades)
  const algumSusp = res.some(r => !r.erro && r.linhas.some(x => x.est === "suspenso" && x.n));
  const EST = ESTADOS.filter(([k]) => k !== "suspenso" || algumSusp);
  const cab = ["Ficha", "Total", ...EST.map(e => e[1]), "Sem estado", "% validados"];
  const corpo = res.map(r => {
    if (r.erro) return h("tr", {}, h("td", {}, nomeDs(r.ds)), h("td", { colspan: cab.length - 1, class: "suave" }, r.erro));
    const tot = r.linhas.reduce((a, x) => a + x.n, 0), por = k => r.linhas.filter(x => x.est === k).reduce((a, x) => a + x.n, 0);
    const sem = r.linhas.filter(x => !x.est).reduce((a, x) => a + x.n, 0);
    return h("tr", {}, h("td", {}, nomeDs(r.ds)), h("td", { class: "q-num" }, num(tot)), ...EST.map(([k]) => h("td", { class: "q-num" + (k === "pendente" && por(k) ? " q-aviso" : "") }, num(por(k)))),
      h("td", { class: "q-num" + (sem ? " q-aviso" : "") }, num(sem)), h("td", { class: "q-num" }, pct(por("validado"), tot)));
  });
  el.append(h("div", { class: "q-rolar" }, h("table", { class: "g-tab q-tab" }, h("thead", {}, h("tr", {}, cab.map(c => h("th", {}, c)))), h("tbody", {}, corpo))));

  // por província: registos por validar (pendentes ou sem estado)
  const fichas = res.filter(r => !r.erro && r.ds !== "entidades");
  const provs = new Map();
  for (const r of fichas) for (const x of r.linhas) if (x.est !== "validado" && x.est !== "rejeitado") {
    const k = nomeProv(r.ds, x.prov); if (!provs.has(k)) provs.set(k, {}); provs.get(k)[r.ds] = (provs.get(k)[r.ds] || 0) + x.n;
  }
  if (fichas.length) {
    el.append(h("h4", { class: "q-sub" }, "Por validar em cada província (pendentes ou sem estado)"));
    if (!provs.size) el.append(h("p", { class: "ok" }, icone("check", 15), " Não há registos por validar neste nível."));
    else el.append(h("div", { class: "q-rolar" }, h("table", { class: "g-tab q-tab" },
      h("thead", {}, h("tr", {}, h("th", {}, "Província"), fichas.map(r => h("th", {}, nomeDs(r.ds))), h("th", {}, "Total"))),
      h("tbody", {}, [...provs.entries()].sort((a, b) => a[0].localeCompare(b[0], "pt")).map(([p, v]) => h("tr", {}, h("td", {}, p),
        fichas.map(r => h("td", { class: "q-num" }, v[r.ds] ? num(v[r.ds]) : "—")), h("td", { class: "q-num" }, h("strong", {}, num(Object.values(v).reduce((a, b) => a + b, 0))))))))));
  }
}

/* ---------- 2. registos com problemas (nos dados que o portal leu) ---------- */
function analisar() {
  const out = [], agora = Date.now() + 864e5;
  for (const ds of DATASETS) {
    const D = S.dados[ds]; if (!D || D.estado !== "arcgis") continue;
    const rows = D.tabelas.main || [];
    const temGeo = ds !== "entidades" && rows.some(r => r.g);
    const vistos = new Map();
    for (const r of rows) {
      const v = r.v || {}, base = { ficha: nomeDs(ds), objectid: r.a.objectid ?? "", registo: v._rotulo || "", provincia: Array.isArray(v._provincia) ? v._provincia.join(", ") : nomeProv(ds, v._provincia), data: v._data ? v._data.toISOString().slice(0, 10) : "" };
      const marca = (problema, detalhe = "") => out.push({ ...base, ds, problema, detalhe });
      if (temGeo && !r.g) marca("Sem localização");
      if (!v._provincia || (Array.isArray(v._provincia) && !v._provincia.length)) marca("Sem província");
      if (ds !== "entidades") {
        if (!v._data) marca("Sem data");
        else if (v._data.getTime() > agora) marca("Data no futuro", base.data);
        else if (v._data.getFullYear() < 2000) marca("Data antes de 2000", base.data);
      }
      const chave = JSON.stringify(Object.entries(r.a).filter(([k, x]) => !SISTEMA.test(k) && x !== null && x !== "").sort());
      if (chave.length > 20) { if (vistos.has(chave)) marca("Possível duplicado", `igual ao registo ${vistos.get(chave)}`); else vistos.set(chave, r.a.objectid); }
    }
  }
  return out;
}

function problemas(el) {
  const lista = analisar();
  const tipos = ["Sem localização", "Sem província", "Sem data", "Data no futuro", "Data antes de 2000", "Possível duplicado"];
  const fichas = DATASETS.filter(ds => S.dados[ds]?.estado === "arcgis");
  el.append(h("h3", { class: "g-sec" }, "Registos com problemas"),
    h("p", { class: "suave" }, S.cfg.dados.validacao?.activa ? "Analisa os registos que o portal leu. Com a regra de validação ligada, são só os registos aprovados." : "Analisa todos os registos que o portal leu."));
  if (!fichas.length) { el.append(h("p", { class: "suave" }, "Nenhuma ficha está ligada ao ArcGIS Online.")); return; }
  if (!lista.length) { el.append(h("p", { class: "ok" }, icone("check", 15), " Não foram encontrados problemas.")); return; }
  const conta = (ds, tp) => lista.filter(x => x.ds === ds && x.problema === tp).length;
  el.append(h("div", { class: "q-rolar" }, h("table", { class: "g-tab q-tab" },
    h("thead", {}, h("tr", {}, h("th", {}, "Ficha"), tipos.map(tp => h("th", {}, tp)))),
    h("tbody", {}, fichas.map(ds => h("tr", {}, h("td", {}, nomeDs(ds)), tipos.map(tp => { const n = conta(ds, tp); return h("td", { class: "q-num" + (n ? " q-aviso" : "") }, n ? num(n) : "—"); })))))),
    h("div", { class: "g-linha" }, h("button", { class: "btn primario pequeno", onclick: () => download(`qualidade_dos_dados_${hoje()}.csv`, toCSV(lista, ["ficha", "objectid", "registo", "provincia", "data", "problema", "detalhe"]), "text/csv") }, icone("excel", 14), " Descarregar a lista (CSV)")));
  for (const ds of fichas) {
    const meus = lista.filter(x => x.ds === ds); if (!meus.length) continue;
    el.append(h("details", { class: "q-det" }, h("summary", {}, `${nomeDs(ds)} · ${meus.length} problema(s)`),
      h("div", { class: "q-rolar" }, h("table", { class: "g-tab q-tab" }, h("thead", {}, h("tr", {}, ["Nº (objectid)", "Registo", "Província", "Data", "Problema"].map(c => h("th", {}, c)))),
        h("tbody", {}, meus.slice(0, 300).map(x => h("tr", {}, h("td", { class: "q-num" }, String(x.objectid)), h("td", {}, x.registo), h("td", {}, x.provincia), h("td", {}, x.data), h("td", {}, x.problema + (x.detalhe ? ` (${x.detalhe})` : ""))))))),
      meus.length > 300 ? h("p", { class: "suave" }, `Mostram-se os primeiros 300. A lista completa está no CSV.`) : null));
  }
  el.append(h("p", { class: "suave" }, "Para corrigir: abra a camada da ficha no ArcGIS Online, separador Dados, e procure o registo pelo número (objectid)."));
}
