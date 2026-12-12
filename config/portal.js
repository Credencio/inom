window.PORTAL_CONFIG={
  "versao": 1,
  "site": {
    "nome": {
      "pt": "Sistema Nacional de Gestão de Dados sobre Ecossistemas Costeiros",
      "en": "National Data Management System for Coastal Ecosystems"
    },
    "subtitulo": "",
    "logo": "assets/img/inom.png",
    "favicon": "assets/img/inom.png",
    "idiomaPadrao": "pt",
    "bilingue": true,
    "logoRelatorio": "assets/img/inom.png",
    "apoiosTitulo": {
      "pt": "Desenvolvido com apoio de",
      "en": "Developed with support from"
    },
    "apoios": [
      {
        "nome": "Likhulu",
        "logo": "assets/img/likhulu.png",
        "link": ""
      }
    ],
    "fonteTitulos": "Fraunces",
    "fonteTexto": "Inter",
    "cores": {
      "primaria": "#0F4C3A",
      "secundaria": "#1F6F8B",
      "destaque": "#E07A3F",
      "fundo": "#F7F5EF",
      "texto": "#1B2A26"
    },
    "rodape": {
      "pt": "Sistema Nacional de Gestão de Dados sobre Ecossistemas Costeiros: recolha, validação e reporte dos dados de mangal e ervas marinhas. Os dados vêm das fichas Survey123 publicadas no ArcGIS Online.",
      "en": "National Data Management System for Coastal Ecosystems: collection, validation and reporting of mangrove and seagrass data. The data comes from the Survey123 forms published on ArcGIS Online."
    },
    "redes": [
      {
        "nome": "ArcGIS Survey123",
        "link": "https://survey123.arcgis.com"
      }
    ],
    "aviso": ""
  },
  "paginas": [
    {
      "id": "sobre",
      "titulo": {
        "pt": "Sobre",
        "en": "About"
      },
      "icone": "casa",
      "abas": [
        {
          "id": "inicio",
          "titulo": {
            "pt": "Sobre",
            "en": "About"
          },
          "blocos": [
            {
              "id": "b1",
              "tipo": "hero",
              "eyebrow": {
                "pt": "Moçambique · Zona costeira",
                "en": "Mozambique · Coastal zone"
              },
              "titulo": {
                "pt": "Sistema Nacional de Gestão de Dados sobre Ecossistemas Costeiros",
                "en": "National Data Management System for Coastal Ecosystems"
              },
              "subtitulo": {
                "pt": "Um só lugar para ver, analisar e descarregar os dados recolhidos no terreno pelas sete fichas do sistema: viveiros, áreas degradadas, restauração, monitoria, levantamento ecológico, ervas marinhas e entidades.",
                "en": "One place to view, analyse and download the field data collected with the system's seven forms: nurseries, degraded areas, restoration, monitoring, ecological survey, seagrass and organisations."
              },
              "imagem": "https://commons.wikimedia.org/wiki/Special:FilePath/Mozambique_Mangroves.jpg?width=1800",
              "credito": {
                "pt": "Mangal na ilha da Inhaca · Foto: Valentina Buj (CC BY-SA 2.0)",
                "en": "Mangroves on Inhaca Island · Photo: Valentina Buj (CC BY-SA 2.0)"
              },
              "altura": "grande",
              "escurecer": 40,
              "botoes": [
                {
                  "texto": {
                    "pt": "Ver o dashboard",
                    "en": "View the dashboard"
                  },
                  "link": "#/dashboard",
                  "estilo": "primario"
                },
                {
                  "texto": {
                    "pt": "Abrir os formulários",
                    "en": "Open the forms"
                  },
                  "link": "#/tecnica/formularios",
                  "estilo": "claro"
                }
              ]
            },
            {
              "id": "b2",
              "tipo": "numeros",
              "colunas": 4,
              "fundo": "nenhum",
              "itens": [
                {
                  "rotulo": {
                    "pt": "Registos recolhidos",
                    "en": "Records collected"
                  },
                  "dataset": "*",
                  "metrica": "contagem",
                  "icone": "doc",
                  "destaque": true,
                  "nota": {
                    "pt": "Em todas as fichas de campo",
                    "en": "Across all field forms"
                  }
                },
                {
                  "rotulo": {
                    "pt": "Hectares em restauração",
                    "en": "Hectares under restoration"
                  },
                  "dataset": "restauracao",
                  "metrica": "soma",
                  "campo": "area_total",
                  "sufixo": "ha",
                  "icone": "folha",
                  "cor": "#2F9E6B",
                  "nota": {
                    "pt": "Área proposta nos projectos",
                    "en": "Area proposed in projects"
                  }
                },
                {
                  "rotulo": {
                    "pt": "Viveiros registados",
                    "en": "Registered nurseries"
                  },
                  "dataset": "viveiros",
                  "metrica": "contagem",
                  "icone": "estrela",
                  "cor": "#1F6F8B"
                },
                {
                  "rotulo": {
                    "pt": "Entidades validadas",
                    "en": "Validated organisations"
                  },
                  "dataset": "entidades",
                  "metrica": "contagem",
                  "filtros": [
                    {
                      "campo": "estado_entidade",
                      "op": "=",
                      "valor": "validado"
                    }
                  ],
                  "icone": "pessoas",
                  "cor": "#8C6BB1"
                }
              ]
            },
            {
              "id": "b3",
              "tipo": "texto_imagem",
              "eyebrow": {
                "pt": "O sistema",
                "en": "The system"
              },
              "titulo": {
                "pt": "Dados do terreno, prontos para decidir",
                "en": "Field data, ready for decisions"
              },
              "lado": "direita",
              "imagem": "https://commons.wikimedia.org/wiki/Special:FilePath/Bruguiera_gymnorrhiza_3_(8349980202).jpg?width=1800",
              "legenda": {
                "pt": "Bruguiera gymnorrhiza, baía de Pemba · Foto: Ton Rulkens (CC BY-SA 2.0)",
                "en": "Bruguiera gymnorrhiza, Pemba Bay · Photo: Ton Rulkens (CC BY-SA 2.0)"
              },
              "texto": {
                "pt": "Os técnicos das entidades registadas preenchem as fichas no **Survey123**, com ou sem rede. Os registos chegam ao **ArcGIS Online** e este portal lê-os directamente dos *Feature Services*.\n\nAqui pode acompanhar os indicadores, filtrar por província, ano e entidade, alternar cada gráfico entre gráfico e tabela, e gerar **relatórios em PDF e Excel**.",
                "en": "Staff from registered organisations fill in the forms in **Survey123**, online or offline. The records reach **ArcGIS Online** and this portal reads them directly from the *Feature Services*.\n\nHere you can follow the indicators, filter by province, year and organisation, switch each chart between chart and table, and create **PDF and Excel reports**."
              },
              "botoes": [
                {
                  "texto": {
                    "pt": "Explorar os dados",
                    "en": "Explore the data"
                  },
                  "link": "#/dashboard",
                  "estilo": "contorno"
                }
              ]
            },
            {
              "id": "b4",
              "tipo": "cartoes",
              "eyebrow": {
                "pt": "Como funciona",
                "en": "How it works"
              },
              "titulo": {
                "pt": "Do terreno ao relatório em quatro passos",
                "en": "From the field to the report in four steps"
              },
              "colunas": 4,
              "fundo": "suave",
              "itens": [
                {
                  "icone": "telemovel",
                  "titulo": {
                    "pt": "Recolha",
                    "en": "Collection"
                  },
                  "texto": {
                    "pt": "Os técnicos validados abrem as fichas na aplicação Survey123 com o seu código.",
                    "en": "Validated staff open the forms in the Survey123 app with their code."
                  }
                },
                {
                  "icone": "nuvem",
                  "titulo": {
                    "pt": "Sincronização",
                    "en": "Sync"
                  },
                  "texto": {
                    "pt": "Os registos são enviados para as camadas do ArcGIS Online.",
                    "en": "Records are sent to the ArcGIS Online layers."
                  }
                },
                {
                  "icone": "grafico",
                  "titulo": {
                    "pt": "Análise",
                    "en": "Analysis"
                  },
                  "texto": {
                    "pt": "O dashboard calcula indicadores, gráficos e mapas com os dados mais recentes.",
                    "en": "The dashboard computes indicators, charts and maps from the latest data."
                  }
                },
                {
                  "icone": "pdf",
                  "titulo": {
                    "pt": "Relatórios",
                    "en": "Reports"
                  },
                  "texto": {
                    "pt": "Relatórios em PDF e Excel, com análise ou com os dados completos.",
                    "en": "PDF and Excel reports, analysed or with the complete data."
                  }
                }
              ]
            },
            {
              "id": "b5",
              "tipo": "cartoes",
              "eyebrow": {
                "pt": "As fichas",
                "en": "The forms"
              },
              "titulo": {
                "pt": "Sete fichas, um sistema",
                "en": "Seven forms, one system"
              },
              "colunas": 3,
              "itens": [
                {
                  "icone": "folha",
                  "titulo": {
                    "pt": "Restauração",
                    "en": "Restoration"
                  },
                  "texto": {
                    "pt": "Projectos de restauração: técnicas, espécies, material vegetal, participantes e financiamento.",
                    "en": "Restoration projects: techniques, species, plant material, participants and funding."
                  },
                  "link": "#/dashboard/restauracao",
                  "textoLink": {
                    "pt": "Ver no dashboard",
                    "en": "See in the dashboard"
                  }
                },
                {
                  "icone": "grafico",
                  "titulo": {
                    "pt": "Monitoria",
                    "en": "Monitoring"
                  },
                  "texto": {
                    "pt": "Visitas de monitoria às áreas restauradas: sobrevivência, crescimento, regeneração, fauna e ameaças.",
                    "en": "Monitoring visits to restored areas: survival, growth, regeneration, fauna and threats."
                  },
                  "link": "#/dashboard/monitoria",
                  "textoLink": {
                    "pt": "Ver no dashboard",
                    "en": "See in the dashboard"
                  }
                },
                {
                  "icone": "folha",
                  "titulo": {
                    "pt": "Viveiros",
                    "en": "Nurseries"
                  },
                  "texto": {
                    "pt": "Viveiros de mangal: localização, capacidade, espécies produzidas e mudas distribuídas.",
                    "en": "Mangrove nurseries: location, capacity, species produced and seedlings distributed."
                  },
                  "link": "#/dashboard/viveiros",
                  "textoLink": {
                    "pt": "Ver no dashboard",
                    "en": "See in the dashboard"
                  }
                },
                {
                  "icone": "info",
                  "titulo": {
                    "pt": "Áreas degradadas",
                    "en": "Degraded areas"
                  },
                  "texto": {
                    "pt": "Áreas de mangal degradado registadas no terreno: nível de degradação, sinais, causas e espécies.",
                    "en": "Degraded mangrove areas recorded in the field: degradation level, signs, causes and species."
                  },
                  "link": "#/dashboard/degradadas",
                  "textoLink": {
                    "pt": "Ver no dashboard",
                    "en": "See in the dashboard"
                  }
                },
                {
                  "icone": "procurar",
                  "titulo": {
                    "pt": "Levantamento ecológico",
                    "en": "Ecological survey"
                  },
                  "texto": {
                    "pt": "Estrutura da floresta em quadrículas: espécies, medições das árvores e regeneração natural.",
                    "en": "Forest structure in plots: species, tree measurements and natural regeneration."
                  },
                  "link": "#/dashboard/levantamento",
                  "textoLink": {
                    "pt": "Ver no dashboard",
                    "en": "See in the dashboard"
                  }
                },
                {
                  "icone": "onda",
                  "titulo": {
                    "pt": "Ervas marinhas",
                    "en": "Seagrass"
                  },
                  "texto": {
                    "pt": "Tapetes de ervas marinhas: espécies, cobertura, dominância, fauna e ameaças.",
                    "en": "Seagrass meadows: species, cover, dominance, fauna and threats."
                  },
                  "link": "#/dashboard/ervas",
                  "textoLink": {
                    "pt": "Ver no dashboard",
                    "en": "See in the dashboard"
                  }
                },
                {
                  "icone": "pessoas",
                  "titulo": {
                    "pt": "Entidades",
                    "en": "Organisations"
                  },
                  "texto": {
                    "pt": "Organizações e técnicos autorizados a recolher dados. Cada registo entra como pendente até ser validado pela gestão do sistema.",
                    "en": "Organisations and staff authorised to collect data. Each registration stays pending until the system managers validate it."
                  },
                  "link": "#/dashboard/entidades",
                  "textoLink": {
                    "pt": "Ver no dashboard",
                    "en": "See in the dashboard"
                  }
                }
              ]
            },
            {
              "id": "b6",
              "tipo": "texto_imagem",
              "eyebrow": {
                "pt": "Ervas marinhas",
                "en": "Seagrass"
              },
              "titulo": {
                "pt": "Também debaixo de água",
                "en": "Under water too"
              },
              "lado": "esquerda",
              "imagem": "https://commons.wikimedia.org/wiki/Special:FilePath/Sanc0209_-_Flickr_-_NOAA_Photo_Library.jpg?width=1800",
              "legenda": {
                "pt": "Pradaria de ervas marinhas · Foto: Heather Dine, NOAA (domínio público)",
                "en": "Seagrass meadow · Photo: Heather Dine, NOAA (public domain)"
              },
              "texto": {
                "pt": "Os tapetes de ervas marinhas protegem a costa, abrigam peixes e crustáceos e guardam carbono. A ficha de ervas marinhas regista as espécies, a cobertura, a dominância, a fauna e as ameaças de cada tapete.",
                "en": "Seagrass meadows protect the coast, shelter fish and crustaceans and store carbon. The seagrass form records the species, cover, dominance, fauna and threats of each meadow."
              }
            },
            {
              "id": "b7",
              "tipo": "botoes",
              "fundo": "escuro",
              "titulo": {
                "pt": "Precisa de um relatório?",
                "en": "Need a report?"
              },
              "texto": {
                "pt": "Escolha as fichas e os filtros e descarregue o relatório em PDF ou Excel.",
                "en": "Choose the forms and filters and download the report as PDF or Excel."
              },
              "botoes": [
                {
                  "texto": {
                    "pt": "Gerar relatório",
                    "en": "Create a report"
                  },
                  "link": "#/dashboard/relatorios",
                  "estilo": "primario"
                },
                {
                  "texto": {
                    "pt": "Documentos",
                    "en": "Documents"
                  },
                  "link": "#/documentos",
                  "estilo": "claro"
                }
              ]
            }
          ]
        }
      ]
    },
    {
      "id": "dashboard",
      "titulo": "Dashboard",
      "icone": "grafico",
      "descricao": {
        "pt": "Indicadores, gráficos e mapas das sete fichas. Use os filtros para escolher a província, o ano ou a entidade; cada gráfico pode ver-se como tabela e exportar-se em JPG.",
        "en": "Indicators, charts and maps for the seven forms. Use the filters to choose the province, year or organisation; every chart can be shown as a table and exported as JPG."
      },
      "abas": [
        {
          "id": "visao",
          "titulo": {
            "pt": "Visão geral",
            "en": "Overview"
          },
          "icone": "casa",
          "blocos": [
            {
              "id": "f1mrg",
              "tipo": "filtros",
              "campos": [
                "provincia",
                "ano",
                "entidade"
              ],
              "fixo": true
            },
            {
              "id": "n2g0j",
              "tipo": "numeros",
              "colunas": 4,
              "itens": [
                {
                  "rotulo": {
                    "pt": "Registos em todas as fichas",
                    "en": "Records in all forms"
                  },
                  "dataset": "*",
                  "metrica": "contagem",
                  "icone": "doc",
                  "destaque": true,
                  "nota": {
                    "pt": "Viveiros, áreas degradadas, restauração, monitoria, levantamento e ervas marinhas",
                    "en": "Nurseries, degraded areas, restoration, monitoring, survey and seagrass"
                  }
                },
                {
                  "rotulo": {
                    "pt": "Áreas de restauração",
                    "en": "Restoration areas"
                  },
                  "dataset": "restauracao",
                  "metrica": "contagem",
                  "icone": "folha",
                  "cor": "#2F9E6B"
                },
                {
                  "rotulo": {
                    "pt": "Hectares em restauração",
                    "en": "Hectares under restoration"
                  },
                  "dataset": "restauracao",
                  "metrica": "soma",
                  "campo": "area_total",
                  "sufixo": "ha",
                  "icone": "mapa",
                  "cor": "#1F6F8B"
                },
                {
                  "rotulo": {
                    "pt": "Entidades validadas",
                    "en": "Validated organisations"
                  },
                  "dataset": "entidades",
                  "metrica": "contagem",
                  "filtros": [
                    {
                      "campo": "estado_entidade",
                      "op": "=",
                      "valor": "validado"
                    }
                  ],
                  "icone": "pessoas",
                  "cor": "#8C6BB1"
                }
              ]
            },
            {
              "id": "g37rh",
              "tipo": "grafico",
              "titulo": {
                "pt": "Registos por ficha",
                "en": "Records by form"
              },
              "dataset": "*",
              "tipoGrafico": "barras",
              "dimensao": "_dataset",
              "metrica": "contagem",
              "altura": 340,
              "largura": "metade"
            },
            {
              "id": "g4tnl",
              "tipo": "grafico",
              "titulo": {
                "pt": "Registos por província e ficha",
                "en": "Records by province and form"
              },
              "dataset": "*",
              "tipoGrafico": "empilhado",
              "dimensao": "_provincia",
              "serie": "_dataset",
              "metrica": "contagem",
              "altura": 340,
              "largura": "metade"
            },
            {
              "id": "g5fvk",
              "tipo": "grafico",
              "titulo": {
                "pt": "Evolução anual dos registos",
                "en": "Records per year"
              },
              "dataset": "*",
              "tipoGrafico": "area",
              "dimensao": "_ano",
              "serie": "_dataset",
              "metrica": "contagem",
              "altura": 340,
              "largura": "metade"
            },
            {
              "id": "g6nfg",
              "tipo": "grafico",
              "titulo": {
                "pt": "Entidades com mais registos",
                "en": "Organisations with most records"
              },
              "dataset": "*",
              "tipoGrafico": "barrasH",
              "dimensao": "_entidade",
              "metrica": "contagem",
              "topN": 10,
              "altura": 340,
              "largura": "metade"
            },
            {
              "id": "m7ns4",
              "tipo": "mapa",
              "titulo": {
                "pt": "Mapa de todas as fichas",
                "en": "Map of all forms"
              },
              "descricao": {
                "pt": "Clique num polígono para aproximar. Mude o mapa de fundo no canto superior direito.",
                "en": "Click a polygon to zoom in. Change the basemap in the top-right corner."
              },
              "base": "satelite",
              "altura": 520,
              "largura": "inteira",
              "camadas": [
                {
                  "dataset": "viveiros",
                  "tabela": "main",
                  "titulo": {
                    "pt": "Viveiros",
                    "en": "Nurseries"
                  }
                },
                {
                  "dataset": "degradadas",
                  "tabela": "main",
                  "titulo": {
                    "pt": "Áreas degradadas",
                    "en": "Degraded areas"
                  }
                },
                {
                  "dataset": "restauracao",
                  "tabela": "main",
                  "titulo": {
                    "pt": "Restauração",
                    "en": "Restoration"
                  }
                },
                {
                  "dataset": "monitoria",
                  "tabela": "main",
                  "titulo": {
                    "pt": "Monitoria",
                    "en": "Monitoring"
                  }
                },
                {
                  "dataset": "levantamento",
                  "tabela": "registro_plot",
                  "titulo": {
                    "pt": "Levantamento ecológico",
                    "en": "Ecological survey"
                  }
                },
                {
                  "dataset": "ervas",
                  "tabela": "main",
                  "titulo": {
                    "pt": "Ervas marinhas",
                    "en": "Seagrass"
                  }
                }
              ]
            }
          ]
        },
        {
          "id": "restauracao",
          "titulo": {
            "pt": "Restauração",
            "en": "Restoration"
          },
          "icone": "folha",
          "texto": {
            "pt": "Projectos de restauração: técnicas, espécies, material vegetal, participantes e financiamento.",
            "en": "Restoration projects: techniques, species, plant material, participants and funding."
          },
          "blocos": [
            {
              "id": "f83ij",
              "tipo": "filtros",
              "campos": [
                "provincia",
                "ano",
                "entidade"
              ],
              "fixo": true
            },
            {
              "id": "n9leg",
              "tipo": "numeros",
              "colunas": 4,
              "itens": [
                {
                  "rotulo": {
                    "pt": "Registos de restauração",
                    "en": "Restoration records"
                  },
                  "dataset": "restauracao",
                  "metrica": "contagem",
                  "icone": "doc",
                  "destaque": true
                },
                {
                  "rotulo": {
                    "pt": "Área total proposta para a restauração",
                    "en": "Total area proposed for restoration"
                  },
                  "dataset": "restauracao",
                  "tabela": "main",
                  "metrica": "soma",
                  "campo": "area_total",
                  "icone": "mapa",
                  "sufixo": "ha",
                  "cor": "#1F6F8B"
                },
                {
                  "rotulo": {
                    "pt": "Homens",
                    "en": "Men"
                  },
                  "dataset": "restauracao",
                  "tabela": "main",
                  "metrica": "soma",
                  "campo": "num_homens",
                  "icone": "pessoas",
                  "sufixo": "",
                  "cor": "#8C6BB1"
                },
                {
                  "rotulo": {
                    "pt": "Mulheres",
                    "en": "Women"
                  },
                  "dataset": "restauracao",
                  "tabela": "main",
                  "metrica": "soma",
                  "campo": "num_mulheres",
                  "icone": "pessoas",
                  "sufixo": "",
                  "cor": "#D4A017"
                }
              ]
            },
            {
              "id": "gazf1",
              "tipo": "grafico",
              "titulo": {
                "pt": "Registos por província",
                "en": "Records by province"
              },
              "dataset": "restauracao",
              "tabela": "main",
              "tipoGrafico": "barrasH",
              "dimensao": "_provincia",
              "metrica": "contagem",
              "altura": 320,
              "largura": "metade"
            },
            {
              "id": "gbvnq",
              "tipo": "grafico",
              "titulo": {
                "pt": "Registos por ano",
                "en": "Records by year"
              },
              "dataset": "restauracao",
              "tabela": "main",
              "tipoGrafico": "linhas",
              "dimensao": "_ano",
              "metrica": "contagem",
              "altura": 320,
              "largura": "metade"
            },
            {
              "id": "gch7p",
              "tipo": "grafico",
              "titulo": {
                "pt": "Técnica de restauração anteriormente tentada",
                "en": "Restoration technique tried before"
              },
              "dataset": "restauracao",
              "tabela": "main",
              "tipoGrafico": "barrasH",
              "dimensao": "tecnica_restauracao_previas",
              "metrica": "contagem",
              "topN": 12,
              "ordenar": "valor",
              "altura": 288,
              "largura": "metade",
              "descricao": {
                "pt": "Pergunta de escolha múltipla: um registo pode contar em várias barras.",
                "en": "Multiple-choice question: one record can count in several bars."
              }
            },
            {
              "id": "gdcji",
              "tipo": "grafico",
              "titulo": {
                "pt": "Técnicas aplicadas para a restauração da área",
                "en": "Restoration techniques applied"
              },
              "dataset": "restauracao",
              "tabela": "main",
              "tipoGrafico": "barrasH",
              "dimensao": "tecnica_restauracao_usadas",
              "metrica": "contagem",
              "topN": 12,
              "ordenar": "valor",
              "altura": 288,
              "largura": "metade",
              "descricao": {
                "pt": "Pergunta de escolha múltipla: um registo pode contar em várias barras.",
                "en": "Multiple-choice question: one record can count in several bars."
              }
            },
            {
              "id": "gexv7",
              "tipo": "grafico",
              "titulo": {
                "pt": "Espécies de mangal presentes na área",
                "en": "Mangrove species present"
              },
              "dataset": "restauracao",
              "tabela": "main",
              "tipoGrafico": "barrasH",
              "dimensao": "especies_presentes",
              "metrica": "contagem",
              "topN": 12,
              "ordenar": "valor",
              "altura": 400,
              "largura": "metade",
              "descricao": {
                "pt": "Pergunta de escolha múltipla: um registo pode contar em várias barras.",
                "en": "Multiple-choice question: one record can count in several bars."
              }
            },
            {
              "id": "gfz5a",
              "tipo": "grafico",
              "titulo": {
                "pt": "Espécies de mangal mais abundantes na área",
                "en": "Most abundant mangrove species"
              },
              "dataset": "restauracao",
              "tabela": "main",
              "tipoGrafico": "barrasH",
              "dimensao": "especies_abundantes",
              "metrica": "contagem",
              "topN": 12,
              "ordenar": "valor",
              "altura": 400,
              "largura": "metade",
              "descricao": {
                "pt": "Pergunta de escolha múltipla: um registo pode contar em várias barras.",
                "en": "Multiple-choice question: one record can count in several bars."
              }
            },
            {
              "id": "gg14d",
              "tipo": "grafico",
              "titulo": {
                "pt": "Espécies de mangal utilizadas para a restauração",
                "en": "Mangrove species used for restoration"
              },
              "dataset": "restauracao",
              "tabela": "main",
              "tipoGrafico": "barrasH",
              "dimensao": "especies_utilizadas",
              "metrica": "contagem",
              "topN": 12,
              "ordenar": "valor",
              "altura": 400,
              "largura": "metade",
              "descricao": {
                "pt": "Pergunta de escolha múltipla: um registo pode contar em várias barras.",
                "en": "Multiple-choice question: one record can count in several bars."
              }
            },
            {
              "id": "ghlog",
              "tipo": "grafico",
              "titulo": {
                "pt": "Estado de protecção da área antes do início do projecto",
                "en": "Protection status before the project"
              },
              "dataset": "restauracao",
              "tabela": "main",
              "tipoGrafico": "barras",
              "dimensao": "estado_protecao_anterior",
              "metrica": "contagem",
              "topN": 0,
              "ordenar": "valor",
              "altura": 320,
              "largura": "metade",
              "descricao": ""
            },
            {
              "id": "giuhx",
              "tipo": "grafico",
              "titulo": {
                "pt": "Tipo de formação obtida",
                "en": "Type of training"
              },
              "dataset": "restauracao",
              "tabela": "main",
              "tipoGrafico": "barrasH",
              "dimensao": "tipo_formacao",
              "metrica": "contagem",
              "topN": 12,
              "ordenar": "valor",
              "altura": 288,
              "largura": "metade",
              "descricao": {
                "pt": "Pergunta de escolha múltipla: um registo pode contar em várias barras.",
                "en": "Multiple-choice question: one record can count in several bars."
              }
            },
            {
              "id": "gj320",
              "tipo": "grafico",
              "titulo": {
                "pt": "Objectivos ecológicos",
                "en": "Ecological objectives"
              },
              "dataset": "restauracao",
              "tabela": "main",
              "tipoGrafico": "barrasH",
              "dimensao": "objectivos_ecologicos",
              "metrica": "contagem",
              "topN": 12,
              "ordenar": "valor",
              "altura": 456,
              "largura": "metade",
              "descricao": {
                "pt": "Pergunta de escolha múltipla: um registo pode contar em várias barras.",
                "en": "Multiple-choice question: one record can count in several bars."
              }
            },
            {
              "id": "gk9or",
              "tipo": "grafico",
              "titulo": {
                "pt": "Partes interessadas responsáveis pelo projecto: tipo de entidade",
                "en": "Stakeholders responsible for the project: type of organisation"
              },
              "descricao": {
                "pt": "Tabela «Partes interessadas responsáveis pelo projecto» · número de linhas",
                "en": "Table “Stakeholders responsible for the project” · number of rows"
              },
              "dataset": "restauracao",
              "tabela": "partes_interessadas_rpt",
              "tipoGrafico": "barrasH",
              "dimensao": "tipo_parte_interessada",
              "metrica": "contagem",
              "topN": 12,
              "altura": 340,
              "largura": "metade"
            },
            {
              "id": "glsrl",
              "tipo": "grafico",
              "titulo": {
                "pt": "Partes interessadas executoras das actividades do projecto: tipo de entidade",
                "en": "Stakeholders implementing the project: type of organisation"
              },
              "descricao": {
                "pt": "Tabela «Partes interessadas executoras das actividades do projecto» · número de linhas",
                "en": "Table “Stakeholders implementing the project” · number of rows"
              },
              "dataset": "restauracao",
              "tabela": "partes_executoras_rpt",
              "tipoGrafico": "barrasH",
              "dimensao": "tipo_parte_executora",
              "metrica": "contagem",
              "topN": 12,
              "altura": 340,
              "largura": "metade"
            },
            {
              "id": "gmmps",
              "tipo": "grafico",
              "titulo": {
                "pt": "Quantidade utilizada por espécie",
                "en": "Quantity used by species"
              },
              "descricao": {
                "pt": "Tabela «Material vegetal utilizado» · soma",
                "en": "Table “Plant material used” · sum"
              },
              "dataset": "restauracao",
              "tabela": "material_vegetal",
              "tipoGrafico": "barrasH",
              "dimensao": "especie_material",
              "metrica": "soma",
              "campoMetrica": "quantidade_material",
              "topN": 12,
              "altura": 340,
              "largura": "metade"
            },
            {
              "id": "gnbkz",
              "tipo": "grafico",
              "titulo": {
                "pt": "Percentagem de apoio por tipo de financiador",
                "en": "Share of funding by type of funder"
              },
              "descricao": {
                "pt": "Tabela «Identifique as entidades que disponibilizaram apoio financeiro ao…» · média",
                "en": "Table “Organisations that funded the project” · mean"
              },
              "dataset": "restauracao",
              "tabela": "financiadores_grp",
              "tipoGrafico": "barrasH",
              "dimensao": "tipo_financiador",
              "metrica": "media",
              "campoMetrica": "percentagem_aporte",
              "topN": 12,
              "altura": 340,
              "largura": "metade"
            },
            {
              "id": "mof48",
              "tipo": "mapa",
              "titulo": {
                "pt": "Onde estão os registos de restauração",
                "en": "Where the restoration records are"
              },
              "base": "satelite",
              "altura": 460,
              "largura": "inteira",
              "camadas": [
                {
                  "dataset": "restauracao",
                  "tabela": "main"
                }
              ]
            },
            {
              "id": "tpw0k",
              "tipo": "tabela",
              "titulo": {
                "pt": "Registos",
                "en": "Records"
              },
              "dataset": "restauracao",
              "tabela": "main",
              "linhasPorPagina": 10,
              "pesquisa": true,
              "descarregar": true,
              "largura": "inteira"
            }
          ]
        },
        {
          "id": "monitoria",
          "titulo": {
            "pt": "Monitoria",
            "en": "Monitoring"
          },
          "icone": "grafico",
          "texto": {
            "pt": "Visitas de monitoria às áreas restauradas: sobrevivência, crescimento, regeneração, fauna e ameaças.",
            "en": "Monitoring visits to restored areas: survival, growth, regeneration, fauna and threats."
          },
          "blocos": [
            {
              "id": "fqsp3",
              "tipo": "filtros",
              "campos": [
                "provincia",
                "ano",
                "entidade"
              ],
              "fixo": true
            },
            {
              "id": "nrgmy",
              "tipo": "numeros",
              "colunas": 4,
              "itens": [
                {
                  "rotulo": {
                    "pt": "Registos de monitoria",
                    "en": "Monitoring records"
                  },
                  "dataset": "monitoria",
                  "metrica": "contagem",
                  "icone": "doc",
                  "destaque": true
                },
                {
                  "rotulo": {
                    "pt": "Taxa de sobrevivência global (média)",
                    "en": "Overall survival rate (mean)"
                  },
                  "dataset": "monitoria",
                  "tabela": "main",
                  "metrica": "media",
                  "campo": "sobrevivencia_media",
                  "icone": "grafico",
                  "sufixo": "%",
                  "decimais": 1,
                  "barraMax": 100,
                  "faixas": [
                    {
                      "min": 0,
                      "rotulo": {
                        "pt": "Baixa",
                        "en": "Low"
                      },
                      "cor": "#C8553D"
                    },
                    {
                      "min": 50,
                      "rotulo": {
                        "pt": "Moderada",
                        "en": "Moderate"
                      },
                      "cor": "#E8A317"
                    },
                    {
                      "min": 75,
                      "rotulo": {
                        "pt": "Boa",
                        "en": "Good"
                      },
                      "cor": "#1E8A4C"
                    }
                  ],
                  "cor": "#1F6F8B"
                },
                {
                  "rotulo": {
                    "pt": "Regeneração natural total",
                    "en": "Total natural regeneration"
                  },
                  "dataset": "monitoria",
                  "tabela": "main",
                  "metrica": "soma",
                  "campo": "regeneracao_total",
                  "icone": "folha",
                  "sufixo": "",
                  "cor": "#8C6BB1"
                },
                {
                  "rotulo": {
                    "pt": "Nº estimado de mudas necessárias",
                    "en": "Estimated seedlings needed"
                  },
                  "dataset": "monitoria",
                  "tabela": "main",
                  "metrica": "soma",
                  "campo": "mudas_replantio",
                  "icone": "folha",
                  "sufixo": "",
                  "cor": "#D4A017"
                }
              ]
            },
            {
              "id": "gssoy",
              "tipo": "grafico",
              "titulo": {
                "pt": "Registos por província",
                "en": "Records by province"
              },
              "dataset": "monitoria",
              "tabela": "main",
              "tipoGrafico": "barrasH",
              "dimensao": "_provincia",
              "metrica": "contagem",
              "altura": 320,
              "largura": "metade"
            },
            {
              "id": "gt18a",
              "tipo": "grafico",
              "titulo": {
                "pt": "Registos por ano",
                "en": "Records by year"
              },
              "dataset": "monitoria",
              "tabela": "main",
              "tipoGrafico": "linhas",
              "dimensao": "_ano",
              "metrica": "contagem",
              "altura": 320,
              "largura": "metade"
            },
            {
              "id": "guyqb",
              "tipo": "grafico",
              "titulo": {
                "pt": "Ameaças observadas",
                "en": "Threats observed"
              },
              "dataset": "monitoria",
              "tabela": "main",
              "tipoGrafico": "barrasH",
              "dimensao": "ameacas_observadas",
              "metrica": "contagem",
              "topN": 12,
              "ordenar": "valor",
              "altura": 372,
              "largura": "metade",
              "descricao": {
                "pt": "Pergunta de escolha múltipla: um registo pode contar em várias barras.",
                "en": "Multiple-choice question: one record can count in several bars."
              }
            },
            {
              "id": "gvdrf",
              "tipo": "grafico",
              "titulo": {
                "pt": "Tipo de visita",
                "en": "Type of visit"
              },
              "dataset": "monitoria",
              "tabela": "main",
              "tipoGrafico": "anel",
              "dimensao": "visita",
              "metrica": "contagem",
              "topN": 0,
              "ordenar": "opcoes",
              "altura": 320,
              "largura": "metade",
              "descricao": ""
            },
            {
              "id": "gw4uk",
              "tipo": "grafico",
              "titulo": {
                "pt": "Tempo de restauração",
                "en": "Restoration age"
              },
              "dataset": "monitoria",
              "tabela": "main",
              "tipoGrafico": "anel",
              "dimensao": "temp_monitoria",
              "metrica": "contagem",
              "topN": 0,
              "ordenar": "opcoes",
              "altura": 320,
              "largura": "metade",
              "descricao": ""
            },
            {
              "id": "gxrwn",
              "tipo": "grafico",
              "titulo": {
                "pt": "É necessário replantio",
                "en": "Is replanting needed"
              },
              "dataset": "monitoria",
              "tabela": "main",
              "tipoGrafico": "anel",
              "dimensao": "replantio_necessario",
              "metrica": "contagem",
              "topN": 0,
              "ordenar": "opcoes",
              "altura": 320,
              "largura": "metade",
              "descricao": ""
            },
            {
              "id": "gyljt",
              "tipo": "grafico",
              "titulo": {
                "pt": "Frequência de monitoria",
                "en": "Monitoring frequency"
              },
              "dataset": "monitoria",
              "tabela": "main",
              "tipoGrafico": "anel",
              "dimensao": "freq_monitoria",
              "metrica": "contagem",
              "topN": 0,
              "ordenar": "opcoes",
              "altura": 320,
              "largura": "metade",
              "descricao": ""
            },
            {
              "id": "gznv2",
              "tipo": "grafico",
              "titulo": {
                "pt": "Taxa de sobrevivência da quadrícula por espécie principal plantada",
                "en": "Plot survival rate by main species planted"
              },
              "descricao": {
                "pt": "Tabela «Quadrículas de monitoria» · média",
                "en": "Table “Monitoring plots” · mean"
              },
              "dataset": "monitoria",
              "tabela": "parcelas",
              "tipoGrafico": "barrasH",
              "dimensao": "especie_parcela",
              "metrica": "media",
              "campoMetrica": "sobrevivencia_parcela",
              "topN": 12,
              "altura": 340,
              "largura": "metade"
            },
            {
              "id": "g100gt",
              "tipo": "grafico",
              "titulo": {
                "pt": "Taxa de sobrevivência por espécie plantada",
                "en": "Survival rate by species planted"
              },
              "descricao": {
                "pt": "Tabela «Sobrevivência e regeneração por espécie» · média",
                "en": "Table “Survival and regeneration by species” · mean"
              },
              "dataset": "monitoria",
              "tabela": "especie_q",
              "tipoGrafico": "barrasH",
              "dimensao": "especies",
              "metrica": "media",
              "campoMetrica": "taxa_s",
              "topN": 12,
              "altura": 340,
              "largura": "metade"
            },
            {
              "id": "g116ec",
              "tipo": "grafico",
              "titulo": {
                "pt": "Diâmetro por espécie",
                "en": "Diameter by species"
              },
              "descricao": {
                "pt": "Tabela «Medições de plantas» · média",
                "en": "Table “Plant measurements” · mean"
              },
              "dataset": "monitoria",
              "tabela": "medicoes",
              "tipoGrafico": "barrasH",
              "dimensao": "especies_1",
              "metrica": "media",
              "campoMetrica": "diametro",
              "topN": 12,
              "altura": 340,
              "largura": "metade"
            },
            {
              "id": "m12swa",
              "tipo": "mapa",
              "titulo": {
                "pt": "Onde estão os registos de monitoria",
                "en": "Where the monitoring records are"
              },
              "base": "satelite",
              "altura": 460,
              "largura": "inteira",
              "camadas": [
                {
                  "dataset": "monitoria",
                  "tabela": "main"
                },
                {
                  "dataset": "monitoria",
                  "tabela": "parcelas"
                }
              ]
            },
            {
              "id": "t13nca",
              "tipo": "tabela",
              "titulo": {
                "pt": "Registos",
                "en": "Records"
              },
              "dataset": "monitoria",
              "tabela": "main",
              "linhasPorPagina": 10,
              "pesquisa": true,
              "descarregar": true,
              "largura": "inteira"
            }
          ]
        },
        {
          "id": "viveiros",
          "titulo": {
            "pt": "Viveiros",
            "en": "Nurseries"
          },
          "icone": "folha",
          "texto": {
            "pt": "Viveiros de mangal: localização, capacidade, espécies produzidas e mudas distribuídas.",
            "en": "Mangrove nurseries: location, capacity, species produced and seedlings distributed."
          },
          "blocos": [
            {
              "id": "f14cf4",
              "tipo": "filtros",
              "campos": [
                "provincia",
                "ano",
                "entidade"
              ],
              "fixo": true
            },
            {
              "id": "n152v4",
              "tipo": "numeros",
              "colunas": 4,
              "itens": [
                {
                  "rotulo": {
                    "pt": "Registos de viveiros",
                    "en": "Nurseries records"
                  },
                  "dataset": "viveiros",
                  "metrica": "contagem",
                  "icone": "doc",
                  "destaque": true
                },
                {
                  "rotulo": {
                    "pt": "Homens",
                    "en": "Men"
                  },
                  "dataset": "viveiros",
                  "tabela": "main",
                  "metrica": "soma",
                  "campo": "num_homens",
                  "icone": "pessoas",
                  "sufixo": "",
                  "cor": "#1F6F8B"
                },
                {
                  "rotulo": {
                    "pt": "Mulheres",
                    "en": "Women"
                  },
                  "dataset": "viveiros",
                  "tabela": "main",
                  "metrica": "soma",
                  "campo": "num_mulheres",
                  "icone": "pessoas",
                  "sufixo": "",
                  "cor": "#8C6BB1"
                },
                {
                  "rotulo": {
                    "pt": "Capacidade instalada de produção",
                    "en": "Installed production capacity"
                  },
                  "dataset": "viveiros",
                  "tabela": "main",
                  "metrica": "soma",
                  "campo": "capacidade_instalada",
                  "icone": "folha",
                  "sufixo": "",
                  "cor": "#D4A017"
                }
              ]
            },
            {
              "id": "g16vkz",
              "tipo": "grafico",
              "titulo": {
                "pt": "Registos por província",
                "en": "Records by province"
              },
              "dataset": "viveiros",
              "tabela": "main",
              "tipoGrafico": "barrasH",
              "dimensao": "_provincia",
              "metrica": "contagem",
              "altura": 320,
              "largura": "metade"
            },
            {
              "id": "g17iqz",
              "tipo": "grafico",
              "titulo": {
                "pt": "Registos por ano",
                "en": "Records by year"
              },
              "dataset": "viveiros",
              "tabela": "main",
              "tipoGrafico": "linhas",
              "dimensao": "_ano",
              "metrica": "contagem",
              "altura": 320,
              "largura": "metade"
            },
            {
              "id": "g18cnl",
              "tipo": "grafico",
              "titulo": {
                "pt": "Tipo de estufa utilizada",
                "en": "Type of greenhouse used"
              },
              "dataset": "viveiros",
              "tabela": "main",
              "tipoGrafico": "anel",
              "dimensao": "tipo_estufa",
              "metrica": "contagem",
              "topN": 0,
              "ordenar": "opcoes",
              "altura": 320,
              "largura": "metade",
              "descricao": ""
            },
            {
              "id": "g19aew",
              "tipo": "grafico",
              "titulo": {
                "pt": "Que tipo de apoio foram providenciados pela entidade financiadora",
                "en": "Type of support provided by the funder"
              },
              "dataset": "viveiros",
              "tabela": "main",
              "tipoGrafico": "barrasH",
              "dimensao": "tipo_apoio",
              "metrica": "contagem",
              "topN": 12,
              "ordenar": "valor",
              "altura": 372,
              "largura": "metade",
              "descricao": {
                "pt": "Pergunta de escolha múltipla: um registo pode contar em várias barras.",
                "en": "Multiple-choice question: one record can count in several bars."
              }
            },
            {
              "id": "g1arja",
              "tipo": "grafico",
              "titulo": {
                "pt": "Fonte de água para irrigação",
                "en": "Irrigation water source"
              },
              "dataset": "viveiros",
              "tabela": "main",
              "tipoGrafico": "anel",
              "dimensao": "fonte_agua_irrigacao",
              "metrica": "contagem",
              "topN": 0,
              "ordenar": "opcoes",
              "altura": 320,
              "largura": "metade",
              "descricao": ""
            },
            {
              "id": "g1bdra",
              "tipo": "grafico",
              "titulo": {
                "pt": "Principais desafios enfrentados",
                "en": "Main challenges faced"
              },
              "dataset": "viveiros",
              "tabela": "main",
              "tipoGrafico": "barrasH",
              "dimensao": "desafios_enfrentados",
              "metrica": "contagem",
              "topN": 12,
              "ordenar": "valor",
              "altura": 344,
              "largura": "metade",
              "descricao": {
                "pt": "Pergunta de escolha múltipla: um registo pode contar em várias barras.",
                "en": "Multiple-choice question: one record can count in several bars."
              }
            },
            {
              "id": "g1c6j7",
              "tipo": "grafico",
              "titulo": {
                "pt": "Necessidades prioritárias",
                "en": "Priority needs"
              },
              "dataset": "viveiros",
              "tabela": "main",
              "tipoGrafico": "barrasH",
              "dimensao": "necessidades_prioritarias",
              "metrica": "contagem",
              "topN": 12,
              "ordenar": "valor",
              "altura": 344,
              "largura": "metade",
              "descricao": {
                "pt": "Pergunta de escolha múltipla: um registo pode contar em várias barras.",
                "en": "Multiple-choice question: one record can count in several bars."
              }
            },
            {
              "id": "g1d405",
              "tipo": "grafico",
              "titulo": {
                "pt": "Indique o tipo de entidade financiadora e o nome completo",
                "en": "Type and full name of the funder"
              },
              "dataset": "viveiros",
              "tabela": "main",
              "tipoGrafico": "barrasH",
              "dimensao": "financiadores",
              "metrica": "contagem",
              "topN": 12,
              "ordenar": "valor",
              "altura": 400,
              "largura": "metade",
              "descricao": {
                "pt": "Pergunta de escolha múltipla: um registo pode contar em várias barras.",
                "en": "Multiple-choice question: one record can count in several bars."
              }
            },
            {
              "id": "g1e0zw",
              "tipo": "grafico",
              "titulo": {
                "pt": "O viveiro é permanente ou temporário",
                "en": "Is the nursery permanent or temporary"
              },
              "dataset": "viveiros",
              "tabela": "main",
              "tipoGrafico": "anel",
              "dimensao": "tempo",
              "metrica": "contagem",
              "topN": 0,
              "ordenar": "opcoes",
              "altura": 320,
              "largura": "metade",
              "descricao": ""
            },
            {
              "id": "g1fnjm",
              "tipo": "grafico",
              "titulo": {
                "pt": "Número de mudas actualmente disponíveis por seleccione a espécie actualmente produzida",
                "en": "Seedlings currently available by species currently produced"
              },
              "descricao": {
                "pt": "Tabela «Espécies produzidas» · soma",
                "en": "Table “Species produced” · sum"
              },
              "dataset": "viveiros",
              "tabela": "registo_especies",
              "tipoGrafico": "barrasH",
              "dimensao": "especies_produzidas",
              "metrica": "soma",
              "campoMetrica": "mudas_disponiveis",
              "topN": 12,
              "altura": 340,
              "largura": "metade"
            },
            {
              "id": "m1gnz8",
              "tipo": "mapa",
              "titulo": {
                "pt": "Onde estão os registos de viveiros",
                "en": "Where the nurseries records are"
              },
              "base": "satelite",
              "altura": 460,
              "largura": "inteira",
              "camadas": [
                {
                  "dataset": "viveiros",
                  "tabela": "main"
                }
              ]
            },
            {
              "id": "t1h6ib",
              "tipo": "tabela",
              "titulo": {
                "pt": "Registos",
                "en": "Records"
              },
              "dataset": "viveiros",
              "tabela": "main",
              "linhasPorPagina": 10,
              "pesquisa": true,
              "descarregar": true,
              "largura": "inteira"
            }
          ]
        },
        {
          "id": "degradadas",
          "titulo": {
            "pt": "Áreas degradadas",
            "en": "Degraded areas"
          },
          "icone": "info",
          "texto": {
            "pt": "Áreas de mangal degradado registadas no terreno: nível de degradação, sinais, causas e espécies.",
            "en": "Degraded mangrove areas recorded in the field: degradation level, signs, causes and species."
          },
          "blocos": [
            {
              "id": "f1itr5",
              "tipo": "filtros",
              "campos": [
                "provincia",
                "ano",
                "entidade"
              ],
              "fixo": true
            },
            {
              "id": "n1jgts",
              "tipo": "numeros",
              "colunas": 4,
              "itens": [
                {
                  "rotulo": {
                    "pt": "Registos de áreas degradadas",
                    "en": "Degraded areas records"
                  },
                  "dataset": "degradadas",
                  "metrica": "contagem",
                  "icone": "doc",
                  "destaque": true
                },
                {
                  "rotulo": {
                    "pt": "Províncias com registos",
                    "en": "Provinces with records"
                  },
                  "dataset": "degradadas",
                  "metrica": "distintos",
                  "campo": "_provincia",
                  "icone": "mapa",
                  "barraMax": 7,
                  "nota": {
                    "pt": "de 7 províncias costeiras",
                    "en": "of 7 coastal provinces"
                  },
                  "cor": "#1F6F8B"
                },
                {
                  "rotulo": {
                    "pt": "Entidades",
                    "en": "Organisations"
                  },
                  "dataset": "degradadas",
                  "metrica": "distintos",
                  "campo": "_entidade",
                  "icone": "pessoas",
                  "cor": "#8C6BB1"
                }
              ]
            },
            {
              "id": "g1kxg3",
              "tipo": "grafico",
              "titulo": {
                "pt": "Registos por província",
                "en": "Records by province"
              },
              "dataset": "degradadas",
              "tabela": "main",
              "tipoGrafico": "barrasH",
              "dimensao": "_provincia",
              "metrica": "contagem",
              "altura": 320,
              "largura": "metade"
            },
            {
              "id": "g1lds3",
              "tipo": "grafico",
              "titulo": {
                "pt": "Registos por ano",
                "en": "Records by year"
              },
              "dataset": "degradadas",
              "tabela": "main",
              "tipoGrafico": "linhas",
              "dimensao": "_ano",
              "metrica": "contagem",
              "altura": 320,
              "largura": "metade"
            },
            {
              "id": "g1m8kg",
              "tipo": "grafico",
              "titulo": {
                "pt": "Espécies de mangal presentes na área",
                "en": "Mangrove species present"
              },
              "dataset": "degradadas",
              "tabela": "main",
              "tipoGrafico": "barrasH",
              "dimensao": "especies_presentes",
              "metrica": "contagem",
              "topN": 12,
              "ordenar": "valor",
              "altura": 400,
              "largura": "metade",
              "descricao": {
                "pt": "Pergunta de escolha múltipla: um registo pode contar em várias barras.",
                "en": "Multiple-choice question: one record can count in several bars."
              }
            },
            {
              "id": "g1nako",
              "tipo": "grafico",
              "titulo": {
                "pt": "Espécies de mangal mais abatidas na área",
                "en": "Mangrove species most cut in the area"
              },
              "dataset": "degradadas",
              "tabela": "main",
              "tipoGrafico": "barrasH",
              "dimensao": "especies_abatidas",
              "metrica": "contagem",
              "topN": 12,
              "ordenar": "valor",
              "altura": 400,
              "largura": "metade",
              "descricao": {
                "pt": "Pergunta de escolha múltipla: um registo pode contar em várias barras.",
                "en": "Multiple-choice question: one record can count in several bars."
              }
            },
            {
              "id": "g1o7sg",
              "tipo": "grafico",
              "titulo": {
                "pt": "Causas: actividades de produção e extracção",
                "en": "Causes: production and extraction activities"
              },
              "dataset": "degradadas",
              "tabela": "main",
              "tipoGrafico": "barrasH",
              "dimensao": "causa_degradacao_actividades_de_producao_e_extraccao",
              "metrica": "contagem",
              "topN": 12,
              "ordenar": "valor",
              "altura": 344,
              "largura": "metade",
              "descricao": {
                "pt": "Pergunta de escolha múltipla: um registo pode contar em várias barras.",
                "en": "Multiple-choice question: one record can count in several bars."
              }
            },
            {
              "id": "g1prxq",
              "tipo": "grafico",
              "titulo": {
                "pt": "Causas: factores naturais e climáticos",
                "en": "Causes: natural and climatic factors"
              },
              "dataset": "degradadas",
              "tabela": "main",
              "tipoGrafico": "barrasH",
              "dimensao": "causa_degradacao_factores_naturais_e_climaticos",
              "metrica": "contagem",
              "topN": 12,
              "ordenar": "valor",
              "altura": 316,
              "largura": "metade",
              "descricao": {
                "pt": "Pergunta de escolha múltipla: um registo pode contar em várias barras.",
                "en": "Multiple-choice question: one record can count in several bars."
              }
            },
            {
              "id": "g1qmg4",
              "tipo": "grafico",
              "titulo": {
                "pt": "Causas: infraestruturas e uso do solo",
                "en": "Causes: infrastructure and land use"
              },
              "dataset": "degradadas",
              "tabela": "main",
              "tipoGrafico": "barrasH",
              "dimensao": "causa_degradacao_infraestruturas_e_uso_do_solo",
              "metrica": "contagem",
              "topN": 12,
              "ordenar": "valor",
              "altura": 316,
              "largura": "metade",
              "descricao": {
                "pt": "Pergunta de escolha múltipla: um registo pode contar em várias barras.",
                "en": "Multiple-choice question: one record can count in several bars."
              }
            },
            {
              "id": "g1racd",
              "tipo": "grafico",
              "titulo": {
                "pt": "Causas: processos físicos e ecológicos",
                "en": "Causes: physical and ecological processes"
              },
              "dataset": "degradadas",
              "tabela": "main",
              "tipoGrafico": "barrasH",
              "dimensao": "causa_degradacao_processos_fisicos_e_ecologicos",
              "metrica": "contagem",
              "topN": 12,
              "ordenar": "valor",
              "altura": 176,
              "largura": "metade",
              "descricao": {
                "pt": "Pergunta de escolha múltipla: um registo pode contar em várias barras.",
                "en": "Multiple-choice question: one record can count in several bars."
              }
            },
            {
              "id": "g1shkc",
              "tipo": "grafico",
              "titulo": {
                "pt": "Qual é o nível de degradação observado",
                "en": "Observed level of degradation"
              },
              "dataset": "degradadas",
              "tabela": "main",
              "tipoGrafico": "anel",
              "dimensao": "nivel_degradacao",
              "metrica": "contagem",
              "topN": 0,
              "ordenar": "opcoes",
              "altura": 320,
              "largura": "metade",
              "descricao": ""
            },
            {
              "id": "g1tcoy",
              "tipo": "grafico",
              "titulo": {
                "pt": "Tipo de solo dominante",
                "en": "Dominant soil type"
              },
              "dataset": "degradadas",
              "tabela": "main",
              "tipoGrafico": "anel",
              "dimensao": "tipo_solo_mangal",
              "metrica": "contagem",
              "topN": 0,
              "ordenar": "opcoes",
              "altura": 320,
              "largura": "metade",
              "descricao": ""
            },
            {
              "id": "g1u27n",
              "tipo": "grafico",
              "titulo": {
                "pt": "Partes interessadas executoras do levantamento de áreas degradadas: tipo de entidade",
                "en": "Stakeholders who carried out the survey: type of organisation"
              },
              "descricao": {
                "pt": "Tabela «Partes interessadas executoras do levantamento de áreas degradadas» · número de linhas",
                "en": "Table “Stakeholders who carried out the survey” · number of rows"
              },
              "dataset": "degradadas",
              "tabela": "executores_rpt",
              "tipoGrafico": "barrasH",
              "dimensao": "tipo_executor",
              "metrica": "contagem",
              "topN": 12,
              "altura": 340,
              "largura": "metade"
            },
            {
              "id": "g1vicq",
              "tipo": "grafico",
              "titulo": {
                "pt": "Partes interessadas que disponibilizaram apoio financeiro ao…: tipo de entidade",
                "en": "Stakeholders who funded the survey: type of organisation"
              },
              "descricao": {
                "pt": "Tabela «Partes interessadas que disponibilizaram apoio financeiro ao…» · número de linhas",
                "en": "Table “Stakeholders who funded the survey” · number of rows"
              },
              "dataset": "degradadas",
              "tabela": "financiadores_rpt",
              "tipoGrafico": "barrasH",
              "dimensao": "tipo_financiador",
              "metrica": "contagem",
              "topN": 12,
              "altura": 340,
              "largura": "metade"
            },
            {
              "id": "m1wh8w",
              "tipo": "mapa",
              "titulo": {
                "pt": "Onde estão os registos de áreas degradadas",
                "en": "Where the degraded areas records are"
              },
              "base": "satelite",
              "altura": 460,
              "largura": "inteira",
              "camadas": [
                {
                  "dataset": "degradadas",
                  "tabela": "main"
                }
              ]
            },
            {
              "id": "t1xkt5",
              "tipo": "tabela",
              "titulo": {
                "pt": "Registos",
                "en": "Records"
              },
              "dataset": "degradadas",
              "tabela": "main",
              "linhasPorPagina": 10,
              "pesquisa": true,
              "descarregar": true,
              "largura": "inteira"
            }
          ]
        },
        {
          "id": "levantamento",
          "titulo": {
            "pt": "Levantamento ecológico",
            "en": "Ecological survey"
          },
          "icone": "procurar",
          "texto": {
            "pt": "Estrutura da floresta em quadrículas: espécies, medições das árvores e regeneração natural.",
            "en": "Forest structure in plots: species, tree measurements and natural regeneration."
          },
          "blocos": [
            {
              "id": "f1y1lo",
              "tipo": "filtros",
              "campos": [
                "provincia",
                "ano",
                "entidade"
              ],
              "fixo": true
            },
            {
              "id": "n1zqu6",
              "tipo": "numeros",
              "colunas": 4,
              "itens": [
                {
                  "rotulo": {
                    "pt": "Registos de levantamento ecológico",
                    "en": "Ecological survey records"
                  },
                  "dataset": "levantamento",
                  "metrica": "contagem",
                  "icone": "doc",
                  "destaque": true
                },
                {
                  "rotulo": {
                    "pt": "Numero de regenerações",
                    "en": "Number of recruits"
                  },
                  "dataset": "levantamento",
                  "tabela": "Regenera",
                  "metrica": "soma",
                  "campo": "individuos",
                  "icone": "grafico",
                  "sufixo": "",
                  "cor": "#1F6F8B"
                },
                {
                  "rotulo": {
                    "pt": "Províncias com registos",
                    "en": "Provinces with records"
                  },
                  "dataset": "levantamento",
                  "metrica": "distintos",
                  "campo": "_provincia",
                  "icone": "mapa",
                  "barraMax": 7,
                  "nota": {
                    "pt": "de 7 províncias costeiras",
                    "en": "of 7 coastal provinces"
                  },
                  "cor": "#8C6BB1"
                },
                {
                  "rotulo": {
                    "pt": "Entidades",
                    "en": "Organisations"
                  },
                  "dataset": "levantamento",
                  "metrica": "distintos",
                  "campo": "_entidade",
                  "icone": "pessoas",
                  "cor": "#D4A017"
                }
              ]
            },
            {
              "id": "g203i7",
              "tipo": "grafico",
              "titulo": {
                "pt": "Registos por província",
                "en": "Records by province"
              },
              "dataset": "levantamento",
              "tabela": "main",
              "tipoGrafico": "barrasH",
              "dimensao": "_provincia",
              "metrica": "contagem",
              "altura": 320,
              "largura": "metade"
            },
            {
              "id": "g21alv",
              "tipo": "grafico",
              "titulo": {
                "pt": "Registos por ano",
                "en": "Records by year"
              },
              "dataset": "levantamento",
              "tabela": "main",
              "tipoGrafico": "linhas",
              "dimensao": "_ano",
              "metrica": "contagem",
              "altura": 320,
              "largura": "metade"
            },
            {
              "id": "g22rnj",
              "tipo": "grafico",
              "titulo": {
                "pt": "O levantamento está ligado a alguma área registada",
                "en": "Is the survey linked to a registered area"
              },
              "dataset": "levantamento",
              "tabela": "main",
              "tipoGrafico": "anel",
              "dimensao": "tipo_area_ligada",
              "metrica": "contagem",
              "topN": 0,
              "ordenar": "opcoes",
              "altura": 320,
              "largura": "metade",
              "descricao": ""
            },
            {
              "id": "g23uj2",
              "tipo": "grafico",
              "titulo": {
                "pt": "Temperatura da água por especie dominante",
                "en": "Water temperature by dominant species"
              },
              "descricao": {
                "pt": "Tabela «Informações da quadrícula» · média",
                "en": "Table “Plot information” · mean"
              },
              "dataset": "levantamento",
              "tabela": "registro_plot",
              "tipoGrafico": "barrasH",
              "dimensao": "especie",
              "metrica": "media",
              "campoMetrica": "temp",
              "topN": 12,
              "altura": 340,
              "largura": "metade"
            },
            {
              "id": "g24ibt",
              "tipo": "grafico",
              "titulo": {
                "pt": "Medições: espécie",
                "en": "Measurements: species"
              },
              "descricao": {
                "pt": "Tabela «Medições» · número de linhas",
                "en": "Table “Measurements” · number of rows"
              },
              "dataset": "levantamento",
              "tabela": "Medicoes",
              "tipoGrafico": "barrasH",
              "dimensao": "MALGAL_1",
              "metrica": "contagem",
              "topN": 12,
              "altura": 340,
              "largura": "metade"
            },
            {
              "id": "g25tsq",
              "tipo": "grafico",
              "titulo": {
                "pt": "Numero de regenerações por espécie",
                "en": "Number of recruits by species"
              },
              "descricao": {
                "pt": "Tabela «Regeneração» · soma",
                "en": "Table “Regeneration” · sum"
              },
              "dataset": "levantamento",
              "tabela": "Regenera",
              "tipoGrafico": "barrasH",
              "dimensao": "MALGAL_2",
              "metrica": "soma",
              "campoMetrica": "individuos",
              "topN": 12,
              "altura": 340,
              "largura": "metade"
            },
            {
              "id": "m26v32",
              "tipo": "mapa",
              "titulo": {
                "pt": "Onde estão os registos de levantamento ecológico",
                "en": "Where the ecological survey records are"
              },
              "base": "satelite",
              "altura": 460,
              "largura": "inteira",
              "camadas": [
                {
                  "dataset": "levantamento",
                  "tabela": "registro_plot"
                }
              ]
            },
            {
              "id": "t27vr5",
              "tipo": "tabela",
              "titulo": {
                "pt": "Registos",
                "en": "Records"
              },
              "dataset": "levantamento",
              "tabela": "main",
              "linhasPorPagina": 10,
              "pesquisa": true,
              "descarregar": true,
              "largura": "inteira"
            }
          ]
        },
        {
          "id": "ervas",
          "titulo": {
            "pt": "Ervas marinhas",
            "en": "Seagrass"
          },
          "icone": "onda",
          "texto": {
            "pt": "Tapetes de ervas marinhas: espécies, cobertura, dominância, fauna e ameaças.",
            "en": "Seagrass meadows: species, cover, dominance, fauna and threats."
          },
          "blocos": [
            {
              "id": "f28m7h",
              "tipo": "filtros",
              "campos": [
                "provincia",
                "ano",
                "entidade"
              ],
              "fixo": true
            },
            {
              "id": "n29ls7",
              "tipo": "numeros",
              "colunas": 4,
              "itens": [
                {
                  "rotulo": {
                    "pt": "Registos de ervas marinhas",
                    "en": "Seagrass records"
                  },
                  "dataset": "ervas",
                  "metrica": "contagem",
                  "icone": "doc",
                  "destaque": true
                },
                {
                  "rotulo": {
                    "pt": "Cobertura total estimada de ervas marinhas",
                    "en": "Estimated total seagrass cover"
                  },
                  "dataset": "ervas",
                  "tabela": "main",
                  "metrica": "soma",
                  "campo": "cobertura_total",
                  "icone": "onda",
                  "sufixo": "",
                  "cor": "#1F6F8B"
                },
                {
                  "rotulo": {
                    "pt": "Províncias com registos",
                    "en": "Provinces with records"
                  },
                  "dataset": "ervas",
                  "metrica": "distintos",
                  "campo": "_provincia",
                  "icone": "mapa",
                  "barraMax": 7,
                  "nota": {
                    "pt": "de 7 províncias costeiras",
                    "en": "of 7 coastal provinces"
                  },
                  "cor": "#8C6BB1"
                },
                {
                  "rotulo": {
                    "pt": "Entidades",
                    "en": "Organisations"
                  },
                  "dataset": "ervas",
                  "metrica": "distintos",
                  "campo": "_entidade",
                  "icone": "pessoas",
                  "cor": "#D4A017"
                }
              ]
            },
            {
              "id": "g2av6r",
              "tipo": "grafico",
              "titulo": {
                "pt": "Registos por província",
                "en": "Records by province"
              },
              "dataset": "ervas",
              "tabela": "main",
              "tipoGrafico": "barrasH",
              "dimensao": "_provincia",
              "metrica": "contagem",
              "altura": 320,
              "largura": "metade"
            },
            {
              "id": "g2bxr8",
              "tipo": "grafico",
              "titulo": {
                "pt": "Registos por ano",
                "en": "Records by year"
              },
              "dataset": "ervas",
              "tabela": "main",
              "tipoGrafico": "linhas",
              "dimensao": "_ano",
              "metrica": "contagem",
              "altura": 320,
              "largura": "metade"
            },
            {
              "id": "g2cas1",
              "tipo": "grafico",
              "titulo": {
                "pt": "Espécies de Ervas Marinhas presentes",
                "en": "Seagrass species present"
              },
              "dataset": "ervas",
              "tabela": "main",
              "tipoGrafico": "barrasH",
              "dimensao": "registro_especies",
              "metrica": "contagem",
              "topN": 12,
              "ordenar": "valor",
              "altura": 456,
              "largura": "metade",
              "descricao": {
                "pt": "Pergunta de escolha múltipla: um registo pode contar em várias barras.",
                "en": "Multiple-choice question: one record can count in several bars."
              }
            },
            {
              "id": "g2di0h",
              "tipo": "grafico",
              "titulo": {
                "pt": "Indique as principais ameaças que o tapete tem sofrido",
                "en": "Main threats to the meadow"
              },
              "dataset": "ervas",
              "tabela": "main",
              "tipoGrafico": "barrasH",
              "dimensao": "ameacas",
              "metrica": "contagem",
              "topN": 12,
              "ordenar": "valor",
              "altura": 344,
              "largura": "metade",
              "descricao": {
                "pt": "Pergunta de escolha múltipla: um registo pode contar em várias barras.",
                "en": "Multiple-choice question: one record can count in several bars."
              }
            },
            {
              "id": "g2ed6n",
              "tipo": "grafico",
              "titulo": {
                "pt": "Tipo de solo dominante",
                "en": "Dominant soil type"
              },
              "dataset": "ervas",
              "tabela": "main",
              "tipoGrafico": "anel",
              "dimensao": "tipo_solo",
              "metrica": "contagem",
              "topN": 0,
              "ordenar": "opcoes",
              "altura": 320,
              "largura": "metade",
              "descricao": ""
            },
            {
              "id": "g2fs75",
              "tipo": "grafico",
              "titulo": {
                "pt": "Frequência diária de inundação pela maré",
                "en": "Daily tidal flooding frequency"
              },
              "dataset": "ervas",
              "tabela": "main",
              "tipoGrafico": "anel",
              "dimensao": "inundacao_frequencia",
              "metrica": "contagem",
              "topN": 0,
              "ordenar": "opcoes",
              "altura": 320,
              "largura": "metade",
              "descricao": ""
            },
            {
              "id": "g2gmcj",
              "tipo": "grafico",
              "titulo": {
                "pt": "Existe fauna presente",
                "en": "Fauna present"
              },
              "dataset": "ervas",
              "tabela": "main",
              "tipoGrafico": "barrasH",
              "dimensao": "fauna_presente",
              "metrica": "contagem",
              "topN": 12,
              "ordenar": "valor",
              "altura": 372,
              "largura": "metade",
              "descricao": {
                "pt": "Pergunta de escolha múltipla: um registo pode contar em várias barras.",
                "en": "Multiple-choice question: one record can count in several bars."
              }
            },
            {
              "id": "g2hj0m",
              "tipo": "grafico",
              "titulo": {
                "pt": "Exposição a ondas ou vento",
                "en": "Exposure to waves or wind"
              },
              "dataset": "ervas",
              "tabela": "main",
              "tipoGrafico": "anel",
              "dimensao": "exposicao",
              "metrica": "contagem",
              "topN": 0,
              "ordenar": "opcoes",
              "altura": 320,
              "largura": "metade",
              "descricao": ""
            },
            {
              "id": "g2ik3h",
              "tipo": "grafico",
              "titulo": {
                "pt": "Estas actividades tem/tiveram algum apoio externo",
                "en": "Have these activities had external funding"
              },
              "dataset": "ervas",
              "tabela": "main",
              "tipoGrafico": "anel",
              "dimensao": "financiamento",
              "metrica": "contagem",
              "topN": 0,
              "ordenar": "opcoes",
              "altura": 320,
              "largura": "metade",
              "descricao": ""
            },
            {
              "id": "g2jhi1",
              "tipo": "grafico",
              "titulo": {
                "pt": "Esta área está sob gestão de alguma entidade",
                "en": "Is the area managed by an organisation"
              },
              "dataset": "ervas",
              "tabela": "main",
              "tipoGrafico": "anel",
              "dimensao": "iniciativa_de_gestao",
              "metrica": "contagem",
              "topN": 0,
              "ordenar": "opcoes",
              "altura": 320,
              "largura": "metade",
              "descricao": ""
            },
            {
              "id": "g2koxb",
              "tipo": "grafico",
              "titulo": {
                "pt": "Por cada espécie seleccionada deve se indicar a Estimativa da…: indique o nível de dominância para: …",
                "en": "Relative abundance of each selected species: dominance level"
              },
              "descricao": {
                "pt": "Tabela «Por cada espécie seleccionada deve se indicar a Estimativa da…» · número de linhas",
                "en": "Table “Relative abundance of each selected species” · number of rows"
              },
              "dataset": "ervas",
              "tabela": "dominancia",
              "tipoGrafico": "barrasH",
              "dimensao": "escala_dominancia",
              "metrica": "contagem",
              "topN": 12,
              "altura": 340,
              "largura": "metade"
            },
            {
              "id": "g2lhkm",
              "tipo": "grafico",
              "titulo": {
                "pt": "Entidades que gerem a área: tipo de entidade",
                "en": "Organisations managing the area: type of organisation"
              },
              "descricao": {
                "pt": "Tabela «Entidades que gerem a área» · número de linhas",
                "en": "Table “Organisations managing the area” · number of rows"
              },
              "dataset": "ervas",
              "tabela": "gestores_rpt",
              "tipoGrafico": "barrasH",
              "dimensao": "tipo_entidade_gestora",
              "metrica": "contagem",
              "topN": 12,
              "altura": 340,
              "largura": "metade"
            },
            {
              "id": "g2mk5f",
              "tipo": "grafico",
              "titulo": {
                "pt": "Entidade que forneceram apoio: tipo de entidade",
                "en": "Organisation providing support: type of organisation"
              },
              "descricao": {
                "pt": "Tabela «Entidade que forneceram apoio» · número de linhas",
                "en": "Table “Organisation providing support” · number of rows"
              },
              "dataset": "ervas",
              "tabela": "apoio_externo_rpt",
              "tipoGrafico": "barrasH",
              "dimensao": "tipo_entidade_apoio",
              "metrica": "contagem",
              "topN": 12,
              "altura": 340,
              "largura": "inteira"
            },
            {
              "id": "m2n8lj",
              "tipo": "mapa",
              "titulo": {
                "pt": "Onde estão os registos de ervas marinhas",
                "en": "Where the seagrass records are"
              },
              "base": "satelite",
              "altura": 460,
              "largura": "inteira",
              "camadas": [
                {
                  "dataset": "ervas",
                  "tabela": "main"
                }
              ]
            },
            {
              "id": "t2o4rd",
              "tipo": "tabela",
              "titulo": {
                "pt": "Registos",
                "en": "Records"
              },
              "dataset": "ervas",
              "tabela": "main",
              "linhasPorPagina": 10,
              "pesquisa": true,
              "descarregar": true,
              "largura": "inteira"
            }
          ]
        },
        {
          "id": "entidades",
          "titulo": {
            "pt": "Entidades",
            "en": "Organisations"
          },
          "icone": "pessoas",
          "texto": {
            "pt": "Organizações e técnicos autorizados a recolher dados. Cada registo entra como pendente até ser validado pela gestão do sistema.",
            "en": "Organisations and staff authorised to collect data. Each registration stays pending until the system managers validate it."
          },
          "blocos": [
            {
              "id": "f2pgew",
              "tipo": "filtros",
              "campos": [
                "provincia",
                "ano",
                "entidade"
              ],
              "fixo": true
            },
            {
              "id": "n2q2d2",
              "tipo": "numeros",
              "colunas": 4,
              "itens": [
                {
                  "rotulo": {
                    "pt": "Registos de entidades",
                    "en": "Organisations records"
                  },
                  "dataset": "entidades",
                  "metrica": "contagem",
                  "icone": "doc",
                  "destaque": true
                },
                {
                  "rotulo": {
                    "pt": "Províncias com registos",
                    "en": "Provinces with records"
                  },
                  "dataset": "entidades",
                  "metrica": "distintos",
                  "campo": "_provincia",
                  "icone": "mapa",
                  "barraMax": 7,
                  "nota": {
                    "pt": "de 7 províncias costeiras",
                    "en": "of 7 coastal provinces"
                  },
                  "cor": "#1F6F8B"
                },
                {
                  "rotulo": {
                    "pt": "Entidades",
                    "en": "Organisations"
                  },
                  "dataset": "entidades",
                  "metrica": "distintos",
                  "campo": "_entidade",
                  "icone": "pessoas",
                  "cor": "#8C6BB1"
                }
              ]
            },
            {
              "id": "g2r8kd",
              "tipo": "grafico",
              "titulo": {
                "pt": "Registos por província",
                "en": "Records by province"
              },
              "dataset": "entidades",
              "tabela": "main",
              "tipoGrafico": "barrasH",
              "dimensao": "_provincia",
              "metrica": "contagem",
              "altura": 320,
              "largura": "metade"
            },
            {
              "id": "g2sm2k",
              "tipo": "grafico",
              "titulo": {
                "pt": "Registos por ano",
                "en": "Records by year"
              },
              "dataset": "entidades",
              "tabela": "main",
              "tipoGrafico": "linhas",
              "dimensao": "_ano",
              "metrica": "contagem",
              "altura": 320,
              "largura": "metade"
            },
            {
              "id": "g2tv0p",
              "tipo": "grafico",
              "titulo": {
                "pt": "Estado da entidade",
                "en": "Organisation status"
              },
              "dataset": "entidades",
              "tabela": "main",
              "tipoGrafico": "anel",
              "dimensao": "estado_entidade",
              "metrica": "contagem",
              "topN": 0,
              "ordenar": "opcoes",
              "altura": 320,
              "largura": "metade",
              "descricao": ""
            },
            {
              "id": "g2u6z8",
              "tipo": "grafico",
              "titulo": {
                "pt": "Tipo de entidade",
                "en": "Type of organisation"
              },
              "dataset": "entidades",
              "tabela": "main",
              "tipoGrafico": "barrasH",
              "dimensao": "tipo_entidade",
              "metrica": "contagem",
              "topN": 0,
              "ordenar": "valor",
              "altura": 400,
              "largura": "metade",
              "descricao": ""
            },
            {
              "id": "g2v87x",
              "tipo": "grafico",
              "titulo": {
                "pt": "Técnicos que vão preencher as fichas: estado do técnico",
                "en": "Staff who will fill in the forms: staff status"
              },
              "descricao": {
                "pt": "Tabela «Técnicos que vão preencher as fichas» · número de linhas",
                "en": "Table “Staff who will fill in the forms” · number of rows"
              },
              "dataset": "entidades",
              "tabela": "tecnicos",
              "tipoGrafico": "barrasH",
              "dimensao": "estado_tecnico",
              "metrica": "contagem",
              "topN": 12,
              "altura": 340,
              "largura": "inteira"
            },
            {
              "id": "t2wixc",
              "tipo": "tabela",
              "titulo": {
                "pt": "Registos",
                "en": "Records"
              },
              "dataset": "entidades",
              "tabela": "main",
              "linhasPorPagina": 10,
              "pesquisa": true,
              "descarregar": true,
              "largura": "inteira"
            }
          ]
        },
        {
          "id": "relatorios",
          "titulo": {
            "pt": "Relatórios",
            "en": "Reports"
          },
          "icone": "pdf",
          "blocos": [
            {
              "id": "f8",
              "tipo": "filtros",
              "campos": [
                "provincia",
                "ano",
                "entidade"
              ],
              "fixo": true
            },
            {
              "id": "r9",
              "tipo": "relatorios",
              "titulo": {
                "pt": "Gerar relatórios",
                "en": "Create reports"
              },
              "intro": {
                "pt": "O **relatório analisado** junta os indicadores e todos os gráficos do dashboard, cada um com a sua tabela. Os **dados completos** trazem todos os registos das fichas escolhidas, incluindo as tabelas relacionadas (repetições). Os dados pessoais dos técnicos nunca são incluídos.",
                "en": "The **analysed report** brings together the indicators and every dashboard chart, each with its table. The **complete data** includes every record of the chosen forms, with their related tables (repeats). Staff personal data is never included."
              },
              "tituloRelatorio": {
                "pt": "Relatório do Sistema Nacional de Gestão de Dados sobre Ecossistemas Costeiros",
                "en": "National Data Management System for Coastal Ecosystems report"
              }
            }
          ]
        }
      ]
    },
    {
      "id": "documentos",
      "titulo": {
        "pt": "Documentos",
        "en": "Documents"
      },
      "icone": "doc",
      "descricao": {
        "pt": "Fichas de campo, manuais, relatórios e outros documentos do sistema.",
        "en": "Field forms, manuals, reports and other system documents."
      },
      "abas": [
        {
          "id": "lista",
          "titulo": {
            "pt": "Documentos",
            "en": "Documents"
          },
          "blocos": [
            {
              "id": "fda",
              "tipo": "formularios",
              "titulo": {
                "pt": "Fichas de campo",
                "en": "Field forms"
              },
              "intro": {
                "pt": "Abra cada ficha directamente no aplicativo de campo **ArcGIS Survey123**. No computador, use o código QR com o telemóvel.",
                "en": "Open each form directly in the **ArcGIS Survey123** field app. On a computer, scan the QR code with your phone."
              },
              "qr": true,
              "itens": [
                {
                  "titulo": {
                    "pt": "Registo de Entidades e Técnicos",
                    "en": "Organisation and Staff Registration"
                  },
                  "descricao": {
                    "pt": "Organizações e técnicos autorizados a recolher dados. Cada registo entra como pendente até ser validado pela gestão do sistema.",
                    "en": "Organisations and staff authorised to collect data. Each registration stays pending until the system managers validate it."
                  },
                  "link": "https://survey123.arcgis.app/?itemID=c756eca5487f4d1dbafb60c4b483d3c7",
                  "web": true,
                  "icone": "pessoas",
                  "etiqueta": {
                    "pt": "Entidades",
                    "en": "Organisations"
                  }
                },
                {
                  "titulo": {
                    "pt": "Registo de Viveiros de Mangal",
                    "en": "Mangrove Nursery Registration"
                  },
                  "descricao": {
                    "pt": "Viveiros de mangal: localização, capacidade, espécies produzidas e mudas distribuídas.",
                    "en": "Mangrove nurseries: location, capacity, species produced and seedlings distributed."
                  },
                  "link": "https://survey123.arcgis.app/?itemID=c756eca5487f4d1dbafb60c4b483d3c7",
                  "web": true,
                  "icone": "folha",
                  "etiqueta": {
                    "pt": "Viveiros",
                    "en": "Nurseries"
                  }
                },
                {
                  "titulo": {
                    "pt": "Registo de Áreas Degradadas de Mangal",
                    "en": "Degraded Mangrove Area Registration"
                  },
                  "descricao": {
                    "pt": "Áreas de mangal degradado registadas no terreno: nível de degradação, sinais, causas e espécies.",
                    "en": "Degraded mangrove areas recorded in the field: degradation level, signs, causes and species."
                  },
                  "link": "https://survey123.arcgis.app/?itemID=c756eca5487f4d1dbafb60c4b483d3c7",
                  "web": true,
                  "icone": "info",
                  "etiqueta": {
                    "pt": "Áreas degradadas",
                    "en": "Degraded areas"
                  }
                },
                {
                  "titulo": {
                    "pt": "Registo de Áreas de Restauração de Mangal",
                    "en": "Mangrove Restoration Area Registration"
                  },
                  "descricao": {
                    "pt": "Projectos de restauração: técnicas, espécies, material vegetal, participantes e financiamento.",
                    "en": "Restoration projects: techniques, species, plant material, participants and funding."
                  },
                  "link": "https://survey123.arcgis.app/?itemID=c756eca5487f4d1dbafb60c4b483d3c7",
                  "web": true,
                  "icone": "folha",
                  "etiqueta": {
                    "pt": "Restauração",
                    "en": "Restoration"
                  }
                },
                {
                  "titulo": {
                    "pt": "Monitoria das Áreas de Restauração de Mangal",
                    "en": "Monitoring of Restoration Areas"
                  },
                  "descricao": {
                    "pt": "Visitas de monitoria às áreas restauradas: sobrevivência, crescimento, regeneração, fauna e ameaças.",
                    "en": "Monitoring visits to restored areas: survival, growth, regeneration, fauna and threats."
                  },
                  "link": "https://survey123.arcgis.app/?itemID=c756eca5487f4d1dbafb60c4b483d3c7",
                  "web": true,
                  "icone": "grafico",
                  "etiqueta": {
                    "pt": "Monitoria",
                    "en": "Monitoring"
                  }
                },
                {
                  "titulo": {
                    "pt": "Levantamento Ecológico de Mangal",
                    "en": "Mangrove Ecological Survey"
                  },
                  "descricao": {
                    "pt": "Estrutura da floresta em quadrículas: espécies, medições das árvores e regeneração natural.",
                    "en": "Forest structure in plots: species, tree measurements and natural regeneration."
                  },
                  "link": "https://survey123.arcgis.app/?itemID=c756eca5487f4d1dbafb60c4b483d3c7",
                  "web": true,
                  "icone": "procurar",
                  "etiqueta": {
                    "pt": "Levantamento ecológico",
                    "en": "Ecological survey"
                  }
                },
                {
                  "titulo": {
                    "pt": "Registro de Ervas Marinhas",
                    "en": "Seagrass Registration"
                  },
                  "descricao": {
                    "pt": "Tapetes de ervas marinhas: espécies, cobertura, dominância, fauna e ameaças.",
                    "en": "Seagrass meadows: species, cover, dominance, fauna and threats."
                  },
                  "link": "https://survey123.arcgis.app/?itemID=c756eca5487f4d1dbafb60c4b483d3c7",
                  "web": true,
                  "icone": "onda",
                  "etiqueta": {
                    "pt": "Ervas marinhas",
                    "en": "Seagrass"
                  }
                }
              ]
            },
            {
              "id": "db",
              "tipo": "documentos",
              "titulo": {
                "pt": "Outros documentos",
                "en": "Other documents"
              },
              "pesquisa": true,
              "itens": []
            },
            {
              "id": "pc",
              "tipo": "perguntas",
              "titulo": {
                "pt": "Perguntas frequentes",
                "en": "Frequently asked questions"
              },
              "itens": [
                {
                  "pergunta": {
                    "pt": "De onde vêm os dados do portal?",
                    "en": "Where does the portal data come from?"
                  },
                  "resposta": {
                    "pt": "Das camadas (Feature Services) que o Survey123 cria no ArcGIS Online, uma por ficha. Enquanto uma ficha não estiver ligada, o portal mostra dados de demonstração.",
                    "en": "From the layers (Feature Services) that Survey123 creates on ArcGIS Online, one per form. Until a form is connected, the portal shows demo data."
                  }
                },
                {
                  "pergunta": {
                    "pt": "Com que frequência os dados são actualizados?",
                    "en": "How often is the data updated?"
                  },
                  "resposta": {
                    "pt": "Sempre que a página é aberta, o portal lê os registos mais recentes de cada camada.",
                    "en": "Every time the page is opened, the portal reads the latest records from each layer."
                  }
                },
                {
                  "pergunta": {
                    "pt": "Os relatórios incluem dados pessoais?",
                    "en": "Do the reports include personal data?"
                  },
                  "resposta": {
                    "pt": "Não. Nomes, telefones, e-mails e utilizadores dos técnicos ficam de fora das tabelas e dos descarregamentos.",
                    "en": "No. Staff names, phone numbers, emails and user names are left out of tables and downloads."
                  }
                }
              ]
            }
          ]
        }
      ]
    },
    {
      "id": "tecnica",
      "titulo": {
        "pt": "Área técnica",
        "en": "Technical area"
      },
      "icone": "ferramenta",
      "descricao": {
        "pt": "Formulários de campo, validação das entidades e dos técnicos, e estado das fontes de dados.",
        "en": "Field forms, validation of organisations and staff, and status of the data sources."
      },
      "abas": [
        {
          "id": "formularios",
          "titulo": {
            "pt": "Formulários",
            "en": "Forms"
          },
          "icone": "telemovel",
          "blocos": [
            {
              "id": "cd",
              "tipo": "cartoes",
              "colunas": 3,
              "fundo": "suave",
              "titulo": {
                "pt": "Antes de começar",
                "en": "Before you start"
              },
              "itens": [
                {
                  "icone": "baixar",
                  "titulo": {
                    "pt": "1. Instale a aplicação",
                    "en": "1. Install the app"
                  },
                  "texto": {
                    "pt": "Instale a **ArcGIS Survey123** no telemóvel ou tablet (Google Play ou App Store) e entre com a sua conta ArcGIS.",
                    "en": "Install **ArcGIS Survey123** on your phone or tablet (Google Play or App Store) and sign in with your ArcGIS account."
                  },
                  "link": "https://www.esri.com/en-us/arcgis/products/arcgis-survey123/resources",
                  "textoLink": {
                    "pt": "Descarregar",
                    "en": "Download"
                  }
                },
                {
                  "icone": "escudo",
                  "titulo": {
                    "pt": "2. Tenha o seu código",
                    "en": "2. Have your code ready"
                  },
                  "texto": {
                    "pt": "As fichas pedem o seu **código de técnico** (ex.: ENT-001-T01). Só técnicos de entidades validadas podem avançar.",
                    "en": "The forms ask for your **staff code** (e.g. ENT-001-T01). Only staff of validated organisations can continue."
                  }
                },
                {
                  "icone": "telemovel",
                  "titulo": {
                    "pt": "3. Abra a ficha",
                    "en": "3. Open the form"
                  },
                  "texto": {
                    "pt": "Toque em **Abrir no Survey123**. No computador, use o código QR ou abra no navegador.",
                    "en": "Tap **Open in Survey123**. On a computer, use the QR code or open it in the browser."
                  }
                }
              ]
            },
            {
              "id": "fe",
              "tipo": "formularios",
              "titulo": {
                "pt": "Fichas de campo",
                "en": "Field forms"
              },
              "intro": {
                "pt": "Cada ficha abre directamente na aplicação Survey123. Sem rede, os registos ficam na caixa de saída e são enviados quando houver ligação.",
                "en": "Each form opens directly in the Survey123 app. Without network, records stay in the outbox and are sent when there is a connection."
              },
              "qr": true,
              "itens": [
                {
                  "titulo": {
                    "pt": "Registo de Entidades e Técnicos",
                    "en": "Organisation and Staff Registration"
                  },
                  "descricao": {
                    "pt": "Organizações e técnicos autorizados a recolher dados. Cada registo entra como pendente até ser validado pela gestão do sistema.",
                    "en": "Organisations and staff authorised to collect data. Each registration stays pending until the system managers validate it."
                  },
                  "link": "https://survey123.arcgis.app/?itemID=c756eca5487f4d1dbafb60c4b483d3c7",
                  "web": true,
                  "icone": "pessoas",
                  "etiqueta": {
                    "pt": "Entidades",
                    "en": "Organisations"
                  }
                },
                {
                  "titulo": {
                    "pt": "Registo de Viveiros de Mangal",
                    "en": "Mangrove Nursery Registration"
                  },
                  "descricao": {
                    "pt": "Viveiros de mangal: localização, capacidade, espécies produzidas e mudas distribuídas.",
                    "en": "Mangrove nurseries: location, capacity, species produced and seedlings distributed."
                  },
                  "link": "https://survey123.arcgis.app/?itemID=c756eca5487f4d1dbafb60c4b483d3c7",
                  "web": true,
                  "icone": "folha",
                  "etiqueta": {
                    "pt": "Viveiros",
                    "en": "Nurseries"
                  }
                },
                {
                  "titulo": {
                    "pt": "Registo de Áreas Degradadas de Mangal",
                    "en": "Degraded Mangrove Area Registration"
                  },
                  "descricao": {
                    "pt": "Áreas de mangal degradado registadas no terreno: nível de degradação, sinais, causas e espécies.",
                    "en": "Degraded mangrove areas recorded in the field: degradation level, signs, causes and species."
                  },
                  "link": "https://survey123.arcgis.app/?itemID=c756eca5487f4d1dbafb60c4b483d3c7",
                  "web": true,
                  "icone": "info",
                  "etiqueta": {
                    "pt": "Áreas degradadas",
                    "en": "Degraded areas"
                  }
                },
                {
                  "titulo": {
                    "pt": "Registo de Áreas de Restauração de Mangal",
                    "en": "Mangrove Restoration Area Registration"
                  },
                  "descricao": {
                    "pt": "Projectos de restauração: técnicas, espécies, material vegetal, participantes e financiamento.",
                    "en": "Restoration projects: techniques, species, plant material, participants and funding."
                  },
                  "link": "https://survey123.arcgis.app/?itemID=c756eca5487f4d1dbafb60c4b483d3c7",
                  "web": true,
                  "icone": "folha",
                  "etiqueta": {
                    "pt": "Restauração",
                    "en": "Restoration"
                  }
                },
                {
                  "titulo": {
                    "pt": "Monitoria das Áreas de Restauração de Mangal",
                    "en": "Monitoring of Restoration Areas"
                  },
                  "descricao": {
                    "pt": "Visitas de monitoria às áreas restauradas: sobrevivência, crescimento, regeneração, fauna e ameaças.",
                    "en": "Monitoring visits to restored areas: survival, growth, regeneration, fauna and threats."
                  },
                  "link": "https://survey123.arcgis.app/?itemID=c756eca5487f4d1dbafb60c4b483d3c7",
                  "web": true,
                  "icone": "grafico",
                  "etiqueta": {
                    "pt": "Monitoria",
                    "en": "Monitoring"
                  }
                },
                {
                  "titulo": {
                    "pt": "Levantamento Ecológico de Mangal",
                    "en": "Mangrove Ecological Survey"
                  },
                  "descricao": {
                    "pt": "Estrutura da floresta em quadrículas: espécies, medições das árvores e regeneração natural.",
                    "en": "Forest structure in plots: species, tree measurements and natural regeneration."
                  },
                  "link": "https://survey123.arcgis.app/?itemID=c756eca5487f4d1dbafb60c4b483d3c7",
                  "web": true,
                  "icone": "procurar",
                  "etiqueta": {
                    "pt": "Levantamento ecológico",
                    "en": "Ecological survey"
                  }
                },
                {
                  "titulo": {
                    "pt": "Registro de Ervas Marinhas",
                    "en": "Seagrass Registration"
                  },
                  "descricao": {
                    "pt": "Tapetes de ervas marinhas: espécies, cobertura, dominância, fauna e ameaças.",
                    "en": "Seagrass meadows: species, cover, dominance, fauna and threats."
                  },
                  "link": "https://survey123.arcgis.app/?itemID=c756eca5487f4d1dbafb60c4b483d3c7",
                  "web": true,
                  "icone": "onda",
                  "etiqueta": {
                    "pt": "Ervas marinhas",
                    "en": "Seagrass"
                  }
                }
              ]
            }
          ]
        },
        {
          "id": "validacao",
          "titulo": {
            "pt": "Validação",
            "en": "Validation"
          },
          "icone": "escudo",
          "blocos": [
            {
              "id": "tf",
              "tipo": "texto",
              "titulo": {
                "pt": "Como funciona a validação",
                "en": "How validation works"
              },
              "texto": {
                "pt": "A validação faz-se em três aplicações, uma por separador:\n\n- **Entidades e técnicos:** a gestão confirma os registos de entidades e técnicos e muda o estado para **validado**, **rejeitado** ou **suspenso**. Depois disso, o notebook atribui os códigos e as fichas passam a aceitar os técnicos.\n- **Validação provincial:** cada validador provincial introduz o seu código de acesso e revê os registos da sua província.\n- **Validação nacional:** a gestão nacional revê todos os registos e dá a aprovação final.\n\nAs aplicações exigem entrar com uma conta ArcGIS com permissão. Se a entrada não aparecer dentro do portal, use o botão «Abrir numa nova janela».",
                "en": "Validation takes place in three apps, one per tab:\n\n- **Organisations and staff:** management checks organisation and staff registrations and sets their status to **validated**, **rejected** or **suspended**. The notebook then assigns the codes and the forms start accepting the staff.\n- **Provincial validation:** each provincial validator enters their access code and reviews the records of their province.\n- **National validation:** national management reviews all records and gives final approval.\n\nThe apps require signing in with an ArcGIS account with permission. If the sign-in does not appear inside the portal, use the «Open in a new window» button."
              }
            },
            {
              "id": "iv",
              "tipo": "incorporar_abas",
              "titulo": {
                "pt": "Aplicações de validação",
                "en": "Validation apps"
              },
              "altura": 820,
              "botaoAbrir": true,
              "itens": [
                {
                  "titulo": {
                    "pt": "Entidades e técnicos",
                    "en": "Organisations and staff"
                  },
                  "icone": "pessoas",
                  "url": "",
                  "descricao": {
                    "pt": "",
                    "en": ""
                  }
                },
                {
                  "titulo": {
                    "pt": "Validação provincial",
                    "en": "Provincial validation"
                  },
                  "icone": "mapa",
                  "url": "",
                  "descricao": {
                    "pt": "Introduza o código de acesso provincial que recebeu. Só aparecem os registos da sua província.",
                    "en": "Enter the provincial access code you received. Only the records of your province are shown."
                  }
                },
                {
                  "titulo": {
                    "pt": "Validação nacional",
                    "en": "National validation"
                  },
                  "icone": "escudo",
                  "url": "",
                  "descricao": {
                    "pt": "Validação final dos registos de todas as províncias, pela gestão nacional.",
                    "en": "Final validation of the records of all provinces, by national management."
                  }
                }
              ]
            }
          ]
        },
        {
          "id": "fontes",
          "titulo": {
            "pt": "Fontes de dados",
            "en": "Data sources"
          },
          "icone": "nuvem",
          "blocos": [
            {
              "id": "eh",
              "tipo": "estado_dados",
              "titulo": {
                "pt": "Ligação das fichas",
                "en": "Form connections"
              },
              "intro": {
                "pt": "Estado da ligação de cada ficha ao seu Feature Service. As ligações configuram-se na Gestão › Fontes de dados.",
                "en": "Connection status of each form to its Feature Service. Connections are set in Management › Data sources."
              }
            }
          ]
        }
      ]
    },
    {
      "id": "contacto",
      "titulo": {
        "pt": "Contacto",
        "en": "Contact"
      },
      "icone": "mail",
      "semCabecalho": true,
      "abas": [
        {
          "id": "contacto",
          "titulo": {
            "pt": "Contacto",
            "en": "Contact"
          },
          "blocos": [
            {
              "id": "ki",
              "tipo": "contacto",
              "eyebrow": {
                "pt": "Contacto",
                "en": "Contact"
              },
              "titulo": {
                "pt": "Vamos proteger o mangal e as ervas marinhas *em conjunto.*",
                "en": "Let's protect mangroves and seagrass *together.*"
              },
              "intro": {
                "pt": "Sistema Nacional de Gestão de Dados sobre Ecossistemas Costeiros. Escreva-nos com dúvidas sobre as fichas, o registo de entidades, os códigos de técnico ou os dados.",
                "en": "National Data Management System for Coastal Ecosystems. Write to us with questions about the forms, organisation registration, staff codes or the data."
              },
              "imagem": "https://commons.wikimedia.org/wiki/Special:FilePath/Mozambique_Mangroves.jpg?width=1800",
              "credito": {
                "pt": "Foto: Valentina Buj (CC BY-SA 2.0)",
                "en": "Photo: Valentina Buj (CC BY-SA 2.0)"
              },
              "escurecer": 55,
              "logos": [
                {
                  "imagem": "assets/img/inom.png",
                  "nome": "InOM"
                }
              ],
              "email": "",
              "telefone": "",
              "morada": {
                "pt": "Maputo, Moçambique",
                "en": "Maputo, Mozambique"
              },
              "horario": "",
              "formulario": true,
              "endpoint": "",
              "botao": {
                "pt": "Enviar mensagem",
                "en": "Send message"
              },
              "areas": [
                {
                  "texto": {
                    "pt": "Sugestão de melhoria",
                    "en": "Suggestion for improvement"
                  }
                },
                {
                  "texto": {
                    "pt": "Dúvida sobre as fichas",
                    "en": "Question about the forms"
                  }
                },
                {
                  "texto": {
                    "pt": "Registo de entidade ou técnico",
                    "en": "Organisation or staff registration"
                  }
                },
                {
                  "texto": {
                    "pt": "Dados e relatórios",
                    "en": "Data and reports"
                  }
                },
                {
                  "texto": {
                    "pt": "Outro assunto",
                    "en": "Other"
                  }
                }
              ],
              "pessoas": []
            }
          ]
        }
      ]
    }
  ],
  "dados": {
    "demo": false,
    "privados": [],
    "fontes": {
      "entidades": {
        "nome": {
          "pt": "Entidades",
          "en": "Organisations"
        },
        "url": "https://services-eu1.arcgis.com/7bcqzkVoQaSMzsRG/arcgis/rest/services/service_96452b5f56e74866863b2ba120d3e2d3/FeatureServer",
        "tabelas": {},
        "cor": ""
      },
      "viveiros": {
        "nome": {
          "pt": "Viveiros",
          "en": "Nurseries"
        },
        "url": "https://services-eu1.arcgis.com/7bcqzkVoQaSMzsRG/arcgis/rest/services/service_7e7ec269cd5148c5ba7358e457c7c170/FeatureServer",
        "tabelas": {},
        "cor": ""
      },
      "degradadas": {
        "nome": {
          "pt": "Áreas degradadas",
          "en": "Degraded areas"
        },
        "url": "https://services-eu1.arcgis.com/7bcqzkVoQaSMzsRG/arcgis/rest/services/service_0db6856121e242cca8d472670897b6cc/FeatureServer",
        "tabelas": {},
        "cor": ""
      },
      "restauracao": {
        "nome": {
          "pt": "Restauração",
          "en": "Restoration"
        },
        "url": "https://services-eu1.arcgis.com/7bcqzkVoQaSMzsRG/arcgis/rest/services/service_da6c42286c9341aba3c044afa708f1b7/FeatureServer",
        "tabelas": {},
        "cor": ""
      },
      "monitoria": {
        "nome": {
          "pt": "Monitoria",
          "en": "Monitoring"
        },
        "url": "https://services-eu1.arcgis.com/7bcqzkVoQaSMzsRG/arcgis/rest/services/service_1cd8b81044004a4fb2d5c2b2b202fc17/FeatureServer",
        "tabelas": {},
        "cor": ""
      },
      "levantamento": {
        "nome": {
          "pt": "Levantamento ecológico",
          "en": "Ecological survey"
        },
        "url": "https://services-eu1.arcgis.com/7bcqzkVoQaSMzsRG/arcgis/rest/services/service_dd3fab85ae084f3cb313d0f1b41d8b4c/FeatureServer",
        "tabelas": {},
        "cor": ""
      },
      "ervas": {
        "nome": {
          "pt": "Ervas marinhas",
          "en": "Seagrass"
        },
        "url": "https://services-eu1.arcgis.com/7bcqzkVoQaSMzsRG/arcgis/rest/services/service_0d028e7a203b465fb974f3f9ee9f58b4/FeatureServer",
        "tabelas": {},
        "cor": ""
      }
    },
    "validacao": {
      "activa": false,
      "niveis": [
        "nacional"
      ],
      "semCampos": "todos",
      "valor": "validado",
      "campos": {
        "distrital": "estado_distrital",
        "provincial": "estado_provincial",
        "nacional": "estado_nacional"
      },
      "porFicha": {
        "entidades": {
          "nacional": "estado_entidade"
        }
      }
    }
  },
  "github": {
    "owner": "",
    "repo": "",
    "branch": "main"
  }
};
