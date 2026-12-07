// Dados fictícios gerados a partir das fichas, para ver o portal a funcionar antes de ligar os Feature Services
import { rng, norm } from "./util.js";

const ORDEM = ["entidades", "viveiros", "degradadas", "restauracao", "monitoria", "levantamento", "ervas"];
const N = { entidades: 10, viveiros: 24, degradadas: 46, restauracao: 38, monitoria: 72, levantamento: 22, ervas: 34 };
const FILHOS = { tecnicos: [2, 4], folhas_med: [2, 3], caules: [1, 2], Medicoes: [2, 4], Regenera: [1, 3], medicoes: [1, 3], especie_q: [1, 3], parcelas: [2, 4], dominancia: [1, 3] };
// zonas costeiras aproximadas (lon/lat) por província
const CAIXAS = { cabo: [40.1, -12.4, 40.6, -10.6], nampula: [39.9, -16.5, 40.8, -13.2], zambezia: [36.2, -18.6, 39.0, -16.2],
  sofala: [34.6, -20.9, 35.9, -18.6], inhambane: [34.9, -24.6, 35.6, -21.2], gaza: [33.4, -25.2, 34.9, -24.6], maputo: [32.5, -26.5, 32.95, -25.7] };
const COSTEIRAS = ["cabo", "nampula", "zambezia", "sofala", "inhambane", "gaza", "maputo"];
const PALAVRAS = ["Ilha", "Baía", "Rio", "Ponta", "Praia", "Costa", "Estuário", "Lagoa"];
const LUGARES = ["Quirimba", "Mecúfi", "Mossuril", "Angoche", "Quelimane", "Chinde", "Beira", "Nova Sofala", "Vilankulo", "Inhassoro", "Xai-Xai", "Bilene", "Catembe", "Inhaca", "Pemba", "Ibo", "Moma", "Pebane", "Buzi", "Morrumbene"];
const ENTIDADES = [["Associação Comunitária Mangal Vivo", "ACMV", "organizacao_comunitaria"], ["ONG Costa Verde", "OCV", "ong"],
  ["Universidade do Litoral", "UL", "instituicao_academica"], ["Serviços Provinciais do Ambiente", "SPA", "governo"],
  ["Fundo Azul de Conservação", "FAC", "agencia_intergovernamental"], ["Conselho Comunitário de Pesca", "CCP", "organizacao_comunitaria"],
  ["Cooperativa das Mulheres do Mangal", "CMM", "organizacao_comunitaria"], ["Instituto do Mar", "IMar", "governo"],
  ["Empresa Costeira Sustentável", "ECS", "sector_privado"], ["Agência de Cooperação Marinha", "ACM", "agencia_estrangeira"]];

export function gerarDemo(schema) {
  const r = rng(2026);
  const out = {};
  const ref = { entidades: [], restauracao: [], degradadas: [], viveiros: [] };
  for (const ds of ORDEM) {
    const e = schema.datasets[ds];
    if (!e) continue;
    const tabs = Object.fromEntries(Object.keys(e.tabelas).map(t => [t, []]));
    for (let i = 0; i < N[ds]; i++) {
      const main = registo(r, ds, e, "main", null, i, ref);
      tabs.main.push(main);
      gerarFilhos(r, ds, e, main, "main", tabs, ref, i);
      if (ds === "monitoria") calcMonitoria(main, tabs);
      if (ds === "entidades") ref.entidades.push(main);
      if (ref[ds] && ds !== "entidades") ref[ds].push(main);
    }
    out[ds] = tabs;
  }
  return out;
}

function gerarFilhos(r, ds, e, pai, nomePai, tabs, ref, i) {
  for (const [t, def] of Object.entries(e.tabelas)) {
    if (def.pai !== nomePai) continue;
    const [a, b] = FILHOS[t] || [1, 3];
    const n = r.int(a, b);
    for (let j = 0; j < n; j++) {
      const f = registo(r, ds, e, t, pai, i * 10 + j, ref);
      f.pai = pai; tabs[t].push(f);
      gerarFilhos(r, ds, e, f, t, tabs, ref, i);
    }
  }
}

