// Gera config/portal.json inicial (conteúdo de partida do portal). Uso: node tools/gerar_config.mjs
import fs from "fs";
import { blocosFicha, visaoGeral } from "../assets/js/auto.js";
const schema = JSON.parse(fs.readFileSync(new URL("../data/schema.json", import.meta.url)));
const bi = (pt, en) => ({ pt, en });
const NOMES = { entidades: bi("Entidades", "Organisations"), viveiros: bi("Viveiros", "Nurseries"), degradadas: bi("Áreas degradadas", "Degraded areas"), restauracao: bi("Restauração", "Restoration"), monitoria: bi("Monitoria", "Monitoring"), levantamento: bi("Levantamento ecológico", "Ecological survey"), ervas: bi("Ervas marinhas", "Seagrass") };
const TITULO_EN = { entidades: "Organisation and Staff Registration", viveiros: "Mangrove Nursery Registration", degradadas: "Degraded Mangrove Area Registration", restauracao: "Mangrove Restoration Area Registration", monitoria: "Monitoring of Restoration Areas", levantamento: "Mangrove Ecological Survey", ervas: "Seagrass Registration" };
const TIT = d => bi(schema.datasets[d].titulo, TITULO_EN[d]);
const ICONE = { entidades: "pessoas", viveiros: "folha", degradadas: "info", restauracao: "folha", monitoria: "grafico", levantamento: "procurar", ervas: "onda" };
const WM = f => `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(f)}?width=1800`;
const IMG = { hero: WM("Mozambique_Mangroves.jpg"), mangal: WM("Bruguiera_gymnorrhiza_3_(8349980202).jpg"), ervas: WM("Sanc0209_-_Flickr_-_NOAA_Photo_Library.jpg") };
let n = 0; const id = p => p + (++n).toString(36);
const DESC = {
  entidades: bi("Organizações e técnicos autorizados a recolher dados. Cada registo entra como pendente até ser validado pela gestão do sistema.", "Organisations and staff authorised to collect data. Each registration stays pending until the system managers validate it."),
  viveiros: bi("Viveiros de mangal: localização, capacidade, espécies produzidas e mudas distribuídas.", "Mangrove nurseries: location, capacity, species produced and seedlings distributed."),
  degradadas: bi("Áreas de mangal degradado registadas no terreno: nível de degradação, sinais, causas e espécies.", "Degraded mangrove areas recorded in the field: degradation level, signs, causes and species."),
  restauracao: bi("Projectos de restauração: técnicas, espécies, material vegetal, participantes e financiamento.", "Restoration projects: techniques, species, plant material, participants and funding."),
  monitoria: bi("Visitas de monitoria às áreas restauradas: sobrevivência, crescimento, regeneração, fauna e ameaças.", "Monitoring visits to restored areas: survival, growth, regeneration, fauna and threats."),
  levantamento: bi("Estrutura da floresta em quadrículas: espécies, medições das árvores e regeneração natural.", "Forest structure in plots: species, tree measurements and natural regeneration."),
  ervas: bi("Tapetes de ervas marinhas: espécies, cobertura, dominância, fauna e ameaças.", "Seagrass meadows: species, cover, dominance, fauna and threats.")
};
const ORD = ["restauracao", "monitoria", "viveiros", "degradadas", "levantamento", "ervas", "entidades"];
const FORM_FICHAS = ["entidades", "viveiros", "degradadas", "restauracao", "monitoria", "levantamento", "ervas"];

