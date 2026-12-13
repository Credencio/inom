// Idioma (PT/EN). Os textos do código traduzem-se aqui; os textos do conteúdo têm a forma {pt, en} na configuração.
const CH = "portal_idioma";
let lang = "pt";
export const IDIOMAS = { pt: "Português", en: "English" };
export const getLang = () => lang;
export function setLang(l) { lang = l === "en" ? "en" : "pt"; try { localStorage.setItem(CH, lang); } catch { /* */ } document.documentElement.lang = lang; }
export function iniciarLang(padrao = "pt") {
  let l = null; try { l = localStorage.getItem(CH); } catch { /* */ }
  const url = new URLSearchParams(location.search).get("lang");
  setLang(url || l || padrao || "pt");
}

/** Texto do conteúdo: aceita "texto" ou {pt:"…", en:"…"} */
export function tr(v, l = lang) {
  if (v === null || v === undefined) return "";
  if (typeof v === "object" && !Array.isArray(v) && ("pt" in v || "en" in v)) return (v[l] || v.pt || v.en || "");
  return v;
}
const ehBilingue = v => v && typeof v === "object" && !Array.isArray(v) && Object.keys(v).length && Object.keys(v).every(k => k === "pt" || k === "en");
/** Cópia de um objeto com todos os textos {pt,en} resolvidos no idioma actual */
export function loc(o, l = lang) {
  if (ehBilingue(o)) return tr(o, l);
  if (Array.isArray(o)) return o.map(x => loc(x, l));
  if (o && typeof o === "object") { const r = {}; for (const [k, v] of Object.entries(o)) r[k] = loc(v, l); return r; }
  return o;
}