function caixaDe(prov) {
  const p = norm(prov);
  const k = COSTEIRAS.find(c => p.includes(c)) || "zambezia";
  return CAIXAS[k];
}
function ponto(r, prov) { const [x1, y1, x2, y2] = caixaDe(prov); return [x1 + r() * (x2 - x1), y1 + r() * (y2 - y1)]; }
function poligono(r, [x, y]) {
  const n = r.int(6, 9), raio = 0.002 + r() * 0.006, pts = [];
  for (let k = 0; k < n; k++) { const ang = (k / n) * 2 * Math.PI, rr = raio * (0.6 + r() * 0.5); pts.push([x + Math.cos(ang) * rr, y + Math.sin(ang) * rr * 0.9]); }
  pts.push(pts[0]);
  return { type: "Polygon", coordinates: [pts] };
}
const dataEntre = (r, a, b) => new Date(a + r() * (b - a));
const T0 = Date.UTC(2019, 0, 1), T1 = Date.UTC(2026, 10, 25);

function registo(r, ds, e, tab, pai, i, ref) {
  const def = e.tabelas[tab], a = {};
  const raiz = pai ? (pai.raiz || pai) : null;
  // valores herdados de contexto
  for (const c of def.campos) {
    const k = c.nome.toLowerCase();
    if (a[k] !== undefined) continue;
    a[k] = valorCampo(r, ds, e, c, a, i, ref, raiz);
  }
  if (tab === "main") {
    a.creationdate = a[(e.campoData || "").toLowerCase()] || dataEntre(r, T0, T1);
    if (ds !== "entidades") {
      const ent = r.pick(ref.entidades.filter(x => x.a.estado_entidade === "validado").length ? ref.entidades.filter(x => x.a.estado_entidade === "validado") : ref.entidades);
      if (ent) { a.codigo_entidade = ent.a.codigo_entidade; a.nome_entidade = ent.a.nome_entidade; }
    }
  }
  a.globalid = `{${ds}-${tab}-${i}-${Math.floor(r() * 1e9)}}`;
  const rec = { a, g: null };
  rec.raiz = raiz || rec;
  // geometria
  if (def.geometria) {
    const prov = a.provincia || raiz?.a?.provincia || (ref.restauracao.find(x => x.a.id_area_restauracao === (raiz || rec).a.id_area_restauracao)?.a.provincia) || "zambezia";
    let p = ponto(r, prov);
    if (pai && pai.g && pai.g.type === "Point") p = [pai.g.coordinates[0] + (r() - 0.5) * 0.004, pai.g.coordinates[1] + (r() - 0.5) * 0.004];
    rec.g = def.geometria === "Polygon" ? poligono(r, p) : { type: "Point", coordinates: p };
  }
  if (ds === "monitoria" && tab === "main" && !rec.g) rec.g = null;
  return rec;
}

function opcoesFiltradas(r, lista, a, raiz) {
  let ops = lista;
  const extras = new Set(lista.flatMap(o => Object.keys(o).filter(k => k !== "name" && k !== "label")));
  for (const col of extras) {
    const v = a[col.toLowerCase()] ?? raiz?.a?.[col.toLowerCase()];
    if (v === undefined || v === null || v === "") continue;
    const f = ops.filter(o => o[col] === v);
    if (f.length) ops = f;
  }
  return ops;
}