const cfg = {
  versao: 1,
  site: {
    nome: bi("Monitoria de Mangal e Ervas Marinhas", "Mangrove and Seagrass Monitoring"), subtitulo: bi("Sistema de reporte · Moçambique", "Reporting system · Mozambique"), logo: "assets/img/inom.png", favicon: "assets/img/inom.png",
    idiomaPadrao: "pt", bilingue: true, logoRelatorio: "assets/img/inom.png",
    apoiosTitulo: bi("Desenvolvido com apoio de", "Developed with support from"), apoios: [{ nome: "Likhulu", logo: "assets/img/likhulu.png", link: "" }],
    fonteTitulos: "Fraunces", fonteTexto: "Inter",
    cores: { primaria: "#0F4C3A", secundaria: "#1F6F8B", destaque: "#E07A3F", fundo: "#F7F5EF", texto: "#1B2A26" },
    rodape: bi("Sistema de reporte das fichas de campo de mangal e ervas marinhas. Os dados vêm das fichas Survey123 publicadas no ArcGIS Online.", "Reporting system for the mangrove and seagrass field forms. The data comes from the Survey123 forms published on ArcGIS Online."),
    redes: [{ nome: "ArcGIS Survey123", link: "https://survey123.arcgis.com" }], aviso: ""
  },
  paginas: [
    { id: "sobre", titulo: bi("Sobre", "About"), icone: "casa", abas: [{ id: "inicio", titulo: bi("Sobre", "About"), blocos: [
      { id: id("b"), tipo: "hero", eyebrow: bi("Moçambique · Zona costeira", "Mozambique · Coastal zone"), titulo: bi("Monitoria de mangal e ervas marinhas", "Mangrove and seagrass monitoring"), subtitulo: bi("Um só lugar para ver, analisar e descarregar os dados recolhidos no terreno pelas sete fichas do sistema: viveiros, áreas degradadas, restauração, monitoria, levantamento ecológico, ervas marinhas e entidades.", "One place to view, analyse and download the field data collected with the system's seven forms: nurseries, degraded areas, restoration, monitoring, ecological survey, seagrass and organisations."),
        imagem: IMG.hero, credito: bi("Mangal na ilha da Inhaca · Foto: Valentina Buj (CC BY-SA 2.0)", "Mangroves on Inhaca Island · Photo: Valentina Buj (CC BY-SA 2.0)"), altura: "grande", escurecer: 40,
        botoes: [{ texto: bi("Ver o dashboard", "View the dashboard"), link: "#/dashboard", estilo: "primario" }, { texto: bi("Abrir os formulários", "Open the forms"), link: "#/tecnica/formularios", estilo: "claro" }] },
      { id: id("b"), tipo: "numeros", colunas: 4, fundo: "nenhum", itens: [
        { rotulo: bi("Registos recolhidos", "Records collected"), dataset: "*", metrica: "contagem", icone: "doc", destaque: true, nota: bi("Em todas as fichas de campo", "Across all field forms") },
        { rotulo: bi("Hectares em restauração", "Hectares under restoration"), dataset: "restauracao", metrica: "soma", campo: "area_total", sufixo: "ha", icone: "folha", cor: "#2F9E6B", nota: bi("Área proposta nos projectos", "Area proposed in projects") },
        { rotulo: bi("Viveiros registados", "Registered nurseries"), dataset: "viveiros", metrica: "contagem", icone: "estrela", cor: "#1F6F8B" },
        { rotulo: bi("Entidades validadas", "Validated organisations"), dataset: "entidades", metrica: "contagem", filtros: [{ campo: "estado_entidade", op: "=", valor: "validado" }], icone: "pessoas", cor: "#8C6BB1" }] },
      { id: id("b"), tipo: "texto_imagem", eyebrow: bi("O sistema", "The system"), titulo: bi("Dados do terreno, prontos para decidir", "Field data, ready for decisions"), lado: "direita", imagem: IMG.mangal, legenda: bi("Bruguiera gymnorrhiza, baía de Pemba · Foto: Ton Rulkens (CC BY-SA 2.0)", "Bruguiera gymnorrhiza, Pemba Bay · Photo: Ton Rulkens (CC BY-SA 2.0)"),
        texto: bi("Os técnicos das entidades registadas preenchem as fichas no **Survey123**, com ou sem rede. Os registos chegam ao **ArcGIS Online** e este portal lê-os directamente dos *Feature Services*.\n\nAqui pode acompanhar os indicadores, filtrar por província, ano e entidade, alternar cada gráfico entre gráfico e tabela, e gerar **relatórios em PDF e Excel**.",
          "Staff from registered organisations fill in the forms in **Survey123**, online or offline. The records reach **ArcGIS Online** and this portal reads them directly from the *Feature Services*.\n\nHere you can follow the indicators, filter by province, year and organisation, switch each chart between chart and table, and create **PDF and Excel reports**."),
        botoes: [{ texto: bi("Explorar os dados", "Explore the data"), link: "#/dashboard", estilo: "contorno" }] },
      { id: id("b"), tipo: "cartoes", eyebrow: bi("Como funciona", "How it works"), titulo: bi("Do terreno ao relatório em quatro passos", "From the field to the report in four steps"), colunas: 4, fundo: "suave", itens: [
        { icone: "telemovel", titulo: bi("Recolha", "Collection"), texto: bi("Os técnicos validados abrem as fichas na aplicação Survey123 com o seu código.", "Validated staff open the forms in the Survey123 app with their code.") },
        { icone: "nuvem", titulo: bi("Sincronização", "Sync"), texto: bi("Os registos são enviados para as camadas do ArcGIS Online.", "Records are sent to the ArcGIS Online layers.") },
        { icone: "grafico", titulo: bi("Análise", "Analysis"), texto: bi("O dashboard calcula indicadores, gráficos e mapas com os dados mais recentes.", "The dashboard computes indicators, charts and maps from the latest data.") },
        { icone: "pdf", titulo: bi("Relatórios", "Reports"), texto: bi("Relatórios em PDF e Excel, com análise ou com os dados completos.", "PDF and Excel reports, analysed or with the complete data.") }] },
      { id: id("b"), tipo: "cartoes", eyebrow: bi("As fichas", "The forms"), titulo: bi("Sete fichas, um sistema", "Seven forms, one system"), colunas: 3, itens: ORD.map(d => ({ icone: ICONE[d], titulo: NOMES[d], texto: DESC[d], link: `#/dashboard/${d}`, textoLink: bi("Ver no dashboard", "See in the dashboard") })) },
      { id: id("b"), tipo: "texto_imagem", eyebrow: bi("Ervas marinhas", "Seagrass"), titulo: bi("Também debaixo de água", "Under water too"), lado: "esquerda", imagem: IMG.ervas, legenda: bi("Pradaria de ervas marinhas · Foto: Heather Dine, NOAA (domínio público)", "Seagrass meadow · Photo: Heather Dine, NOAA (public domain)"),
        texto: bi("Os tapetes de ervas marinhas protegem a costa, abrigam peixes e crustáceos e guardam carbono. A ficha de ervas marinhas regista as espécies, a cobertura, a dominância, a fauna e as ameaças de cada tapete.", "Seagrass meadows protect the coast, shelter fish and crustaceans and store carbon. The seagrass form records the species, cover, dominance, fauna and threats of each meadow.") },
      { id: id("b"), tipo: "botoes", fundo: "escuro", titulo: bi("Precisa de um relatório?", "Need a report?"), texto: bi("Escolha as fichas e os filtros e descarregue o relatório em PDF ou Excel.", "Choose the forms and filters and download the report as PDF or Excel."), botoes: [{ texto: bi("Gerar relatório", "Create a report"), link: "#/dashboard/relatorios", estilo: "primario" }, { texto: bi("Documentos", "Documents"), link: "#/documentos", estilo: "claro" }] }
    ] }] },
    { id: "dashboard", titulo: "Dashboard", icone: "grafico", descricao: bi("Indicadores, gráficos e mapas das sete fichas. Use os filtros para escolher a província, o ano ou a entidade; cada gráfico pode ver-se como tabela e exportar-se em JPG.", "Indicators, charts and maps for the seven forms. Use the filters to choose the province, year or organisation; every chart can be shown as a table and exported as JPG."),
      abas: [
        { id: "visao", titulo: bi("Visão geral", "Overview"), icone: "casa", blocos: visaoGeral(schema, NOMES) },
        ...ORD.map(d => ({ id: d, titulo: NOMES[d], icone: ICONE[d], texto: DESC[d], blocos: blocosFicha(schema, d, NOMES[d]) })),
        { id: "relatorios", titulo: bi("Relatórios", "Reports"), icone: "pdf", blocos: [
          { id: id("f"), tipo: "filtros", campos: ["provincia", "ano", "entidade"], fixo: true },
          { id: id("r"), tipo: "relatorios", titulo: bi("Gerar relatórios", "Create reports"), intro: bi("O **relatório analisado** junta os indicadores e todos os gráficos do dashboard, cada um com a sua tabela. Os **dados completos** trazem todos os registos das fichas escolhidas, incluindo as tabelas relacionadas (repetições). Os dados pessoais dos técnicos nunca são incluídos.", "The **analysed report** brings together the indicators and every dashboard chart, each with its table. The **complete data** includes every record of the chosen forms, with their related tables (repeats). Staff personal data is never included."), tituloRelatorio: bi("Relatório de monitoria de mangal e ervas marinhas", "Mangrove and seagrass monitoring report") }] }
      ] },
    { id: "documentos", titulo: bi("Documentos", "Documents"), icone: "doc", descricao: bi("Fichas de campo, manuais, relatórios e outros documentos do sistema.", "Field forms, manuals, reports and other system documents."), abas: [{ id: "lista", titulo: bi("Documentos", "Documents"), blocos: [
      { id: id("fd"), tipo: "formularios", titulo: bi("Fichas de campo", "Field forms"), intro: bi("Abra cada ficha directamente no aplicativo de campo **ArcGIS Survey123**. No computador, use o código QR com o telemóvel.", "Open each form directly in the **ArcGIS Survey123** field app. On a computer, scan the QR code with your phone."), qr: true,
        itens: FORM_FICHAS.map(d => ({ titulo: TIT(d), descricao: DESC[d], link: "https://survey123.arcgis.app/?itemID=c756eca5487f4d1dbafb60c4b483d3c7", web: true, icone: ICONE[d], etiqueta: NOMES[d] })) },
      { id: id("d"), tipo: "documentos", titulo: bi("Outros documentos", "Other documents"), pesquisa: true, itens: [] },
      { id: id("p"), tipo: "perguntas", titulo: bi("Perguntas frequentes", "Frequently asked questions"), itens: [
        { pergunta: bi("De onde vêm os dados do portal?", "Where does the portal data come from?"), resposta: bi("Das camadas (Feature Services) que o Survey123 cria no ArcGIS Online, uma por ficha. Enquanto uma ficha não estiver ligada, o portal mostra dados de demonstração.", "From the layers (Feature Services) that Survey123 creates on ArcGIS Online, one per form. Until a form is connected, the portal shows demo data.") },
        { pergunta: bi("Com que frequência os dados são actualizados?", "How often is the data updated?"), resposta: bi("Sempre que a página é aberta, o portal lê os registos mais recentes de cada camada.", "Every time the page is opened, the portal reads the latest records from each layer.") },
        { pergunta: bi("Os relatórios incluem dados pessoais?", "Do the reports include personal data?"), resposta: bi("Não. Nomes, telefones, e-mails e utilizadores dos técnicos ficam de fora das tabelas e dos descarregamentos.", "No. Staff names, phone numbers, emails and user names are left out of tables and downloads.") }] }
    ] }] },
    { id: "tecnica", titulo: bi("Área técnica", "Technical area"), icone: "ferramenta", descricao: bi("Formulários de campo, validação das entidades e dos técnicos, e estado das fontes de dados.", "Field forms, validation of organisations and staff, and status of the data sources."), abas: [
      { id: "formularios", titulo: bi("Formulários", "Forms"), icone: "telemovel", blocos: [
        { id: id("c"), tipo: "cartoes", colunas: 3, fundo: "suave", titulo: bi("Antes de começar", "Before you start"), itens: [
          { icone: "baixar", titulo: bi("1. Instale a aplicação", "1. Install the app"), texto: bi("Instale a **ArcGIS Survey123** no telemóvel ou tablet (Google Play ou App Store) e entre com a sua conta ArcGIS.", "Install **ArcGIS Survey123** on your phone or tablet (Google Play or App Store) and sign in with your ArcGIS account."), link: "https://www.esri.com/en-us/arcgis/products/arcgis-survey123/resources", textoLink: bi("Descarregar", "Download") },
          { icone: "escudo", titulo: bi("2. Tenha o seu código", "2. Have your code ready"), texto: bi("As fichas pedem o seu **código de técnico** (ex.: ENT-001-T01). Só técnicos de entidades validadas podem avançar.", "The forms ask for your **staff code** (e.g. ENT-001-T01). Only staff of validated organisations can continue.") },
          { icone: "telemovel", titulo: bi("3. Abra a ficha", "3. Open the form"), texto: bi("Toque em **Abrir no Survey123**. No computador, use o código QR ou abra no navegador.", "Tap **Open in Survey123**. On a computer, use the QR code or open it in the browser.") }] },
        { id: id("f"), tipo: "formularios", titulo: bi("Fichas de campo", "Field forms"), intro: bi("Cada ficha abre directamente na aplicação Survey123. Sem rede, os registos ficam na caixa de saída e são enviados quando houver ligação.", "Each form opens directly in the Survey123 app. Without network, records stay in the outbox and are sent when there is a connection."), qr: true,
          itens: FORM_FICHAS.map(d => ({ titulo: TIT(d), descricao: DESC[d], link: "https://survey123.arcgis.app/?itemID=c756eca5487f4d1dbafb60c4b483d3c7", web: true, icone: ICONE[d], etiqueta: NOMES[d] })) }] },
      { id: "validacao", titulo: bi("Validação", "Validation"), icone: "escudo", blocos: [
        { id: id("t"), tipo: "texto", titulo: bi("Validação das entidades e dos técnicos", "Validation of organisations and staff"), texto: bi("Os registos de entidades e técnicos entram como **pendentes**. A equipa de gestão confirma os dados e muda o estado para **validado**, **rejeitado** ou **suspenso**. Depois da validação, o notebook atribui os códigos e as fichas passam a aceitar os técnicos.\n\nA aplicação abaixo exige entrar com uma conta ArcGIS com permissão de gestão.", "Organisation and staff registrations arrive as **pending**. The management team checks the data and changes the status to **validated**, **rejected** or **suspended**. After validation, the notebook assigns the codes and the forms start accepting the staff.\n\nThe app below requires signing in with an ArcGIS account that has management rights.") },
        { id: id("i"), tipo: "incorporar", titulo: bi("Aplicação de validação", "Validation app"), url: "", altura: 820, botaoAbrir: true, aviso: bi("Ainda não foi colocado o endereço da aplicação de validação. Na Gestão › Páginas › Área técnica › Validação, cole o link do ArcGIS Experience Builder.", "The validation app address has not been set yet. In Management › Pages › Technical area › Validation, paste the ArcGIS Experience Builder link.") }] },
      { id: "fontes", titulo: bi("Fontes de dados", "Data sources"), icone: "nuvem", blocos: [
        { id: id("e"), tipo: "estado_dados", titulo: bi("Ligação das fichas", "Form connections"), intro: bi("Estado da ligação de cada ficha ao seu Feature Service. As ligações configuram-se na Gestão › Fontes de dados.", "Connection status of each form to its Feature Service. Connections are set in Management › Data sources.") }] }
    ] },
    { id: "contacto", titulo: bi("Contacto", "Contact"), icone: "mail", semCabecalho: true, abas: [{ id: "contacto", titulo: bi("Contacto", "Contact"), blocos: [
      { id: id("k"), tipo: "contacto", eyebrow: bi("Contacto", "Contact"), titulo: bi("Vamos proteger o mangal e as ervas marinhas *em conjunto.*", "Let's protect mangroves and seagrass *together.*"),
        intro: bi("Sistema de reporte das fichas de campo de mangal e ervas marinhas. Escreva-nos com dúvidas sobre as fichas, o registo de entidades, os códigos de técnico ou os dados.", "Reporting system for the mangrove and seagrass field forms. Write to us with questions about the forms, organisation registration, staff codes or the data."),
        imagem: IMG.hero, credito: bi("Foto: Valentina Buj (CC BY-SA 2.0)", "Photo: Valentina Buj (CC BY-SA 2.0)"), escurecer: 55,
        logos: [{ imagem: "assets/img/inom.png", nome: "InOM" }],
        email: "", telefone: "", morada: bi("Maputo, Moçambique", "Maputo, Mozambique"), horario: "",
        formulario: true, endpoint: "", botao: bi("Enviar mensagem", "Send message"),
        areas: [{ texto: bi("Sugestão de melhoria", "Suggestion for improvement") }, { texto: bi("Dúvida sobre as fichas", "Question about the forms") }, { texto: bi("Registo de entidade ou técnico", "Organisation or staff registration") }, { texto: bi("Dados e relatórios", "Data and reports") }, { texto: bi("Outro assunto", "Other") }],
        pessoas: [] }] }] }
  ],
  dados: { demo: true, privados: [], fontes: Object.fromEntries(Object.keys(NOMES).map(d => [d, { nome: NOMES[d], url: "", tabelas: {}, cor: "" }])) },
  github: { owner: "", repo: "", branch: "main" }
};
fs.writeFileSync(new URL("../config/portal.json", import.meta.url), JSON.stringify(cfg, null, 1));
const tot = cfg.paginas.flatMap(p => p.abas.flatMap(a => a.blocos)).length;
console.log("config/portal.json:", cfg.paginas.length, "páginas,", tot, "blocos");
