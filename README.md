# Sistema Nacional de Gestão de Dados sobre Ecossistemas Costeiros · Portal de reporte

Site estático (GitHub Pages) que lê os dados das 7 fichas Survey123 no ArcGIS Online e mostra
Sobre, Dashboard, Documentos, Área técnica (formulários, validação, fontes de dados) e Contacto.
Tudo se altera na **Gestão** (botão discreto no canto inferior direito), sem programar.

## 1. Publicar no GitHub Pages
1. Crie um repositório no GitHub (ex.: `portal-monitoria`) e carregue **todo o conteúdo desta pasta**
   (inclui o ficheiro oculto `.nojekyll`).
2. No repositório: **Settings › Pages › Build and deployment › Deploy from a branch**, ramo `main`, pasta `/ (root)`.
3. Ao fim de 1–2 minutos o site fica em `https://<utilizador>.github.io/<repositório>/`.

## 2. Ligar a Gestão ao GitHub (para publicar alterações)
1. Crie um token em **GitHub › Settings › Developer settings › Fine-grained tokens**:
   acesso só a este repositório, permissão **Contents: Read and write**.
2. No site, abra a Gestão › **Ligação ao GitHub**, confirme dono/repositório/ramo e cole o token.
   O token fica só nessa janela do navegador (não é gravado no site).
3. As alterações aparecem logo no seu navegador como rascunho. **Publicar** grava-as no repositório.

## 3. Ligar os dados reais (Feature Services)
Gestão › **Fontes de dados** › cole o endereço do Feature Service de cada ficha (termina em `/FeatureServer`).
- As repetições das fichas são tabelas do mesmo serviço; o portal associa-as pelo nome.
  Use **Testar ligação** para confirmar e, se faltar alguma, escreva o nome certo ou um endereço próprio.
- O serviço tem de estar partilhado com **Todos (público)**. Recomenda-se uma **vista pública sem dados pessoais**.
- Enquanto uma ficha não tiver endereço, o portal mostra dados de demonstração (pode desligar isto).

## 4. Formulários e validação
- Área técnica › Formulários: na Gestão, cole o **ID do item** de cada formulário Survey123
  (os 32 caracteres do endereço). Os botões abrem a aplicação Survey123 Field App (`arcgis-survey123://`),
  o navegador e um código QR.
- Área técnica › Validação: cole o link da aplicação do **ArcGIS Experience Builder** no bloco «Página incorporada».
  Para aparecer dentro do portal, a Experience tem de permitir ser incorporada (partilha e definições da app).

## 5. Relatórios
Dashboard › Relatórios: PDF e Excel **analisados** (indicadores e todos os gráficos com as suas tabelas)
e **dados completos** (Excel ou CSV, todas as tabelas, sem dados pessoais). Cada gráfico tem ainda
os botões gráfico↔tabela, JPG e Excel.

## 6. Backup
Gestão › **Cópia de segurança**: ZIP com tudo (código, configuração, imagens, documentos, fichas e,
opcionalmente, os dados). Com o GitHub ligado, copia todos os ficheiros do repositório. O restauro repõe
a configuração e os ficheiros carregados como rascunho, para rever antes de publicar.

## 7. Quando mudar uma ficha (XLSForm)
Substitua o ficheiro em `docs/fichas/` e corra `python tools/extrair_esquema.py` (precisa de `openpyxl`).
Isto actualiza `data/schema.json` (perguntas, opções e tabelas). Publique os dois ficheiros.

## 8. Idiomas (PT/EN)
O botão PT/EN no menu muda o idioma do site. Na Gestão, cada texto tem um campo PT e um campo EN
(EN vazio = mostra o português). As perguntas e as opções das fichas já vêm traduzidas em
`tools/traducoes_en.py`; ao mudar uma ficha, acrescente aí as traduções novas e corra `python tools/extrair_esquema.py`.
Nos relatórios pode escolher o idioma (PDF, Excel e CSV).

