"""Gera data/schema.json a partir das fichas XLSForm em docs/fichas/.

Uso (na pasta do portal):  python tools/extrair_esquema.py
Volte a correr sempre que mudar uma ficha. O portal usa este ficheiro para os
rótulos das perguntas e das opções, para os dados de demonstração e para as
listas de campos na Gestão.
"""
import json, re, sys, pathlib
import openpyxl

RAIZ = pathlib.Path(__file__).resolve().parent.parent
FICHAS = [  # chave, ficheiro, campo de data, campo de província
    ("entidades", "Registo_de_Entidades_e_Tecnicos.xlsx", "data_validacao", "provincias_actuacao"),
    ("viveiros", "Registo_de_Viveiros_de_Mangal.xlsx", "ano_estabelecimento", "provincia"),
    ("degradadas", "Registo_de_Areas_Degradadas_de_Mangal.xlsx", "data_levantamento", "provincia"),
    ("restauracao", "Registo_de_Areas_de_Restauracao_de_Mangal.xlsx", "inicio_do_projecto", "provincia"),
    ("monitoria", "Monitoria_das_Areas_de_Restauracao.xlsx", "data1", ""),
    ("levantamento", "Levantamento_Ecologico.xlsx", "", "provincia"),
    ("ervas", "Registo_de_Ervas_Marinhas.xlsx", "data_observacao", "provincia"),
]
CORES = {"entidades": "#6B7A8F", "viveiros": "#2F9E6B", "degradadas": "#C8553D", "restauracao": "#1F6F8B",
         "monitoria": "#8C6BB1", "levantamento": "#D4A017", "ervas": "#2BA6A0"}
GEO = {"geopoint": "Point", "geoshape": "Polygon", "geotrace": "LineString"}
IGNORAR = {"note", "begin group", "end group", "start", "end", "today", "deviceid", "username", "email", "audit"}


def limpa(t, numeracao=True):
    t = re.sub(r"<[^>]+>", " ", str(t or ""))
    t = re.sub(r"\$\{[^}]+\}", "…", t)
    t = re.sub(r"\s+", " ", t).strip()
    if numeracao:
        t = re.sub(r"^\d+(\.\d+)*\.?\s+(?=[A-ZÁÉÍÓÚÂÊÔÃÕÇ¿])", "", t)          # tira a numeração "4.1. "
    return t


sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from traducoes_en import CAMPOS as EN_CAMPOS, OPCOES as EN_OPCOES   # traduções (EN)
try:
    EN_ANTIGO = json.loads((pathlib.Path(__file__).resolve().parent / "rotulos_en.json").read_text(encoding="utf-8"))
except FileNotFoundError:
    EN_ANTIGO = {}


def en_opcao(lista, nome):
    v = (EN_OPCOES.get(lista) or {}).get(nome) or (EN_ANTIGO.get(lista) or {}).get(nome)
    return v[1] if isinstance(v, list) else v


def coluna(hd, *nomes):
    for n in nomes:
        for i, h in enumerate(hd):
            if h and str(h).strip().lower() == n:
                return i
    for n in nomes:
        for i, h in enumerate(hd):
            if h and str(h).strip().lower().startswith(n):
                return i
    return None


def ler(chave, ficheiro, campo_data, campo_prov):
    wb = openpyxl.load_workbook(RAIZ / "docs" / "fichas" / ficheiro, data_only=True)
    ws = wb["survey"]
    hd = [c.value for c in ws[1]]
    iT, iN, iL = coluna(hd, "type"), coluna(hd, "name"), coluna(hd, "label")
    iF = coluna(hd, "bind::esri:fieldtype")
    st = wb["settings"]
    sh = [c.value for c in st[1]]
    sv = [c.value for c in st[2]]
    titulo = sv[sh.index("form_title")] if "form_title" in sh else ficheiro

    tabelas = {"main": {"rotulo": "Registo principal", "en": "Main record", "pai": None, "campos": [], "geometria": None}}
    pilha = ["main"]
    for row in ws.iter_rows(min_row=2, values_only=True):
        tipo = str(row[iT] or "").strip()
        nome = str(row[iN] or "").strip()
        if not tipo or tipo in IGNORAR:
            continue
        if tipo == "begin repeat":
            rot = limpa(row[iL]) or nome
            tabelas[nome] = {"rotulo": rot, "en": EN_CAMPOS.get(rot), "pai": pilha[-1], "campos": [], "geometria": None}
            pilha.append(nome)
            continue
        if tipo == "end repeat":
            pilha.pop()
            continue
        if not nome:
            continue
        tab = tabelas[pilha[-1]]
        partes = tipo.split()
        base = partes[0]
        nulo = iF is not None and str(row[iF] or "").strip().lower() == "null"
        if base in GEO:
            if not nulo and tab["geometria"] is None:
                tab["geometria"] = GEO[base]
            continue
        if nulo:
            continue
        campo = {"nome": nome, "tipo": base, "rotulo": limpa(row[iL]) or nome}
        if EN_CAMPOS.get(campo["rotulo"]):
            campo["en"] = EN_CAMPOS[campo["rotulo"]]
        if base in ("select_one", "select_multiple") and len(partes) > 1:
            campo["lista"] = partes[1]
        if base == "select_one_from_file" and len(partes) > 1:
            campo["ficheiro"] = partes[1]
        tab["campos"].append(campo)

    listas = {}
    if "choices" in wb.sheetnames:
        cs = wb["choices"]
        ch = [str(c.value or "").strip() for c in cs[1]]
        cL, cN, cE = ch.index("list_name"), ch.index("name"), coluna(ch, "label")
        extra = [i for i, h in enumerate(ch) if h and i not in (cL, cN, cE) and not h.startswith(("label", "media", "image"))]
        for r in cs.iter_rows(min_row=2, values_only=True):
            if not r[cL] or r[cN] is None:
                continue
            lista = str(r[cL]).strip()
            op = {"name": str(r[cN]).strip(), "label": limpa(r[cE], False) or str(r[cN])}
            en = en_opcao(lista, op["name"])
            if en:
                op["en"] = en
            for i in extra:
                if r[i] not in (None, ""):
                    op[ch[i]] = str(r[i]).strip()
            listas.setdefault(str(r[cL]).strip(), []).append(op)
    ds = {"titulo": titulo, "ficheiro": ficheiro, "cor": CORES[chave], "campoData": campo_data,
          "campoProvincia": campo_prov, "campoEntidade": "nome_entidade", "tabelas": tabelas, "listas": listas}
    if chave == "monitoria":   # a monitoria herda a localização da área de restauração
        ds["herda"] = {"campo": "id_area_restauracao", "dataset": "restauracao", "campoDestino": "id_area_restauracao"}
    return ds


def main():
    out = {"gerado": __import__("datetime").date.today().isoformat(), "datasets": {}}
    for chave, fich, cd, cp in FICHAS:
        out["datasets"][chave] = ler(chave, fich, cd, cp)
    p = RAIZ / "data" / "schema.json"
    p.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    for k, d in out["datasets"].items():
        print(f"{k:13} {d['titulo'][:45]:45} tabelas: " + ", ".join(f"{t}({len(v['campos'])}{','+v['geometria'] if v['geometria'] else ''})" for t, v in d["tabelas"].items()))
    print("->", p)


if __name__ == "__main__":
    sys.exit(main())
