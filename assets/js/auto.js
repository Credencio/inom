// Gera automaticamente blocos de dashboard a partir da estrutura de uma ficha (usado na Gestão e para o dashboard inicial)
const EXCLUIR = /^(provincia|distrito|posto_adm|localidade|codigo_|nome_|id_|tecnico_valido|tec_utilizador|utilizador|tem_|outr|especificar|.*_other$|.*_outr[oa]$|ano_mapeamento|em_area_degradada$)/;
const PRIORIDADE = ["tecnica", "especie", "causa", "nivel", "estado", "ameaca", "tipo", "objectiv", "objetiv", "indicador", "fonte", "metodolog", "desafio", "necessidade", "apoio", "inundacao", "solo", "abundancia", "stress", "intensidade", "visita", "temp_monitoria", "periodicidade", "mecanismo", "protecao", "regeneracao", "condicao", "cobertura", "fauna", "exposicao", "dominancia", "replantio", "origem", "financ"];
const SOMAS = /^(area_total|total_mudas|total_propagulos|num_homens|num_mulheres|capacidade_anual|capacidade_instalada|custo_total_mt|mudas_replantio|participantes_homens|participantes_mulheres|regeneracao_total|cobertura_total|quantidade_material|mudas_disponiveis|mudas_distribuidas|individuos)$/;
const MEDIAS = /^(sobrevivencia_media|sobrevivencia_parcela|taxa_s|altura_p|diametro|tempo_anos|custo_por_muda|area_folha|dap_caule|altura|temp|sal|ph|od|percentagem_aporte)$/;
const ICONES = { area: "mapa", homens: "pessoas", mulheres: "pessoas", custo: "estrela", mudas: "folha", capacidade: "folha", sobrev: "grafico", regenera: "folha", cobertura: "onda" };

const peso = n => { const i = PRIORIDADE.findIndex(p => n.includes(p)); return i < 0 ? 99 : i; };
const curto = s => {
  let t = String(s || "").replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, "").replace(/\s*\(.*?\)\s*/g, " ").replace(/[?:]+$/, "").replace(/\s+/g, " ").trim();
  if (t.length > 6 && t === t.toUpperCase()) t = t.charAt(0) + t.slice(1).toLowerCase();
  return t.length > 70 ? t.slice(0, 68).replace(/\s+\S*$/, "") + "…" : t;
};
const NOME_EN = { entidades: "Organisations", viveiros: "Nurseries", degradadas: "Degraded areas", restauracao: "Restoration", monitoria: "Monitoring", levantamento: "Ecological survey", ervas: "Seagrass" };
const bi = (pt, en) => (en && en !== pt ? { pt, en } : pt);
const lab = c => bi(curto(c.rotulo), c.en ? curto(c.en) : "");
const ptDe = v => (v && typeof v === "object" ? v.pt : v) || "";
const enDe = v => (v && typeof v === "object" ? (v.en || v.pt) : v) || "";
let _n = 0; const id = p => `${p}${(++_n).toString(36)}${Math.random().toString(36).slice(2, 5)}`;