## 9. Cartões de indicadores
Cada indicador pode ter: cartão em destaque (fundo escuro), cor, barra de progresso (valor máximo),
classificação com etiqueta colorida (ex.: Baixa / Moderada / Boa a partir de certos valores) e comparação
com um valor de referência (ex.: linha de base 2024), com ▲▼ a verde ou vermelho.

## 10. Abrir no computador (sem servidor)
Extraia o ZIP para uma pasta e abra o `index.html` com duplo clique. O portal abre com os dados de demonstração
(ou com as ligações configuradas, se houver internet). Sem internet, os gráficos aparecem como tabelas e os mapas
não carregam, porque essas bibliotecas vêm da internet. Para gerir e publicar, use o site no GitHub Pages.

## 11. Se alterar o código
O site usa o ficheiro único `assets/js/portal.js`. Depois de mudar algo em `assets/js/*.js`, corra
`node tools/construir.mjs` (precisa do esbuild: `npm i -D esbuild`). A Gestão não mexe no código.

## Estrutura
- `config/portal.json` – todo o conteúdo e configuração (é o que a Gestão edita); `config/portal.js` é a cópia para abrir sem servidor
- `data/schema.json` – estrutura das fichas
- `assets/js/` – código (app, dados, gráficos, blocos, relatórios, gestão)
- `docs/fichas/` – as 7 fichas XLSForm
- `tools/` – scripts para regenerar o esquema e a configuração inicial

## Validação em níveis

Cada ficha de campo tem um grupo oculto «Validação do registo» com um estado por nível: `estado_distrital`, `estado_provincial` e `estado_nacional` (pendente / validado / rejeitado), mais quem validou, a data e observações. A ficha de Entidades e Técnicos usa `estado_entidade` como nível nacional.

Por defeito a validação está desligada e o portal mostra todos os registos. Quando o gestor a liga em **Gestão › Validação dos dados**, o portal só lê registos com o valor `validado` em todos os níveis escolhidos (de início, só o nacional). Quando os distritos e as províncias começarem a validar, o gestor marca esses níveis e publica. As partes repetidas seguem sempre o registo principal.

## Senha da Gestão

Em **Gestão › Senha da Gestão** define-se uma senha de administração (mínimo 10 caracteres). A configuração guarda só o resultado PBKDF2 (sal + hash), nunca a senha. Passa a valer para todos depois de publicar. Quem entrou continua com o painel aberto até fechar o separador do navegador. A publicação continua a exigir o token do GitHub.

## Qualidade dos dados

Em **Gestão › Qualidade dos dados** (só para quem entra na Gestão):
- estado da validação por ficha e por província, contado no ArcGIS Online (inclui registos que o portal não mostra), para o nível escolhido;
- registos sem localização, sem província, sem data, com datas no futuro ou antes de 2000, e possíveis duplicados, com lista em CSV.

## Filtros no endereço

Os filtros de província, distrito, ano e entidade ficam no endereço, por exemplo `#/dashboard?provincia=sofala&ano=2025`. O botão **Copiar link**, na barra de filtros, copia o endereço para partilhar a vista já filtrada.

## Bibliotecas dentro do portal

O portal carrega gráficos, mapas, Excel, PDF e códigos QR de `assets/vendor`; se lá não estiverem, vai buscá-los à CDN (jsDelivr). Para os copiar para dentro do portal, corra uma vez o workflow **Actions › Copiar bibliotecas › Run workflow** (ou `node tools/copiar_bibliotecas.mjs` num computador com Node 18+).

## Cópias de segurança automáticas

- **Portal:** o workflow **Cópia de segurança do portal** corre todos os domingos e guarda um zip da configuração, conteúdos e imagens durante 90 dias (Actions › execução › Artifacts). O histórico do Git guarda também todas as versões.
- **Dados das fichas:** o notebook `Notebook_copias_seguranca` (ArcGIS Notebooks, tarefa semanal) exporta cada Feature Service para File Geodatabase privado na pasta `Copias_de_seguranca` e mantém as últimas 8 cópias.