function valorCampo(r, ds, e, c, a, i, ref, raiz) {
  const n = c.nome.toLowerCase(), t = c.tipo;
  const lista = c.lista ? (e.listas[c.lista] || []) : [];
  // identificadores e códigos
  if (n.startsWith("id_") && t === "calculate") return `${n.slice(3, 6).toUpperCase()}_${2020 + (i % 6)}${String(100 + i).padStart(4, "0")}`;
  if (ds === "entidades") {
    const E = ENTIDADES[i % ENTIDADES.length];
    if (n === "nome_entidade") return E[0];
    if (n === "sigla") return E[1];
    if (n === "tipo_entidade") return lista.find(o => o.name === E[2]) ? E[2] : r.pick(lista)?.name;
    if (n === "estado_entidade") return i < 8 ? "validado" : i === 8 ? "pendente" : "rejeitado";
    if (n === "codigo_entidade") return i < 8 ? `ENT-${String(i + 1).padStart(3, "0")}` : "";
    if (n === "estado_tecnico") return r() < 0.85 ? "validado" : "suspenso";
    if (n === "codigo_tecnico") return raiz && raiz.a.codigo_entidade ? `${raiz.a.codigo_entidade}-T0${r.int(1, 4)}` : "";
    if (n === "n_tecnicos") return r.int(2, 4);
  }
  if (["codigo_tecnico", "nome_digitalizador", "tec_utilizador", "utilizador_sessao", "codigo_entidade", "nome_entidade"].includes(n)) return n === "tecnico_valido" ? "sim" : undefined;
  if (n === "tecnico_valido") return "sim";
  if (t === "select_one_from_file") {
    const alvo = c.ficheiro?.includes("restauracao") ? ref.restauracao : c.ficheiro?.includes("degradadas") ? ref.degradadas : c.ficheiro?.includes("viveiros") ? ref.viveiros : [];
    const k = c.ficheiro?.includes("restauracao") ? "id_area_restauracao" : c.ficheiro?.includes("degradadas") ? "id_area_degradada" : "id_viveiro";
    if (n === "id_area_degradada" && ds === "restauracao" && a.em_area_degradada && a.em_area_degradada !== "sim") return null;
    return alvo.length ? r.pick(alvo).a[k] : null;
  }
  if (ds === "monitoria" && n === "nome_projecto") return ref.restauracao.find(x => x.a.id_area_restauracao === a.id_area_restauracao)?.a.nome_do_projecto || null;
  if (ds === "monitoria" && n === "inicio_projecto") return ref.restauracao.find(x => x.a.id_area_restauracao === a.id_area_restauracao)?.a.inicio_do_projecto || null;
  if (t === "select_one") {
    if (!lista.length) return null;
    let ops = opcoesFiltradas(r, lista, a, raiz);
    if (n === "provincia") ops = ops.filter(o => COSTEIRAS.some(cc => norm(o.label).includes(cc))) .filter(o => !/cidade/.test(norm(o.label))) || ops;
    if (r() < 0.04 && !["provincia", "distrito"].includes(n)) return null;
    return r.pick(ops.length ? ops : lista).name;
  }
  if (t === "select_multiple") {
    if (!lista.length) return null;
    let ops = lista;
    if (n === "provincias_actuacao") ops = lista.filter(o => COSTEIRAS.some(cc => norm(o.label).includes(cc)));
    const semOutro = ops.filter(o => !/^outr|^other/.test(o.name));
    return r.some(semOutro.length ? semOutro : ops, 3).map(o => o.name).join(" ");
  }
  if (t === "date") {
    if (n.includes("fim") || n.includes("encer")) return r() < 0.4 ? dataEntre(r, Date.UTC(2023, 0, 1), T1) : null;
    if (ds === "monitoria" && n === "data1") { const ini = a.inicio_projecto ? +new Date(a.inicio_projecto) : T0; return dataEntre(r, Math.max(ini, T0) + 90 * 864e5, T1); }
    return dataEntre(r, T0, T1);
  }
  if (t === "integer" || (t === "calculate" && /^(n_|num_|total_|qtd_)/.test(n))) {
    if (/homens|mulheres|participantes/.test(n)) return r.int(3, 45);
    if (/capacidade|mudas_disp|mudas_distrib|quantidade|total_mudas|total_propag|mudas_replantio/.test(n)) return r.int(200, 25000);
    if (/custo/.test(n)) return r.int(50000, 3500000);
    if (/plantadas|plantas_plantadas/.test(n)) return r.int(30, 180);
    if (/vivas|recrutas|regeneracao|individuos/.test(n)) return r.int(5, 120);
    if (/ramos|n_caule|n_folhas/.test(n)) return r.int(1, 12);
    if (t === "calculate") return null;
    return r.int(0, 60);
  }
  if (t === "decimal") {
    if (/area_total|area_parcela|cobertura/.test(n)) return +(n.includes("parcela") ? 25 + r() * 75 : n.includes("cobertura") ? r() * 100 : 0.5 + r() * 60).toFixed(2);
    if (/taxa|sobreviv|percent/.test(n)) return +(35 + r() * 64).toFixed(1);
    if (/altura/.test(n)) return +(0.2 + r() * 4.5).toFixed(2);
    if (/diam|dap|per_caule/.test(n)) return +(0.5 + r() * 18).toFixed(1);
    if (/folha|af_/.test(n)) return +(4 + r() * 40).toFixed(1);
    if (n === "temp") return +(24 + r() * 8).toFixed(1);
    if (n === "sal") return +(15 + r() * 25).toFixed(1);
    if (n === "ph") return +(6.5 + r() * 1.8).toFixed(2);
    if (n === "od") return +(3 + r() * 5).toFixed(2);
    if (/custo/.test(n)) return +(5 + r() * 60).toFixed(2);
    if (/tempo_anos/.test(n)) return +(0.3 + r() * 6).toFixed(1);
    return +(r() * 50).toFixed(2);
  }
  if (t === "text") {
    if (n.includes("nome_do_projecto")) return `Restauração ${r.pick(PALAVRAS)} de ${r.pick(LUGARES)}`;
    if (n.includes("nome_viveiro")) return `Viveiro ${r.pick(LUGARES)} ${i + 1}`;
    if (n.includes("nome_tapete")) return `Tapete ${r.pick(LUGARES)}`;
    if (n.includes("nome_floresta")) return `Mangal de ${r.pick(LUGARES)}`;
    if (n.includes("nome_comunidade")) return `Comunidade de ${r.pick(LUGARES)}`;
    if (/^nome_|entidade_responsavel|formador/.test(n)) return r.pick(ENTIDADES)[0];
    if (/codigo_parcela/.test(n)) return `Q0${r.int(1, 6)}`;
    return null;
  }
  return null;
}

