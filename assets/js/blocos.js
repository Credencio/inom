// Blocos de conteúdo: cada página é feita de blocos. Aqui está como cada bloco se desenha e que campos a Gestão mostra.
import { S, DATASETS, nomeDs } from "./estado.js";
import { h, icone, md, esc, toast, fmtData, norm } from "./util.js";
import { renderGrafico, renderNumeros, renderMapa, renderTabelaDados, TIPOS_GRAFICO, PALETAS } from "./graficos.js";
import { algumDemo } from "./dados.js";
import { t, loc, tr } from "./i18n.js";

export const imgURL = u => (u && S.pendentes[u] ? S.pendentes[u].url : u) || "";
const WM = f => `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(f)}?width=1800`;
export const IMAGENS = [
  { url: WM("Mozambique_Mangroves.jpg"), nome: "Mangal na ilha da Inhaca", credito: "Foto: Valentina Buj (CC BY-SA 2.0)" },
  { url: WM("Bruguiera_gymnorrhiza_3_(8349980202).jpg"), nome: "Bruguiera gymnorrhiza, baía de Pemba", credito: "Foto: Ton Rulkens (CC BY-SA 2.0)" },
  { url: WM("Sanc0209_-_Flickr_-_NOAA_Photo_Library.jpg"), nome: "Pradaria de ervas marinhas", credito: "Foto: Heather Dine, NOAA (domínio público)" }
];

const LARGURAS = { inteira: "Largura inteira", "dois-tercos": "Dois terços", metade: "Metade", terco: "Um terço" };
const FUNDOS = { nenhum: "Sem fundo", cartao: "Cartão branco", suave: "Cor suave", escuro: "Cor principal (escuro)" };
const COMUNS = [
  { k: "largura", rotulo: "Largura do bloco", tipo: "select", opcoes: LARGURAS },
  { k: "fundo", rotulo: "Fundo", tipo: "select", opcoes: FUNDOS },
  { k: "ancora", rotulo: "Âncora (para ligações #)", tipo: "texto", mono: true, ajuda: "Opcional. Ex.: equipa" },
  { k: "oculto", rotulo: "Esconder este bloco", tipo: "bool" }
];
const METRICAS = { contagem: "Número de registos", soma: "Soma de um campo", media: "Média de um campo", max: "Máximo", min: "Mínimo", distintos: "Valores distintos" };
const ITEM_FILTRO = [{ k: "campo", rotulo: "Campo", tipo: "campo" }, { k: "op", rotulo: "Condição", tipo: "select", opcoes: { "=": "é igual a", "!=": "é diferente de", ">": "maior que", "<": "menor que", "contém": "contém", preenchido: "está preenchido", vazio: "está vazio" } }, { k: "valor", rotulo: "Valor", tipo: "valor" }];
const BOTAO = [{ k: "texto", rotulo: "Texto", tipo: "texto" }, { k: "link", rotulo: "Ligação", tipo: "url", ajuda: "#/dashboard, uma página da web, ou um documento" }, { k: "estilo", rotulo: "Estilo", tipo: "select", opcoes: { primario: "Cheio", contorno: "Contorno", claro: "Claro" } }];