export function blocosFicha(schema, ds, nome) {
  const e = schema.datasets[ds];
  const nPT = ptDe(nome).toLowerCase(), nEN = (enDe(nome) === ptDe(nome) ? (NOME_EN[ds] || nPT) : enDe(nome)).toLowerCase();
  const main = e.tabelas.main.campos;
  const listas = e.listas || {};
  const blocos = [{ id: id("f"), tipo: "filtros", campos: ["provincia", "ano", "entidade"], fixo: true }];
  // indicadores
  const itens = [{ rotulo: bi(`Registos de ${nPT}`, `${nEN[0].toUpperCase()}${nEN.slice(1)} records`), dataset: ds, metrica: "contagem", icone: "doc", destaque: true }];
  for (const [t, def] of Object.entries(e.tabelas)) for (const c of def.campos) {
    const n = c.nome.toLowerCase();
    if (itens.length >= 4) break;
    if (SOMAS.test(n) && ["integer", "decimal", "calculate"].includes(c.tipo)) itens.push({ rotulo: lab(c), dataset: ds, tabela: t, metrica: "soma", campo: c.nome, icone: ICONES[Object.keys(ICONES).find(k => n.includes(k))] || "grafico", sufixo: n.includes("area") ? "ha" : n.includes("custo") ? "MT" : "" });
    else if (MEDIAS.test(n) && itens.length < 4 && /sobrev|taxa/.test(n)) itens.push({ rotulo: bi(curto(c.rotulo) + " (média)", curto(c.en || c.rotulo) + " (mean)"), dataset: ds, tabela: t, metrica: "media", campo: c.nome, icone: "grafico", sufixo: "%", decimais: 1, barraMax: 100,
      faixas: [{ min: 0, rotulo: bi("Baixa", "Low"), cor: "#C8553D" }, { min: 50, rotulo: bi("Moderada", "Moderate"), cor: "#E8A317" }, { min: 75, rotulo: bi("Boa", "Good"), cor: "#1E8A4C" }] });
  }
  if (itens.length < 4) itens.push({ rotulo: bi("Províncias com registos", "Provinces with records"), dataset: ds, metrica: "distintos", campo: "_provincia", icone: "mapa", barraMax: 7, nota: bi("de 7 províncias costeiras", "of 7 coastal provinces") });
  if (itens.length < 4) itens.push({ rotulo: bi("Entidades", "Organisations"), dataset: ds, metrica: "distintos", campo: "_entidade", icone: "pessoas" });
  const CORES_K = ["#2F9E6B", "#1F6F8B", "#8C6BB1", "#D4A017"];
  itens.forEach((it, i) => { if (!it.destaque && !it.cor) it.cor = CORES_K[i % CORES_K.length]; });
  blocos.push({ id: id("n"), tipo: "numeros", colunas: 4, itens: itens.slice(0, 4) });
  // gráficos base
  blocos.push({ id: id("g"), tipo: "grafico", titulo: bi("Registos por província", "Records by province"), dataset: ds, tabela: "main", tipoGrafico: "barrasH", dimensao: "_provincia", metrica: "contagem", altura: 320, largura: "metade" });
  blocos.push({ id: id("g"), tipo: "grafico", titulo: bi("Registos por ano", "Records by year"), dataset: ds, tabela: "main", tipoGrafico: "linhas", dimensao: "_ano", metrica: "contagem", altura: 320, largura: "metade" });
  // perguntas de escolha do registo principal
  const escolhas = main.filter(c => c.lista && !EXCLUIR.test(c.nome.toLowerCase()) && (listas[c.lista] || []).length >= 2 && (listas[c.lista] || []).length <= 30)
    .sort((a, b) => peso(a.nome.toLowerCase()) - peso(b.nome.toLowerCase())).slice(0, 8);
  for (const c of escolhas) {
    const nOp = (listas[c.lista] || []).length, mult = c.tipo === "select_multiple";
    const tipo = mult || nOp > 7 ? "barrasH" : nOp <= 5 ? "anel" : "barras";
    blocos.push({ id: id("g"), tipo: "grafico", titulo: (/^causa/.test(c.nome) ? bi("Causas: " + curto(c.rotulo).toLowerCase(), "Causes: " + curto(c.en || c.rotulo).toLowerCase()) : lab(c)), dataset: ds, tabela: "main", tipoGrafico: tipo, dimensao: c.nome, metrica: "contagem", topN: mult || nOp > 12 ? 12 : 0, ordenar: tipo === "anel" ? "opcoes" : "valor", altura: tipo === "barrasH" ? Math.min(520, 120 + Math.min(nOp, 12) * 28) : 320, largura: "metade", descricao: mult ? bi("Pergunta de escolha múltipla: um registo pode contar em várias barras.", "Multiple-choice question: one record can count in several bars.") : "" });
  }
  // tabelas relacionadas (repetições)
  for (const [t, def] of Object.entries(e.tabelas)) {
    if (t === "main") continue;
    const cat = def.campos.find(c => c.lista && !EXCLUIR.test(c.nome.toLowerCase()));
    if (!cat) continue;
    const numc = def.campos.find(c => ["integer", "decimal"].includes(c.tipo) && (SOMAS.test(c.nome.toLowerCase()) || MEDIAS.test(c.nome.toLowerCase())));
    const media = numc && MEDIAS.test(numc.nome.toLowerCase());
    const E = x => curto(x.en || x.rotulo);
    blocos.push({ id: id("g"), tipo: "grafico", titulo: bi(numc ? `${curto(numc.rotulo)} por ${curto(cat.rotulo).toLowerCase()}` : `${curto(def.rotulo)}: ${curto(cat.rotulo).toLowerCase()}`, numc ? `${E(numc)} by ${E(cat).toLowerCase()}` : `${E(def)}: ${E(cat).toLowerCase()}`),
      descricao: bi(`Tabela «${curto(def.rotulo)}»` + (media ? " · média" : numc ? " · soma" : " · número de linhas"), `Table “${E(def)}”` + (media ? " · mean" : numc ? " · sum" : " · number of rows")), dataset: ds, tabela: t, tipoGrafico: "barrasH", dimensao: cat.nome,
      metrica: numc ? (media ? "media" : "soma") : "contagem", campoMetrica: numc?.nome, topN: 12, altura: 340, largura: "metade" });
  }
  // mapa
  const geo = Object.entries(e.tabelas).filter(([, d]) => d.geometria);
  if (geo.length || e.herda) blocos.push({ id: id("m"), tipo: "mapa", titulo: bi(`Onde estão os registos de ${nPT}`, `Where the ${nEN} records are`), base: "satelite", altura: 460, largura: "inteira",
    camadas: (geo.length ? geo : [["main"]]).slice(0, 2).map(([t]) => ({ dataset: ds, tabela: t })) });
  blocos.push({ id: id("t"), tipo: "tabela", titulo: bi("Registos", "Records"), dataset: ds, tabela: "main", linhasPorPagina: 10, pesquisa: true, descarregar: true, largura: "inteira" });
  // número par de gráficos «metade» lado a lado: o último sozinho ocupa a largura toda
  const metades = blocos.filter(b => b.tipo === "grafico");
  if (metades.length % 2) metades.at(-1).largura = "inteira";
    return blocos;
}