/** Textos fixos do portal (a chave é o texto em português) */
const EN = {
  "Saltar para o conteúdo": "Skip to content", "Páginas": "Pages", "Ligações": "Links", "Menu": "Menu", "Voltar ao topo": "Back to top", "Gestão do portal": "Portal management", "Gestão": "Management",
  "Está a ver um rascunho que ainda não foi publicado.": "You are viewing an unpublished draft.", "Publicar": "Publish", "Descartar": "Discard",
  "Ainda não há páginas. Abra a Gestão para criar a primeira.": "There are no pages yet. Open Management to create the first one.",
  "Aberto como ficheiro local: para ver os dados reais e publicar, use o site no GitHub Pages.": "Opened as a local file: to see the real data and publish, use the site on GitHub Pages.",
  "Sem ligação à internet: os gráficos aparecem como tabelas e os mapas não carregam.": "No internet connection: charts are shown as tables and maps do not load.",
  "Erro ao carregar os dados: ": "Error loading data: ", "Desenvolvido com apoio de": "Developed with support from",
  // filtros
  "Filtrar": "Filter", "Província": "Province", "Distrito": "District", "Ano": "Year", "Entidade": "Organisation", "Mês": "Month", "Ficha": "Form",
  "Todos": "All", "escolhidos": "selected", "Sem valores": "No values", "Limpar": "Clear", "Copiar link": "Copy link", "Link copiado. Quem o abrir vê a página com estes filtros.": "Link copied. Anyone who opens it sees this page with these filters.", "Copie este link:": "Copy this link:", "Copia um link que abre esta página já com estes filtros": "Copies a link that opens this page with these filters", "Dados de demonstração": "Demo data",
  "Ainda não há Feature Services ligados na Gestão": "No Feature Services are connected in Management yet",
  // gráficos e tabelas
  "Sem dados para mostrar com os filtros actuais.": "No data to show with the current filters.", "registos": "records", "Registos": "Records", "valores em %": "values in %",
  "Mostrar como tabela": "Show as table", "Mostrar como gráfico": "Show as chart", "Alternar gráfico e tabela": "Toggle chart and table", "Exportar imagem JPG": "Export JPG image",
  "Descarregar os dados do gráfico (Excel)": "Download chart data (Excel)", "Não foi possível gerar a imagem.": "Could not create the image.", "Procurar…": "Search…", "Sem registos.": "No records.",
  "Anterior": "Previous", "Seguinte": "Next", "Sem resposta": "No answer", "Outros": "Others", "Total": "Total", "Registo principal": "Main record",
  "O mapa não carregou (sem ligação à biblioteca Leaflet).": "The map did not load (Leaflet library unavailable).", "Satélite": "Satellite", "Ruas": "Streets", "Cinzento claro": "Light grey", "Topográfico": "Topographic",
  "Província (portal)": "Province (portal)", "Ano (portal)": "Year (portal)", "Tipo de geometria": "Geometry type", "Longitude": "Longitude", "Latitude": "Latitude",
  "Linha de base": "Baseline", "Clique para filtrar o dashboard": "Click to filter the dashboard", "Retirar este filtro": "Remove this filter",
  // blocos
  "Este bloco não pôde ser desenhado: ": "This block could not be drawn: ", "Tipo de bloco desconhecido: ": "Unknown block type: ", "Saber mais": "Learn more",
  "Abrir numa nova janela": "Open in a new window", "Página incorporada": "Embedded page",
  "Ainda não foi colocado o endereço desta página. Na Gestão, cole o link da aplicação (por exemplo, do ArcGIS Experience Builder).": "The address of this page has not been set yet. In Management, paste the app link (for example, from ArcGIS Experience Builder).",
  "Dados de demonstração.": "Demo data.", "Ligado ao Feature Service": "Connected to the Feature Service", "Erro na ligação": "Connection error", "Sem ligação": "Not connected", "A carregar": "Loading",
  "Estado": "Status", "Fonte": "Source", "Todas": "All", "Documento": "Document", "Ficheiro": "File", "Ligação": "Link", "Imagem": "Image",
  "Nenhum documento corresponde à pesquisa.": "No document matches your search.", "Ainda não há documentos. Acrescente-os na Gestão.": "There are no documents yet. Add them in Management.",
  "Procurar documentos…": "Search documents…", "Formulário": "Form", "Abrir na aplicação": "Open in the app", "No navegador": "In the browser", "QR": "QR",
  "Aponte a câmara do telemóvel para abrir na aplicação Survey123": "Point your phone camera here to open it in the Survey123 app",
  "Ainda sem link do formulário (a acrescentar na Gestão).": "No form link yet (to be added in Management).", "Abrir no Survey123": "Open in Survey123",
  "Morada": "Address", "Telefone": "Phone", "E-mail": "Email", "Horário": "Opening hours", "Nome": "Name", "Assunto": "Subject", "Mensagem": "Message", "Enviar mensagem": "Send message",
  "Mensagem enviada. Obrigado!": "Message sent. Thank you!", "Não foi possível enviar. Tente pelo e-mail indicado.": "Could not send. Please use the email address shown.",
  "Contacto pelo portal": "Contact via the portal", "Organização": "Organisation", "O seu nome": "Your name", "Instituição / empresa": "Institution / company", "nome@exemplo.com": "name@example.com", "Área de interesse": "Area of interest", "Conte-nos um pouco sobre a sua sugestão ou dúvida…": "Tell us a little about your suggestion or question…", "Será aberto o seu programa de e-mail, com a mensagem preenchida.": "Your email program will open with the message filled in.", "Falta configurar o e-mail de destino na Gestão.": "The destination email has not been set in Management.", "Fechar": "Close",
  // relatórios
  "1. Fichas a incluir": "1. Forms to include", "2. Filtros e idioma": "2. Filters and language", "Os relatórios usam os filtros escolhidos no topo do dashboard. Agora: ": "Reports use the filters chosen at the top of the dashboard. Now: ",
  "Escrever as respostas por extenso (rótulos), em vez dos códigos": "Write answers in full (labels) instead of codes", "Idioma do relatório": "Report language",
  "Relatório analisado (PDF)": "Analysed report (PDF)", "Capa, resumo, indicadores e todos os gráficos do dashboard, cada um com a sua tabela.": "Cover, summary, indicators and every dashboard chart, each with its table.",
  "Relatório analisado (Excel)": "Analysed report (Excel)", "Uma folha de resumo, os indicadores e uma folha por gráfico, com os valores calculados.": "A summary sheet, the indicators and one sheet per chart with the calculated values.",
  "Dados completos": "Complete data", "Todos os registos de cada ficha e das suas tabelas relacionadas, sem dados pessoais.": "Every record of each form and its related tables, without personal data.",
  "Escolha pelo menos uma ficha.": "Choose at least one form.", "A preparar": "Preparing", "pronto.": "ready.", "Não foi possível gerar: ": "Could not generate: ",
  "Sem filtros (todos os registos)": "No filters (all records)", "Portal": "Portal", "Relatório": "Report", "Gerado em": "Generated on", "Filtros": "Filters", "Fichas": "Forms",
  "ATENÇÃO": "WARNING", "Contém dados fictícios de demonstração (fichas ainda sem Feature Service).": "Contains fictitious demo data (forms not yet connected to a Feature Service).",
  "Leia-me": "Read me", "Resumo": "Summary", "Província(s)": "Province(s)", "Primeiro ano": "First year", "Último ano": "Last year", "Indicadores": "Indicators",
  "Secção": "Section", "Grupo": "Group", "Indicador": "Indicator", "Valor": "Value", "Gráfico": "Chart", "Folha": "Sheet", "Tabela": "Table", "Linhas": "Rows",
  "Resumo por ficha": "Summary by form", "Anos": "Years", "Contém dados fictícios de demonstração.": "Contains fictitious demo data.", "Gerado em ": "Generated on ",
  "a biblioteca de Excel não carregou (verifique a ligação à internet)": "the Excel library did not load (check your internet connection)",
  "a biblioteca de PDF não carregou (verifique a ligação à internet)": "the PDF library did not load (check your internet connection)", "a biblioteca ZIP não carregou": "the ZIP library did not load",
  "Relatório de monitoria": "Monitoring report", "Dados completos ": "Complete data ",
  // meses
  "jan": "Jan", "fev": "Feb", "mar": "Mar", "abr": "Apr", "mai": "May", "jun": "Jun", "jul": "Jul", "ago": "Aug", "set": "Sep", "out": "Oct", "nov": "Nov", "dez": "Dec"
};
export function t(pt) { return lang === "en" ? (EN[pt] ?? pt) : pt; }
export const localeNum = () => (lang === "en" ? "en-GB" : "pt-PT");