function calcMonitoria(main, tabs) {
  const parcelas = tabs.parcelas.filter(p => p.pai === main);
  const sob = [];
  let reg = 0;
  for (const p of parcelas) {
    const esp = tabs.especie_q.filter(x => x.pai === p);
    let pl = 0, vv = 0;
    for (const x of esp) {
      x.a.vivas_s = Math.min(x.a.vivas_s ?? 0, x.a.plantadas_s ?? 0);
      x.a.taxa_s = x.a.plantadas_s ? +(100 * x.a.vivas_s / x.a.plantadas_s).toFixed(1) : null;
      x.a.total_vivas_s = (x.a.vivas_s || 0) + (x.a.recrutas_s || 0);
      pl += x.a.plantadas_s || 0; vv += x.a.vivas_s || 0; reg += x.a.recrutas_s || 0;
    }
    p.a.plantas_plantadas = pl; p.a.plantas_vivas = vv;
    p.a.sobrevivencia_parcela = pl ? +(100 * vv / pl).toFixed(1) : null;
    if (p.a.sobrevivencia_parcela !== null) sob.push(p.a.sobrevivencia_parcela);
    const med = tabs.medicoes.filter(m => m.pai === p);
    p.a.altura_media = med.length ? +(med.reduce((s, m) => s + (m.a.altura_p || 0), 0) / med.length).toFixed(2) : null;
    p.a.diametro_medio = med.length ? +(med.reduce((s, m) => s + (m.a.diametro || 0), 0) / med.length).toFixed(1) : null;
  }
  main.a.sobrevivencia_media = sob.length ? +(sob.reduce((a, b) => a + b, 0) / sob.length).toFixed(1) : null;
  main.a.regeneracao_total = reg;
}