export function visaoGeral(schema, nomes) {
  const dss = Object.keys(schema.datasets).filter(d => d !== "entidades");
  return [
    { id: id("f"), tipo: "filtros", campos: ["provincia", "ano", "entidade"], fixo: true },
    { id: id("n"), tipo: "numeros", colunas: 4, itens: [
      { rotulo: bi("Registos em todas as fichas", "Records in all forms"), dataset: "*", metrica: "contagem", icone: "doc", destaque: true, nota: bi("Viveiros, áreas degradadas, restauração, monitoria, levantamento e ervas marinhas", "Nurseries, degraded areas, restoration, monitoring, survey and seagrass") },
      { rotulo: bi("Áreas de restauração", "Restoration areas"), dataset: "restauracao", metrica: "contagem", icone: "folha", cor: "#2F9E6B" },
      { rotulo: bi("Hectares em restauração", "Hectares under restoration"), dataset: "restauracao", metrica: "soma", campo: "area_total", sufixo: "ha", icone: "mapa", cor: "#1F6F8B" },
      { rotulo: bi("Entidades validadas", "Validated organisations"), dataset: "entidades", metrica: "contagem", filtros: [{ campo: "estado_entidade", op: "=", valor: "validado" }], icone: "pessoas", cor: "#8C6BB1" }] },
    { id: id("g"), tipo: "grafico", titulo: bi("Registos por ficha", "Records by form"), dataset: "*", tipoGrafico: "barras", dimensao: "_dataset", metrica: "contagem", altura: 340, largura: "metade" },
    { id: id("g"), tipo: "grafico", titulo: bi("Registos por província e ficha", "Records by province and form"), dataset: "*", tipoGrafico: "empilhado", dimensao: "_provincia", serie: "_dataset", metrica: "contagem", altura: 340, largura: "metade" },
    { id: id("g"), tipo: "grafico", titulo: bi("Evolução anual dos registos", "Records per year"), dataset: "*", tipoGrafico: "area", dimensao: "_ano", serie: "_dataset", metrica: "contagem", altura: 340, largura: "metade" },
    { id: id("g"), tipo: "grafico", titulo: bi("Entidades com mais registos", "Organisations with most records"), dataset: "*", tipoGrafico: "barrasH", dimensao: "_entidade", metrica: "contagem", topN: 10, altura: 340, largura: "metade" },
    { id: id("m"), tipo: "mapa", titulo: bi("Mapa de todas as fichas", "Map of all forms"), descricao: bi("Clique num polígono para aproximar. Mude o mapa de fundo no canto superior direito.", "Click a polygon to zoom in. Change the basemap in the top-right corner."), base: "satelite", altura: 520, largura: "inteira",
      camadas: dss.map(d => ({ dataset: d, tabela: Object.entries(schema.datasets[d].tabelas).find(([, x]) => x.geometria)?.[0] || "main", titulo: nomes[d] })) }
  ];
}