export const BLOCOS = {
  hero: { nome: "Capa com imagem", icone: "imagem", desc: "Título grande sobre uma imagem de fundo",
    campos: [{ k: "titulo", rotulo: "Título", tipo: "texto" }, { k: "subtitulo", rotulo: "Texto", tipo: "md" }, { k: "eyebrow", rotulo: "Etiqueta acima do título", tipo: "texto" },
      { k: "imagem", rotulo: "Imagem de fundo", tipo: "imagem" }, { k: "credito", rotulo: "Crédito da imagem", tipo: "texto" },
      { k: "altura", rotulo: "Altura", tipo: "select", opcoes: { media: "Média", grande: "Grande", ecra: "Ecrã inteiro", pequena: "Pequena" } },
      { k: "alinhar", rotulo: "Alinhamento", tipo: "select", opcoes: { esquerda: "Esquerda", centro: "Centro" } },
      { k: "escurecer", rotulo: "Escurecer a imagem (%)", tipo: "numero", min: 0, max: 90 },
      { k: "botoes", rotulo: "Botões", tipo: "lista", item: BOTAO, novo: () => ({ texto: "Ver o dashboard", link: "#/dashboard", estilo: "primario" }) }],
    novo: () => ({ titulo: "Título", subtitulo: "", imagem: IMAGENS[0].url, altura: "media", escurecer: 45, botoes: [] }) },
  texto: { nome: "Texto", icone: "doc", desc: "Título e texto formatado",
    campos: [{ k: "titulo", rotulo: "Título", tipo: "texto" }, { k: "eyebrow", rotulo: "Etiqueta", tipo: "texto" }, { k: "texto", rotulo: "Texto", tipo: "md" },
      { k: "colunas", rotulo: "Colunas de texto", tipo: "select", opcoes: { 1: "Uma", 2: "Duas" } }, { k: "alinhar", rotulo: "Alinhamento", tipo: "select", opcoes: { esquerda: "Esquerda", centro: "Centro" } }],
    novo: () => ({ titulo: "Novo título", texto: "Escreva aqui o texto." }) },
  texto_imagem: { nome: "Texto com imagem", icone: "imagem", desc: "Texto ao lado de uma imagem",
    campos: [{ k: "titulo", rotulo: "Título", tipo: "texto" }, { k: "eyebrow", rotulo: "Etiqueta", tipo: "texto" }, { k: "texto", rotulo: "Texto", tipo: "md" },
      { k: "imagem", rotulo: "Imagem", tipo: "imagem" }, { k: "legenda", rotulo: "Legenda da imagem", tipo: "texto" },
      { k: "lado", rotulo: "Imagem do lado", tipo: "select", opcoes: { direita: "Direito", esquerda: "Esquerdo" } },
      { k: "botoes", rotulo: "Botões", tipo: "lista", item: BOTAO, novo: () => ({ texto: "Saber mais", link: "#/", estilo: "contorno" }) }],
    novo: () => ({ titulo: "Título", texto: "Texto.", imagem: IMAGENS[1].url, lado: "direita" }) },
  imagem: { nome: "Imagem", icone: "imagem", desc: "Uma imagem com legenda",
    campos: [{ k: "imagem", rotulo: "Imagem", tipo: "imagem" }, { k: "legenda", rotulo: "Legenda", tipo: "texto" }, { k: "link", rotulo: "Ligação ao clicar", tipo: "url" },
      { k: "altura", rotulo: "Altura (px, vazio = automática)", tipo: "numero" }, { k: "ajuste", rotulo: "Ajuste", tipo: "select", opcoes: { cobrir: "Preencher (corta)", conter: "Mostrar inteira" } }],
    novo: () => ({ imagem: IMAGENS[2].url, legenda: "", ajuste: "cobrir", altura: 420 }) },
  galeria: { nome: "Galeria de imagens", icone: "imagem", desc: "Várias imagens em grelha, ampliáveis",
    campos: [{ k: "titulo", rotulo: "Título", tipo: "texto" }, { k: "colunas", rotulo: "Colunas", tipo: "numero", min: 2, max: 5 },
      { k: "imagens", rotulo: "Imagens", tipo: "lista", item: [{ k: "imagem", rotulo: "Imagem", tipo: "imagem" }, { k: "legenda", rotulo: "Legenda", tipo: "texto" }], novo: () => ({ imagem: IMAGENS[0].url, legenda: "" }) }],
    novo: () => ({ titulo: "Galeria", colunas: 3, imagens: IMAGENS.map(i => ({ imagem: i.url, legenda: i.nome })) }) },
  cartoes: { nome: "Cartões", icone: "tabela", desc: "Grelha de cartões com ícone, imagem, texto e ligação",
    campos: [{ k: "titulo", rotulo: "Título", tipo: "texto" }, { k: "eyebrow", rotulo: "Etiqueta", tipo: "texto" }, { k: "intro", rotulo: "Introdução", tipo: "md" }, { k: "colunas", rotulo: "Colunas", tipo: "numero", min: 1, max: 4 },
      { k: "itens", rotulo: "Cartões", tipo: "lista", item: [{ k: "icone", rotulo: "Ícone", tipo: "icone" }, { k: "imagem", rotulo: "Imagem (opcional)", tipo: "imagem" }, { k: "titulo", rotulo: "Título", tipo: "texto" }, { k: "texto", rotulo: "Texto", tipo: "md" }, { k: "link", rotulo: "Ligação", tipo: "url" }, { k: "textoLink", rotulo: "Texto da ligação", tipo: "texto" }],
        novo: () => ({ icone: "folha", titulo: "Novo cartão", texto: "Texto do cartão." }) }],
    novo: () => ({ titulo: "Cartões", colunas: 3, itens: [{ icone: "folha", titulo: "Cartão", texto: "Texto." }] }) },
  numeros: { nome: "Indicadores (números)", icone: "estrela", desc: "Números grandes calculados a partir dos dados, ou fixos",
    campos: [{ k: "titulo", rotulo: "Título", tipo: "texto" }, { k: "colunas", rotulo: "Máximo por linha", tipo: "numero", min: 1, max: 6 },
      { k: "itens", rotulo: "Indicadores", tipo: "lista", item: [{ k: "rotulo", rotulo: "Rótulo", tipo: "texto" }, { k: "icone", rotulo: "Ícone", tipo: "icone" },
        { k: "dataset", rotulo: "Ficha", tipo: "dataset", todas: true }, { k: "tabela", rotulo: "Tabela", tipo: "tabela" },
        { k: "metrica", rotulo: "Cálculo", tipo: "select", opcoes: METRICAS }, { k: "campo", rotulo: "Campo (para soma, média…)", tipo: "campo", numerico: true },
        { k: "filtros", rotulo: "Só os registos em que…", tipo: "lista", item: ITEM_FILTRO, novo: () => ({ campo: "", op: "=", valor: "" }) },
        { k: "valorFixo", rotulo: "Ou valor fixo (ignora o cálculo)", tipo: "numero" }, { k: "decimais", rotulo: "Casas decimais", tipo: "numero", min: 0, max: 3 },
        { k: "prefixo", rotulo: "Antes do número", tipo: "texto" }, { k: "sufixo", rotulo: "Depois do número", tipo: "texto" }, { k: "nota", rotulo: "Nota pequena por baixo", tipo: "texto" },
        { k: "destaque", rotulo: "Cartão em destaque (fundo escuro)", tipo: "bool" }, { k: "cor", rotulo: "Cor (ponto e barra)", tipo: "cor" },
        { k: "barraMax", rotulo: "Barra de progresso: valor máximo (vazio = sem barra)", tipo: "numero" },
        { k: "faixas", rotulo: "Classificação (etiqueta colorida conforme o valor)", tipo: "lista", item: [{ k: "min", rotulo: "A partir de (valor)", tipo: "numero" }, { k: "rotulo", rotulo: "Etiqueta", tipo: "texto" }, { k: "cor", rotulo: "Cor", tipo: "cor" }], novo: () => ({ min: 0, rotulo: { pt: "Moderado", en: "Moderate" }, cor: "#E8A317" }) },
        { k: "referencia", rotulo: "Valor de referência para comparar (ex.: linha de base)", tipo: "numero" }, { k: "rotuloReferencia", rotulo: "Nome da referência (ex.: Linha de base 2024)", tipo: "texto" },
        { k: "melhor", rotulo: "Melhor quando o valor é", tipo: "select", opcoes: { maior: "Maior (subir é bom)", menor: "Menor (descer é bom)" } }],
        novo: () => ({ rotulo: "Registos", dataset: "*", metrica: "contagem", icone: "grafico" }) }],
    novo: () => ({ colunas: 4, itens: [{ rotulo: "Registos", dataset: "*", metrica: "contagem", icone: "grafico" }] }) },
  grafico: { nome: "Gráfico", icone: "grafico", desc: "Gráfico dos dados, que também se vê como tabela e se exporta em JPG",
    campos: [{ k: "titulo", rotulo: "Título", tipo: "texto" }, { k: "descricao", rotulo: "Descrição", tipo: "texto" },
      { k: "dataset", rotulo: "Ficha", tipo: "dataset", todas: true }, { k: "tabela", rotulo: "Tabela", tipo: "tabela" },
      { k: "tipoGrafico", rotulo: "Tipo de gráfico", tipo: "select", opcoes: TIPOS_GRAFICO },
      { k: "dimensao", rotulo: "Categorias (eixo)", tipo: "campo", virtuais: true }, { k: "serie", rotulo: "Dividir por (série, opcional)", tipo: "campo", virtuais: true, vazio: true },
      { k: "metrica", rotulo: "Valor", tipo: "select", opcoes: { contagem: "Número de registos", soma: "Soma", media: "Média", max: "Máximo", min: "Mínimo" } },
      { k: "campoMetrica", rotulo: "Campo do valor (soma, média…)", tipo: "campo", numerico: true },
      { k: "filtros", rotulo: "Só os registos em que…", tipo: "lista", item: ITEM_FILTRO, novo: () => ({ campo: "", op: "=", valor: "" }) },
      { k: "topN", rotulo: "Mostrar no máximo (categorias)", tipo: "numero", min: 0 }, { k: "ordenar", rotulo: "Ordenar", tipo: "select", opcoes: { valor: "Pelo valor", rotulo: "Alfabética", opcoes: "Pela ordem da ficha" } },
      { k: "percentagem", rotulo: "Mostrar em percentagem", tipo: "bool" }, { k: "vazios", rotulo: "Incluir «sem resposta»", tipo: "bool" },
      { k: "modoInicial", rotulo: "Abrir como", tipo: "select", opcoes: { grafico: "Gráfico", tabela: "Tabela" } },
      { k: "interactivo", rotulo: "Clicar numa barra/fatia filtra o resto do dashboard", tipo: "bool" },
      { k: "paleta", rotulo: "Cores", tipo: "select", opcoes: Object.fromEntries(Object.keys(PALETAS).map(p => [p, p[0].toUpperCase() + p.slice(1)])) },
      { k: "altura", rotulo: "Altura (px)", tipo: "numero", min: 200, max: 900 }],
    novo: () => ({ titulo: "Novo gráfico", dataset: "*", tipoGrafico: "barras", dimensao: "_dataset", metrica: "contagem", altura: 340, largura: "metade" }) },
  mapa: { nome: "Mapa", icone: "mapa", desc: "Pontos e polígonos das fichas",
    campos: [{ k: "titulo", rotulo: "Título", tipo: "texto" }, { k: "descricao", rotulo: "Descrição", tipo: "texto" },
      { k: "base", rotulo: "Mapa de fundo", tipo: "select", opcoes: { satelite: "Satélite", ruas: "Ruas", claro: "Cinzento claro", topografico: "Topográfico" } },
      { k: "altura", rotulo: "Altura (px)", tipo: "numero", min: 250, max: 900 },
      { k: "camadas", rotulo: "Camadas (vazio = todas as fichas)", tipo: "lista", item: [{ k: "dataset", rotulo: "Ficha", tipo: "dataset" }, { k: "tabela", rotulo: "Tabela", tipo: "tabela", soGeo: true }, { k: "titulo", rotulo: "Nome na legenda", tipo: "texto" }, { k: "cor", rotulo: "Cor", tipo: "cor" }, { k: "campos", rotulo: "Campos na janela (nomes separados por vírgula)", tipo: "campos" }],
        novo: () => ({ dataset: "restauracao", tabela: "main" }) }],
    novo: () => ({ titulo: "Mapa", base: "satelite", altura: 480, camadas: [] }) },
  tabela: { nome: "Tabela de dados", icone: "tabela", desc: "Registos de uma ficha, com pesquisa e descarregamento",
    campos: [{ k: "titulo", rotulo: "Título", tipo: "texto" }, { k: "dataset", rotulo: "Ficha", tipo: "dataset" }, { k: "tabela", rotulo: "Tabela", tipo: "tabela" },
      { k: "colunas", rotulo: "Colunas (nomes separados por vírgula; vazio = as primeiras)", tipo: "campos" }, { k: "linhasPorPagina", rotulo: "Linhas por página", tipo: "numero", min: 5, max: 100 },
      { k: "pesquisa", rotulo: "Caixa de pesquisa", tipo: "bool" }, { k: "descarregar", rotulo: "Botão para descarregar", tipo: "bool" }],
    novo: () => ({ titulo: "Registos", dataset: "restauracao", tabela: "main", linhasPorPagina: 10, pesquisa: true, descarregar: true }) },
  filtros: { nome: "Filtros do dashboard", icone: "filtro", desc: "Barra de filtros que afecta todos os gráficos, números, mapas e tabelas",
    campos: [{ k: "campos", rotulo: "Filtros a mostrar", tipo: "multi", opcoes: { provincia: "Província", distrito: "Distrito", ano: "Ano", entidade: "Entidade" } }, { k: "fixo", rotulo: "Fixar no topo ao rolar", tipo: "bool" }],
    novo: () => ({ campos: ["provincia", "ano", "entidade"], fixo: true }) },
  relatorios: { nome: "Gerador de relatórios", icone: "pdf", desc: "Relatórios em PDF e Excel, analisados ou com os dados completos",
    campos: [{ k: "titulo", rotulo: "Título", tipo: "texto" }, { k: "intro", rotulo: "Introdução", tipo: "md" }, { k: "tituloRelatorio", rotulo: "Título impresso nos relatórios", tipo: "texto" }],
    novo: () => ({ titulo: "Relatórios", intro: "Escolha as fichas e o formato." }) },
  documentos: { nome: "Documentos", icone: "doc", desc: "Lista de documentos para descarregar, com categorias e pesquisa",
    campos: [{ k: "titulo", rotulo: "Título", tipo: "texto" }, { k: "intro", rotulo: "Introdução", tipo: "md" }, { k: "pesquisa", rotulo: "Pesquisa e categorias", tipo: "bool" },
      { k: "itens", rotulo: "Documentos", tipo: "lista", item: [{ k: "titulo", rotulo: "Título", tipo: "texto" }, { k: "descricao", rotulo: "Descrição", tipo: "texto" }, { k: "categoria", rotulo: "Categoria", tipo: "texto" }, { k: "data", rotulo: "Data", tipo: "data" }, { k: "ficheiro", rotulo: "Ficheiro ou ligação", tipo: "ficheiro" }, { k: "capa", rotulo: "Imagem de capa (opcional)", tipo: "imagem" }],
        novo: () => ({ titulo: "Novo documento", categoria: "Geral", ficheiro: "" }) }],
    novo: () => ({ titulo: "Documentos", pesquisa: true, itens: [] }) },
  formularios: { nome: "Formulários Survey123", icone: "telemovel", desc: "Abre as fichas na aplicação Survey123 Field App ou no navegador",
    campos: [{ k: "titulo", rotulo: "Título", tipo: "texto" }, { k: "intro", rotulo: "Introdução", tipo: "md" }, { k: "qr", rotulo: "Mostrar código QR", tipo: "bool" },
      { k: "itens", rotulo: "Formulários", tipo: "lista", item: [{ k: "titulo", rotulo: "Nome", tipo: "texto" }, { k: "descricao", rotulo: "Descrição", tipo: "texto" }, { k: "link", rotulo: "Link do Survey123 (abre na aplicação de campo)", tipo: "url", ajuda: "Ex.: https://survey123.arcgis.app/?itemID=… (também aceita só o ID do formulário)" }, { k: "imagem", rotulo: "Imagem", tipo: "imagem" }, { k: "icone", rotulo: "Ícone", tipo: "icone" }, { k: "web", rotulo: "Permitir abrir no navegador", tipo: "bool" }, { k: "etiqueta", rotulo: "Etiqueta (ex.: Restauração)", tipo: "texto" }],
        novo: () => ({ titulo: "Nova ficha", link: "https://survey123.arcgis.app/?itemID=", web: true, icone: "telemovel" }) }],
    novo: () => ({ titulo: "Formulários", qr: true, itens: [] }) },
  incorporar_abas: { nome: "Várias páginas incorporadas, em separadores", icone: "externo", desc: "Separadores, cada um com uma aplicação incorporada (ex.: validação provincial e nacional no ArcGIS Experience)",
    campos: [{ k: "titulo", rotulo: "Título", tipo: "texto" }, { k: "descricao", rotulo: "Descrição", tipo: "md" },
      { k: "altura", rotulo: "Altura (px)", tipo: "numero", min: 300, max: 2000 }, { k: "botaoAbrir", rotulo: "Botão «abrir numa nova janela»", tipo: "bool" },
      { k: "itens", rotulo: "Separadores", tipo: "lista", item: [{ k: "titulo", rotulo: "Nome do separador", tipo: "texto" }, { k: "icone", rotulo: "Ícone", tipo: "icone" }, { k: "descricao", rotulo: "Texto por cima da aplicação", tipo: "md" }, { k: "url", rotulo: "Endereço (https://…)", tipo: "url" }, { k: "altura", rotulo: "Altura própria (px, opcional)", tipo: "numero", min: 300, max: 2000 }],
        novo: () => ({ titulo: "Novo separador", url: "" }) }],
    novo: () => ({ titulo: "Aplicações", altura: 820, botaoAbrir: true, itens: [{ titulo: "Separador 1", url: "" }] }) },
  incorporar: { nome: "Página incorporada (ArcGIS Experience, etc.)", icone: "externo", desc: "Mostra outra página dentro do portal (ex.: validação no ArcGIS Experience)",
    campos: [{ k: "titulo", rotulo: "Título", tipo: "texto" }, { k: "descricao", rotulo: "Descrição", tipo: "md" }, { k: "url", rotulo: "Endereço (https://…)", tipo: "url" },
      { k: "altura", rotulo: "Altura (px)", tipo: "numero", min: 300, max: 2000 }, { k: "botaoAbrir", rotulo: "Botão «abrir numa nova janela»", tipo: "bool" }, { k: "aviso", rotulo: "Texto quando ainda não há endereço", tipo: "texto" }],
    novo: () => ({ titulo: "Página incorporada", url: "", altura: 760, botaoAbrir: true }) },
  contacto: { nome: "Contacto", icone: "mail", desc: "Cartão grande com imagem de fundo, contactos e formulário de mensagem",
    campos: [{ k: "eyebrow", rotulo: "Etiqueta (ex.: Contacto)", tipo: "texto" }, { k: "titulo", rotulo: "Título", tipo: "texto", ajuda: "Ponha entre *asteriscos* a parte a destacar a cor. Ex.: Vamos proteger o mangal *em conjunto.*" },
      { k: "intro", rotulo: "Texto por baixo do título", tipo: "md" }, { k: "imagem", rotulo: "Imagem de fundo", tipo: "imagem" }, { k: "credito", rotulo: "Crédito da foto", tipo: "texto" },
      { k: "escurecer", rotulo: "Escurecer a imagem (%)", tipo: "numero", min: 0, max: 95 },
      { k: "logos", rotulo: "Logótipos (caixa branca acima da etiqueta)", tipo: "lista", item: [{ k: "imagem", rotulo: "Logótipo", tipo: "imagem" }, { k: "nome", rotulo: "Nome", tipo: "texto", mono: true }], novo: () => ({ imagem: "", nome: "" }) },
      { k: "email", rotulo: "E-mail (também recebe as mensagens)", tipo: "texto", mono: true }, { k: "telefone", rotulo: "Telefone", tipo: "texto", mono: true },
      { k: "morada", rotulo: "Morada", tipo: "texto" }, { k: "horario", rotulo: "Horário", tipo: "texto" },
      { k: "formulario", rotulo: "Mostrar formulário de mensagem", tipo: "bool" },
      { k: "areas", rotulo: "Opções de «Área de interesse»", tipo: "lista", item: [{ k: "texto", rotulo: "Opção", tipo: "texto" }], novo: () => ({ texto: { pt: "Nova opção", en: "New option" } }) },
      { k: "botao", rotulo: "Texto do botão", tipo: "texto" },
      { k: "endpoint", rotulo: "Serviço de envio (ex.: Formspree, opcional)", tipo: "url", ajuda: "Sem serviço, a mensagem abre no programa de e-mail de quem escreve" },
      { k: "lat", rotulo: "Latitude do mapa (opcional, por baixo)", tipo: "numero" }, { k: "lon", rotulo: "Longitude do mapa", tipo: "numero" },
      { k: "pessoas", rotulo: "Pessoas de contacto (opcional, por baixo)", tipo: "lista", item: [{ k: "nome", rotulo: "Nome", tipo: "texto", mono: true }, { k: "funcao", rotulo: "Função", tipo: "texto" }, { k: "email", rotulo: "E-mail", tipo: "texto", mono: true }, { k: "telefone", rotulo: "Telefone", tipo: "texto", mono: true }, { k: "foto", rotulo: "Fotografia", tipo: "imagem" }], novo: () => ({ nome: "Nome", funcao: "" }) }],
    novo: () => ({ eyebrow: "Contacto", titulo: "Fale *connosco.*", imagem: IMAGENS[0].url, formulario: true, escurecer: 55 }) },
  botoes: { nome: "Chamada à acção", icone: "direita", desc: "Faixa com texto e botões",
    campos: [{ k: "titulo", rotulo: "Título", tipo: "texto" }, { k: "texto", rotulo: "Texto", tipo: "md" }, { k: "botoes", rotulo: "Botões", tipo: "lista", item: BOTAO, novo: () => ({ texto: "Botão", link: "#/", estilo: "primario" }) }],
    novo: () => ({ titulo: "Título", fundo: "escuro", botoes: [{ texto: "Botão", link: "#/", estilo: "primario" }] }) },
  citacao: { nome: "Citação", icone: "info", desc: "Uma frase em destaque",
    campos: [{ k: "texto", rotulo: "Frase", tipo: "area" }, { k: "autor", rotulo: "Autor", tipo: "texto" }, { k: "funcao", rotulo: "Função do autor", tipo: "texto" }],
    novo: () => ({ texto: "Frase.", autor: "" }) },
  linha_tempo: { nome: "Linha do tempo", icone: "relogio", desc: "Etapas ou marcos por ordem",
    campos: [{ k: "titulo", rotulo: "Título", tipo: "texto" }, { k: "itens", rotulo: "Etapas", tipo: "lista", item: [{ k: "quando", rotulo: "Quando", tipo: "texto" }, { k: "titulo", rotulo: "Título", tipo: "texto" }, { k: "texto", rotulo: "Texto", tipo: "md" }], novo: () => ({ quando: "2026", titulo: "Etapa", texto: "" }) }],
    novo: () => ({ titulo: "Etapas", itens: [{ quando: "2026", titulo: "Etapa", texto: "" }] }) },
  perguntas: { nome: "Perguntas frequentes", icone: "info", desc: "Perguntas que abrem e fecham",
    campos: [{ k: "titulo", rotulo: "Título", tipo: "texto" }, { k: "itens", rotulo: "Perguntas", tipo: "lista", item: [{ k: "pergunta", rotulo: "Pergunta", tipo: "texto" }, { k: "resposta", rotulo: "Resposta", tipo: "md" }], novo: () => ({ pergunta: "Pergunta?", resposta: "Resposta." }) }],
    novo: () => ({ titulo: "Perguntas frequentes", itens: [] }) },
  estado_dados: { nome: "Estado das fontes de dados", icone: "nuvem", desc: "Mostra se cada ficha está ligada ao seu Feature Service",
    campos: [{ k: "titulo", rotulo: "Título", tipo: "texto" }, { k: "intro", rotulo: "Introdução", tipo: "md" }],
    novo: () => ({ titulo: "Fontes de dados" }) },
  espaco: { nome: "Espaço / separador", icone: "menu", desc: "Espaço vazio ou uma linha", campos: [{ k: "altura", rotulo: "Altura (px)", tipo: "numero" }, { k: "linha", rotulo: "Mostrar linha", tipo: "bool" }], novo: () => ({ altura: 40, linha: false, largura: "inteira" }) }
};
for (const b of Object.values(BLOCOS)) b.campos = [...b.campos, ...COMUNS];

/* ---------- desenho ---------- */
const cabecalho = b => (b.titulo || b.eyebrow) ? h("div", { class: "bloco-cab" }, b.eyebrow ? h("p", { class: "eyebrow" }, b.eyebrow) : null, b.titulo ? h("h2", {}, b.titulo) : null) : null;
const html = s => h("div", { class: "md", html: md(s) });
function botoes(lista) {
  if (!lista || !lista.length) return null;
  return h("div", { class: "botoes" }, lista.map(bt => h("a", { class: "btn " + (bt.estilo || "primario"), href: imgURL(bt.link) || "#", ...(/^https?:/.test(bt.link || "") ? { target: "_blank", rel: "noopener" } : {}) }, bt.texto || "")));
}

const R = {
  hero(b) {
    const escuro = (b.escurecer ?? 45) / 100;
    return h("div", { class: `hero hero-${b.altura || "media"} alinhar-${b.alinhar || "esquerda"}` },
      h("div", { class: "hero-img", style: { backgroundImage: `url("${imgURL(b.imagem)}")` } }),
      h("div", { class: "hero-veu", style: { background: `linear-gradient(100deg, rgba(8,28,22,${Math.min(0.95, escuro + 0.25)}) 0%, rgba(8,28,22,${escuro}) 55%, rgba(8,28,22,${escuro * 0.5}) 100%)` } }),
      h("div", { class: "hero-conteudo revela" },
        b.eyebrow ? h("p", { class: "eyebrow" }, b.eyebrow) : null,
        b.titulo ? h("h1", {}, b.titulo) : null, b.subtitulo ? html(b.subtitulo) : null, botoes(b.botoes)),
      b.credito ? h("small", { class: "hero-credito" }, b.credito) : null);
  },
  texto(b) { return h("div", { class: `texto alinhar-${b.alinhar || "esquerda"} revela` }, cabecalho(b), h("div", { class: "md" + (+b.colunas === 2 ? " duas-colunas" : ""), html: md(b.texto) })); },
  texto_imagem(b) {
    return h("div", { class: `texto-imagem lado-${b.lado || "direita"}` },
      h("div", { class: "ti-texto revela" }, cabecalho(b), html(b.texto), botoes(b.botoes)),
      h("figure", { class: "ti-img revela" }, h("img", { src: imgURL(b.imagem), alt: b.legenda || b.titulo || "", loading: "lazy" }), b.legenda ? h("figcaption", {}, b.legenda) : null));
  },
  imagem(b) {
    const img = h("img", { src: imgURL(b.imagem), alt: b.legenda || "", loading: "lazy", style: { height: b.altura ? b.altura + "px" : "auto", objectFit: b.ajuste === "conter" ? "contain" : "cover" } });
    return h("figure", { class: "imagem-bloco revela" }, b.link ? h("a", { href: b.link }, img) : img, b.legenda ? h("figcaption", {}, b.legenda) : null);
  },
  galeria(b) {
    const imgs = b.imagens || [];
    return h("div", {}, cabecalho(b), h("div", { class: "galeria", style: { "--cols": b.colunas || 3 } },
      imgs.map((it, i) => h("button", { class: "galeria-item revela", onclick: () => ampliar(imgs, i) },
        h("img", { src: imgURL(it.imagem), alt: it.legenda || "", loading: "lazy" }), it.legenda ? h("span", {}, it.legenda) : null))));
  },
  cartoes(b) {
    return h("div", {}, cabecalho(b), b.intro ? h("div", { class: "intro md", html: md(b.intro) }) : null,
      h("div", { class: "cartoes", style: { "--cols": b.colunas || 3 } }, (b.itens || []).map(it => {
        const conteudo = [it.imagem ? h("div", { class: "cartao-img", style: { backgroundImage: `url("${imgURL(it.imagem)}")` } }) : null,
          h("div", { class: "cartao-corpo" }, it.icone && !it.imagem ? h("span", { class: "cartao-icone" }, icone(it.icone, 24)) : null,
            h("h3", {}, it.titulo || ""), html(it.texto), it.link ? h("span", { class: "cartao-link" }, it.textoLink || t("Saber mais"), icone("direita", 16)) : null)];
        return it.link ? h("a", { class: "cartao revela", href: it.link }, conteudo) : h("div", { class: "cartao revela" }, conteudo);
      })));
  },
  numeros(b) { return h("div", {}, cabecalho(b), renderNumeros(b)); },
  grafico(b) { return renderGrafico(b); },
  mapa(b) { return h("div", { class: "cartao-plano" }, b.titulo ? h("div", { class: "grafico-cab" }, h("div", {}, h("h3", {}, b.titulo), b.descricao ? h("p", { class: "suave" }, b.descricao) : null)) : null, renderMapa(b)); },
  tabela(b) { return renderTabelaDados(b); },
  filtros(b) { return barraFiltros(b); },
  relatorios(b) { const c = h("div", { class: "relatorios" }, cabecalho(b), b.intro ? html(b.intro) : null, h("div", { class: "rel-alvo" }, "A preparar…")); import("./relatorios.js").then(m => m.montarRelatorios(c.querySelector(".rel-alvo"), b)); return c; },
  documentos(b) { return documentos(b); },
  formularios(b) { return formularios(b); },
  incorporar(b) {
    const ok = /^https:\/\//.test(b.url || "");
    return h("div", { class: "incorporar" }, h("div", { class: "grafico-cab" }, h("div", {}, b.titulo ? h("h3", {}, b.titulo) : null, b.descricao ? html(b.descricao) : null),
      ok && b.botaoAbrir !== false ? h("a", { class: "btn contorno pequeno", href: b.url, target: "_blank", rel: "noopener" }, icone("externo", 16), " " + t("Abrir numa nova janela")) : null),
      ok ? h("iframe", { src: b.url, title: b.titulo || t("Página incorporada"), style: { height: (b.altura || 760) + "px" }, loading: "lazy", allow: "geolocation; fullscreen", referrerpolicy: "no-referrer-when-downgrade" })
        : h("div", { class: "vazio grande" }, icone("ligacao", 32), h("p", {}, b.aviso || t("Ainda não foi colocado o endereço desta página. Na Gestão, cole o link da aplicação (por exemplo, do ArcGIS Experience Builder)."))));
  },
  incorporar_abas(b) {
    const itens = (b.itens || []).filter(x => x && !x.oculto);
    const caixa = h("div", { class: "incorporar incorporar-abas" });
    if (!itens.length) { caixa.append(h("div", { class: "vazio grande" }, icone("ligacao", 32), h("p", {}, t("Ainda não há separadores. Acrescente-os na Gestão.")))); return caixa; }
    let chave = "sep-" + (b.id || b._orig?.id || ""), act = 0;
    try { act = Math.min(Number(sessionStorage.getItem(chave)) || 0, itens.length - 1); } catch (e) {}
    const barra = h("div", { class: "sub-abas", role: "tablist" });
    const corpo = h("div", { class: "sub-abas-corpo" });
    const paineis = [];   // cada aplicação só carrega quando o separador é aberto e fica carregada (mantém a sessão)
    const abrir = i => {
      act = i; try { sessionStorage.setItem(chave, String(i)); } catch (e) {}
      [...barra.children].forEach((bt, k) => { bt.classList.toggle("activo", k === i); bt.setAttribute("aria-selected", k === i ? "true" : "false"); });
      if (!paineis[i]) {
        const it = itens[i], ok = /^https:\/\//.test(it.url || "");
        paineis[i] = h("div", { class: "sub-aba-painel", role: "tabpanel" },
          h("div", { class: "grafico-cab" }, h("div", {}, it.descricao ? html(it.descricao) : null),
            ok && b.botaoAbrir !== false ? h("a", { class: "btn contorno pequeno", href: it.url, target: "_blank", rel: "noopener" }, icone("externo", 16), " " + t("Abrir numa nova janela")) : null),
          ok ? h("iframe", { src: it.url, title: it.titulo || t("Página incorporada"), style: { height: (it.altura || b.altura || 820) + "px" }, allow: "geolocation; fullscreen", referrerpolicy: "no-referrer-when-downgrade" })
             : h("div", { class: "vazio grande" }, icone("ligacao", 32), h("p", {}, t("Ainda não foi colocado o endereço desta aplicação. Na Gestão, abra este bloco e cole o link do ArcGIS Experience Builder no separador correspondente."))));
        corpo.append(paineis[i]);
      }
      paineis.forEach((p, k) => p && (p.hidden = k !== i));
    };
    itens.forEach((it, i) => barra.append(h("button", { type: "button", role: "tab", onclick: () => abrir(i) }, it.icone ? icone(it.icone, 16) : null, it.titulo || t("Separador") + " " + (i + 1))));
    caixa.append(h("div", { class: "grafico-cab" }, h("div", {}, b.titulo ? h("h3", {}, b.titulo) : null, b.descricao ? html(b.descricao) : null)), barra, corpo);
    abrir(act);
    return caixa;
  },
  contacto(b) { return contacto(b); },
  botoes(b) { return h("div", { class: "cta revela" }, h("div", {}, b.titulo ? h("h2", {}, b.titulo) : null, b.texto ? html(b.texto) : null), botoes(b.botoes)); },
  citacao(b) { return h("blockquote", { class: "citacao revela" }, h("p", {}, "“" + (b.texto || "") + "”"), b.autor ? h("footer", {}, h("strong", {}, b.autor), b.funcao ? " · " + b.funcao : "") : null); },
  linha_tempo(b) { return h("div", {}, cabecalho(b), h("ol", { class: "linha-tempo" }, (b.itens || []).map(it => h("li", { class: "revela" }, h("span", { class: "lt-quando" }, it.quando || ""), h("div", {}, h("h3", {}, it.titulo || ""), html(it.texto)))))); },
  perguntas(b) { return h("div", {}, cabecalho(b), h("div", { class: "perguntas" }, (b.itens || []).map(it => h("details", { class: "revela" }, h("summary", {}, it.pergunta || ""), html(it.resposta))))); },
  estado_dados(b) {
    const linhas = DATASETS.map(ds => {
      const D = S.dados[ds] || {}, f = S.cfg.dados.fontes[ds];
      const estado = { demo: [t("Dados de demonstração"), "aviso"], arcgis: [t("Ligado ao Feature Service"), "ok"], erro: [t("Erro na ligação"), "erro"], vazio: [t("Sem ligação"), "neutro"] }[D.estado] || [t("A carregar"), "neutro"];
      const n = (D.tabelas?.main || []).length;
      return h("tr", {}, h("td", {}, h("strong", {}, nomeDs(ds))), h("td", {}, h("span", { class: "pilula " + estado[1], title: D.erro || "" }, estado[0])), h("td", { class: "num" }, String(n)), h("td", { class: D.erro ? "erro" : "suave" }, D.erro || (f.url ? f.url.replace(/^https:\/\//, "").slice(0, 60) + "…" : "—")));
    });
    return h("div", {}, cabecalho(b), b.intro ? html(b.intro) : null, h("div", { class: "tabela-scroll" }, h("table", { class: "tabela" }, h("thead", {}, h("tr", {}, ["Ficha", "Estado", "Registos", "Fonte"].map(x => h("th", {}, t(x))))), h("tbody", {}, linhas))));
  },
  espaco(b) { return h("div", { class: "espaco", style: { height: (b.altura ?? 40) + "px" } }, b.linha ? h("hr") : null); }
};

export function renderBloco(b) {
  const def = R[b.tipo];
  const orig = b; b = loc(b); b._orig = orig;
  const sec = h("section", { class: `bloco bloco-${b.tipo} larg-${b.largura || (["grafico", "mapa"].includes(b.tipo) ? "metade" : "inteira")} fundo-${b.fundo || "nenhum"}`, id: b.ancora || null, "data-id": b.id || "" });
  try { sec.append(def ? def(b) : h("p", {}, t("Tipo de bloco desconhecido: ") + b.tipo)); }
  catch (e) { console.error(e); sec.append(h("div", { class: "vazio" }, h("p", {}, t("Este bloco não pôde ser desenhado: ") + e.message))); }
  return sec;
}

/* ---------- filtros globais ---------- */
const NOMES_FILTRO = { provincia: "Província", distrito: "Distrito", ano: "Ano", entidade: "Entidade" };   // traduzidos com t()
function barraFiltros(b) {
  const barra = h("div", { class: "filtros" + (b.fixo !== false ? " fixo" : "") });
  import("./dados.js").then(({ valoresFiltro }) => {
    const desenhar = () => {
      barra.innerHTML = "";
      barra.append(h("span", { class: "filtros-titulo" }, icone("filtro", 18), t("Filtrar")));
      for (const tp of b.campos || ["provincia", "ano", "entidade"]) {
        const vals = valoresFiltro(tp);
        const sel = S.filtros[tp] || [];
        const resumo = sel.length ? (sel.length === 1 ? (vals.find(v => String(v.k) === sel[0])?.rotulo || sel[0]) : `${sel.length} ${t("escolhidos")}`) : t("Todos");
        const menu = h("div", { class: "filtro-menu" }, vals.length ? vals.map(v => h("label", {}, h("input", { type: "checkbox", checked: sel.includes(String(v.k)), onchange: e => {
          const s = new Set(S.filtros[tp]); e.target.checked ? s.add(String(v.k)) : s.delete(String(v.k)); S.filtros[tp] = [...s];
          document.dispatchEvent(new CustomEvent("filtros"));
        } }), v.rotulo)) : h("p", { class: "suave" }, t("Sem valores")));
        barra.append(h("details", { class: "filtro" + (sel.length ? " activo" : "") }, h("summary", {}, h("small", {}, t(NOMES_FILTRO[tp])), h("span", {}, resumo)), menu));
      }
      for (const f of S.cruz || []) barra.append(h("button", { class: "cruz-chip grande", title: t("Retirar este filtro"), onclick: () => { S.cruz = S.cruz.filter(x => x !== f); document.dispatchEvent(new CustomEvent("filtros")); } },
        h("small", {}, f.rotuloCampo), h("span", {}, f.rotulo), icone("x", 13)));
      const algum = Object.values(S.filtros).some(v => v.length) || (S.cruz || []).length;
      if (algum) barra.append(h("button", { class: "btn claro pequeno", onclick: () => { for (const k in S.filtros) S.filtros[k] = []; S.cruz = []; document.dispatchEvent(new CustomEvent("filtros")); } }, icone("x", 14), " " + t("Limpar")));
      if (Object.values(S.filtros).some(v => v.length)) barra.append(h("button", { class: "btn claro pequeno", title: t("Copia um link que abre esta página já com estes filtros"), onclick: async () => {
        try { await navigator.clipboard.writeText(location.href); toast(t("Link copiado. Quem o abrir vê a página com estes filtros."), "ok"); }
        catch (e) { window.prompt(t("Copie este link:"), location.href); }
      } }, icone("ligacao", 14), " " + t("Copiar link")));
      if (algumDemo()) barra.append(h("span", { class: "pilula aviso", title: t("Ainda não há Feature Services ligados na Gestão") }, t("Dados de demonstração")));
    };
    desenhar();
    barra._actualizar = () => { const aberto = barra.querySelector("details[open] summary small")?.textContent; desenhar(); if (aberto) [...barra.querySelectorAll("details")].find(d => d.querySelector("summary small")?.textContent === aberto)?.setAttribute("open", ""); };
    barra.addEventListener("click", e => { const d = e.target.closest("details"); barra.querySelectorAll("details[open]").forEach(x => { if (x !== d) x.open = false; }); });
  });
  return barra;
}
document.addEventListener("click", e => { if (!e.target.closest(".filtro")) document.querySelectorAll(".filtro[open]").forEach(d => d.open = false); });

/* ---------- galeria ampliada ---------- */
function ampliar(imgs, i) {
  const fundo = h("div", { class: "lightbox", onclick: e => { if (e.target === fundo || e.target.closest(".lb-fechar")) fechar(); } });
  const img = h("img"), leg = h("p");
  const mostrar = () => { img.src = imgURL(imgs[i].imagem); img.alt = imgs[i].legenda || ""; leg.textContent = imgs[i].legenda || ""; };
  const tecla = e => { if (e.key === "Escape") fechar(); if (e.key === "ArrowRight") { i = (i + 1) % imgs.length; mostrar(); } if (e.key === "ArrowLeft") { i = (i - 1 + imgs.length) % imgs.length; mostrar(); } };
  const fechar = () => { fundo.remove(); document.removeEventListener("keydown", tecla); };
  fundo.append(h("button", { class: "btn-icone lb-fechar", "aria-label": "Fechar" }, icone("x", 26)),
    h("button", { class: "btn-icone lb-ant", "aria-label": "Anterior", onclick: () => { i = (i - 1 + imgs.length) % imgs.length; mostrar(); } }, icone("esquerda", 30)),
    h("figure", {}, img, leg),
    h("button", { class: "btn-icone lb-seg", "aria-label": "Seguinte", onclick: () => { i = (i + 1) % imgs.length; mostrar(); } }, icone("direita", 30)));
  document.addEventListener("keydown", tecla); document.body.append(fundo); mostrar();
}

/* ---------- documentos ---------- */
function tipoFicheiro(u) {
  const e = String(u || "").split("?")[0].split(".").pop().toLowerCase();
  return { pdf: ["PDF", "pdf"], xlsx: ["Excel", "excel"], xls: ["Excel", "excel"], csv: ["CSV", "excel"], docx: ["Word", "doc"], doc: ["Word", "doc"], pptx: ["PowerPoint", "doc"], zip: ["ZIP", "baixar"], jpg: [t("Imagem"), "imagem"], png: [t("Imagem"), "imagem"] }[e] || [/^https?:/.test(u || "") ? t("Ligação") : t("Ficheiro"), /^https?:/.test(u || "") ? "externo" : "doc"];
}
function documentos(b) {
  const itens = b.itens || [];
  const cats = [...new Set(itens.map(i => i.categoria).filter(Boolean))];
  let cat = "", termo = "";
  const lista = h("div", { class: "docs" });
  const desenhar = () => {
    lista.innerHTML = "";
    const vis = itens.filter(i => (!cat || i.categoria === cat) && (!termo || norm(`${i.titulo} ${i.descricao} ${i.categoria}`).includes(termo)));
    if (!vis.length) { lista.append(h("div", { class: "vazio" }, h("p", {}, t(itens.length ? "Nenhum documento corresponde à pesquisa." : "Ainda não há documentos. Acrescente-os na Gestão.")))); return; }
    for (const d of vis) {
      const [tipo, ic] = tipoFicheiro(d.ficheiro);
      const url = imgURL(d.ficheiro);
      lista.append(h("a", { class: "doc revela visivel", href: url || "#", target: "_blank", rel: "noopener", ...(url && !/^https?:/.test(url) ? { download: "" } : {}) },
        d.capa ? h("div", { class: "doc-capa", style: { backgroundImage: `url("${imgURL(d.capa)}")` } }) : h("div", { class: "doc-icone" }, icone(ic, 26)),
        h("div", { class: "doc-corpo" }, h("div", { class: "doc-meta" }, d.categoria ? h("span", { class: "pilula" }, d.categoria) : null, h("span", {}, tipo), d.data ? h("span", {}, fmtData(d.data)) : null),
          h("h3", {}, d.titulo || t("Documento")), d.descricao ? h("p", {}, d.descricao) : null),
        h("span", { class: "doc-baixar" }, icone(/^https?:/.test(d.ficheiro || "") ? "externo" : "baixar", 20))));
    }
  };
  const topo = b.pesquisa !== false ? h("div", { class: "docs-topo" },
    h("div", { class: "chips" }, [h("button", { class: "chip activo", onclick: e => { cat = ""; marcar(e.target); desenhar(); } }, t("Todos")), ...cats.map(c => h("button", { class: "chip", onclick: e => { cat = c; marcar(e.target); desenhar(); } }, c))]),
    h("input", { type: "search", class: "campo-pesquisa", placeholder: t("Procurar documentos…"), oninput: e => { termo = norm(e.target.value); desenhar(); } })) : null;
  const marcar = el => { el.parentElement.querySelectorAll(".chip").forEach(c => c.classList.toggle("activo", c === el)); };
  desenhar();
  return h("div", {}, cabecalho(b), b.intro ? h("div", { class: "intro md", html: md(b.intro) }) : null, topo, lista);
}

/* ---------- formulários Survey123 ---------- */
function formularios(b) {
  const itens = b.itens || [];
  const movel = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  return h("div", {}, cabecalho(b), b.intro ? h("div", { class: "intro md", html: md(b.intro) }) : null,
    h("div", { class: "forms" }, itens.map(f => {
      const bruto = String(f.link || f.itemId || "").trim();
      const id = (bruto.match(/itemID=([0-9a-f]{32})/i) || bruto.match(/\b([0-9a-f]{32})\b/i) || [])[1] || "";
      const app = /^https?:\/\//.test(bruto) ? bruto : (id ? `https://survey123.arcgis.app/?itemID=${id}` : "");
      const web = id ? `https://survey123.arcgis.com/share/${id}` : "";
      const qrBox = h("div", { class: "form-qr", hidden: true });
      return h("article", { class: "form revela" },
        f.imagem ? h("div", { class: "form-img", style: { backgroundImage: `url("${imgURL(f.imagem)}")` } }, f.etiqueta ? h("span", { class: "pilula" }, f.etiqueta) : null)
          : h("div", { class: "form-img sem" }, icone(f.icone || "telemovel", 34), f.etiqueta ? h("span", { class: "pilula" }, f.etiqueta) : null),
        h("div", { class: "form-corpo" }, h("h3", {}, f.titulo || t("Formulário")), f.descricao ? h("p", {}, f.descricao) : null,
          app ? h("div", { class: "botoes" },
            h("a", { class: "btn primario", href: app }, icone("telemovel", 16), " " + t("Abrir no Survey123")),
            f.web !== false && web ? h("a", { class: "btn contorno", href: web, target: "_blank", rel: "noopener" }, icone("externo", 16), " " + t("No navegador")) : null,
            b.qr !== false && !movel ? h("button", { class: "btn claro", onclick: () => { qrBox.hidden = !qrBox.hidden; if (!qrBox.dataset.ok) { qrBox.append(qr(app), h("small", {}, t("Aponte a câmara do telemóvel para abrir na aplicação Survey123"))); qrBox.dataset.ok = 1; } } }, icone("qr", 16), " QR") : null)
            : h("p", { class: "suave" }, t("Ainda sem link do formulário (a acrescentar na Gestão).")),
          qrBox));
    })));
}
function qr(texto) {
  if (!window.qrcode) return h("p", { class: "suave" }, texto);
  const q = window.qrcode(0, "M"); q.addData(texto); q.make();
  return h("div", { class: "qr", html: q.createSvgTag({ cellSize: 5, margin: 2, scalable: true }) });
}

/* ---------- contacto ---------- */
function tituloDestaque(txt) {   // *texto* fica com a cor de destaque
  const el = h("h2", { class: "ct-titulo" });
  String(txt || "").split(/(\*[^*]+\*)/).forEach(p => el.append(/^\*[^*]+\*$/.test(p) ? h("em", {}, p.slice(1, -1)) : p));
  return el;
}
function contacto(b) {
  const esc_ = (b.escurecer ?? 55) / 100;
  const info = [
    b.email ? ["mail", h("a", { href: "mailto:" + b.email }, b.email)] : null,
    b.telefone ? ["telefone", h("a", { href: "tel:" + b.telefone.replace(/\s/g, "") }, b.telefone)] : null,
    b.morada ? ["local", h("span", { html: esc(b.morada).replace(/\n/g, "<br>") })] : null,
    b.horario ? ["relogio", h("span", {}, b.horario)] : null
  ].filter(Boolean);
  const logos = (b.logos || []).filter(l => l.imagem);
  let form = null;
  if (b.formulario !== false) {
    const estado = h("p", { class: "ct-nota", role: "status" }, b.endpoint ? "" : t("Será aberto o seu programa de e-mail, com a mensagem preenchida."));
    const areas = (b.areas || []).map(a => a.texto).filter(Boolean);
    const campo = (rot, el) => h("label", { class: "ct-campo" }, h("span", {}, rot), el);
    form = h("form", { class: "ct-form", onsubmit: async e => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(form).entries());
      const corpo = `${d.mensagem}\n\n${d.nome}${d.organizacao ? " · " + d.organizacao : ""}\n${d.email}`;
      const assunto = `${d.area ? d.area + " · " : ""}${t("Contacto pelo portal")}`;
      if (b.endpoint) {
        try {
          const r = await fetch(b.endpoint, { method: "POST", headers: { Accept: "application/json", "Content-Type": "application/json" }, body: JSON.stringify({ ...d, _subject: assunto }) });
          if (!r.ok) throw new Error(r.status);
          estado.textContent = t("Mensagem enviada. Obrigado!"); form.reset();
        } catch { estado.textContent = t("Não foi possível enviar. Tente pelo e-mail indicado."); }
      } else if (b.email) location.href = `mailto:${b.email}?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(corpo)}`;
      else toast(t("Falta configurar o e-mail de destino na Gestão."), "aviso");
    } },
      h("div", { class: "ct-duas" }, campo(t("Nome"), h("input", { name: "nome", required: true, placeholder: t("O seu nome") })), campo(t("Organização"), h("input", { name: "organizacao", placeholder: t("Instituição / empresa") }))),
      campo(t("E-mail"), h("input", { name: "email", type: "email", required: true, placeholder: t("nome@exemplo.com") })),
      areas.length ? campo(t("Área de interesse"), h("select", { name: "area" }, areas.map(a => h("option", { value: a }, a)))) : null,
      campo(t("Mensagem"), h("textarea", { name: "mensagem", rows: 5, required: true, placeholder: t("Conte-nos um pouco sobre a sua sugestão ou dúvida…") })),
      h("button", { class: "ct-enviar", type: "submit" }, b.botao || t("Enviar mensagem"), h("span", { "aria-hidden": "true" }, "→")), estado);
  }
  const mapaEl = (b.lat && b.lon) ? h("div", { class: "contacto-mapa" }) : null;
  if (mapaEl) requestAnimationFrame(() => { if (!window.L) return; const m = window.L.map(mapaEl, { scrollWheelZoom: false }).setView([+b.lat, +b.lon], 14); window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "© OpenStreetMap" }).addTo(m); window.L.marker([+b.lat, +b.lon]).addTo(m); });
  return h("div", {},
    h("div", { class: "ct" + (form ? "" : " sem-form") },
      h("div", { class: "ct-fundo", style: { backgroundImage: b.imagem ? `url("${imgURL(b.imagem)}")` : "none" } }),
      h("div", { class: "ct-veu", style: { background: `linear-gradient(95deg, rgba(10,24,18,${Math.min(0.96, esc_ + 0.3)}) 0%, rgba(10,24,18,${esc_}) 55%, rgba(10,24,18,${esc_ * 0.55}) 100%)` } }),
      h("div", { class: "ct-esq revela" },
        logos.length ? h("div", { class: "ct-logos" }, logos.map((l, i) => [i ? h("i", { class: "ct-sep" }) : null, h("img", { src: imgURL(l.imagem), alt: l.nome || "", title: l.nome || "" })])) : null,
        b.eyebrow ? h("p", { class: "ct-eyebrow" }, h("i"), b.eyebrow) : null,
        tituloDestaque(b.titulo),
        b.intro ? h("div", { class: "ct-intro md", html: md(b.intro) }) : null,
        info.length ? h("div", { class: "ct-info" }, info.map(([ic, v]) => h("div", { class: "ct-linha" }, h("span", { class: "ct-ic" }, icone(ic, 20)), v))) : null),
      form ? h("div", { class: "ct-dir revela" }, form) : null,
      b.credito ? h("small", { class: "ct-credito" }, b.credito) : null),
    (b.pessoas || []).length ? h("div", { class: "pessoas ct-pessoas" }, b.pessoas.map(p => h("div", { class: "pessoa revela" }, p.foto ? h("img", { src: imgURL(p.foto), alt: p.nome || "" }) : h("span", { class: "pessoa-ini" }, (p.nome || "?").split(" ").map(x => x[0]).slice(0, 2).join("")),
      h("div", {}, h("strong", {}, p.nome || ""), p.funcao ? h("small", {}, p.funcao) : null, p.email ? h("a", { href: "mailto:" + p.email }, p.email) : null, p.telefone ? h("a", { href: "tel:" + p.telefone }, p.telefone) : null)))) : null,
    mapaEl ? h("div", { class: "ct-mapa-caixa" }, mapaEl) : null);
}
