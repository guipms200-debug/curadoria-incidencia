"""Funções usadas por vários scripts."""
import csv
import json
import re
import time
from pathlib import Path

import config


def agora() -> int:
    return int(time.time() * 1000)


def ler_jsonl(caminho: Path) -> list[dict]:
    if not caminho.exists():
        return []
    saida = []
    with open(caminho, encoding="utf-8") as f:
        for linha in f:
            linha = linha.strip()
            if linha:
                try:
                    saida.append(json.loads(linha))
                except json.JSONDecodeError:
                    pass  # linha cortada por sincronização; ignora
    return saida


def gravar_jsonl(caminho: Path, registros: list[dict]) -> None:
    caminho.parent.mkdir(parents=True, exist_ok=True)
    tmp = caminho.with_suffix(caminho.suffix + ".tmp")
    with open(tmp, "w", encoding="utf-8") as f:
        for r in registros:
            f.write(json.dumps(r, ensure_ascii=False) + "\n")
    tmp.replace(caminho)


def anexar_jsonl(caminho: Path, registro: dict) -> None:
    caminho.parent.mkdir(parents=True, exist_ok=True)
    with open(caminho, "a", encoding="utf-8") as f:
        f.write(json.dumps(registro, ensure_ascii=False) + "\n")


def carregar_temas() -> dict[str, dict]:
    """{codigo: {"area": ..., "tema": ...}} na ordem do arquivo."""
    temas = {}
    with open(config.ARQ_TEMAS, encoding="utf-8-sig", newline="") as f:
        for linha in csv.DictReader(f, delimiter=";"):
            cod = (linha.get("codigo") or "").strip()
            if cod:
                temas[cod] = {"area": linha["area"].strip(), "tema": linha["tema"].strip()}
    return temas


def normalizar_codigo(valor, temas: dict) -> tuple[str | None, bool]:
    """Devolve (código, válido?). None = sem tema."""
    if valor is None:
        return None, True
    v = str(valor).strip().strip("`'\"*").upper()
    if v in {"", "-", "NULL", "NONE", "NENHUM", "NENHUMA", "N/A"}:
        return None, True
    mapa = {c.upper(): c for c in temas}
    if v in mapa:
        return mapa[v], True
    m = re.match(r"^([A-Z]+)-?(\d{1,2})$", v)   # "cm6" -> "CM-06"
    if m:
        cand = f"{m.group(1)}-{int(m.group(2)):02d}"
        if cand in mapa:
            return mapa[cand], True
    return v, False


def chave_prova(banca: str, ano) -> str:
    banca = re.sub(r"\s+", "-", banca.strip())
    return f"{banca}_{ano}" if ano else banca


def questoes_da_prova(cfg: dict, prova: str) -> list[dict]:
    arq = config.pasta(cfg, config.PASTA_TEXTOS) / f"{prova}.questoes.jsonl"
    qs = ler_jsonl(arq)
    if not qs:
        raise SystemExit(f"Não achei as questões de {prova} em '{config.PASTA_TEXTOS}'. "
                         "Rode antes:  python extrair.py <arquivo.pdf>")
    return sorted(qs, key=lambda q: q["numero"])


def provas_existentes(cfg: dict) -> list[str]:
    pasta = config.pasta(cfg, config.PASTA_TEXTOS)
    return sorted(p.name[: -len(".questoes.jsonl")] for p in pasta.glob("*.questoes.jsonl"))


def pasta_classif(cfg: dict, prova: str) -> Path:
    return config.pasta(cfg, config.PASTA_CLASSIF) / prova


def respostas_modelo(cfg: dict, prova: str, rotulo: str) -> dict[int, dict]:
    """{numero: resposta}; se a mesma questão aparecer duas vezes, vale a última."""
    return {r["numero"]: r for r in ler_jsonl(pasta_classif(cfg, prova) / f"{rotulo}.jsonl")}


def par_da_prova(cfg: dict, prova: str) -> list[str]:
    """Os dois modelos cujo consenso vale para a prova (definido por quem classificou primeiro)."""
    arq = pasta_classif(cfg, prova) / "par.json"
    if arq.exists():
        return json.loads(arq.read_text(encoding="utf-8"))["modelos"]
    return [m["rotulo"] for m in cfg["modelos"]]


def status(a: dict | None, b: dict | None) -> str:
    """auto = os dois concordam no tema principal; revisar = divergem; pendente = falta resposta."""
    if not a or not b:
        return "pendente"
    if a.get("valido") and b.get("valido") and a.get("principal") and a["principal"] == b.get("principal"):
        return "auto"
    return "revisar"


def revisoes_da_prova(cfg: dict, prova: str) -> tuple[dict[int, dict], list[int]]:
    """Junta os desempates de todos os revisores. Vale o mais recente de cada questão.
    Também devolve as questões em que dois revisores decidiram diferente."""
    pasta = config.pasta(cfg, config.PASTA_DESEMPATES)
    ultimas: dict[str, dict[int, dict]] = {}
    for arq in pasta.glob(f"{prova}__*.jsonl"):
        for r in ler_jsonl(arq):
            ultimas.setdefault(r.get("revisor", arq.stem), {})[r["numero"]] = r
    final, conflitos = {}, []
    for por_rev in ultimas.values():
        for n, r in por_rev.items():
            atual = final.get(n)
            if atual and (atual.get("principal"), atual.get("descartar")) != (r.get("principal"), r.get("descartar")):
                conflitos.append(n)
            if not atual or r.get("em", 0) > atual.get("em", 0):
                final[n] = r
    return final, sorted(set(conflitos))


def ler_respostas_ia(texto: str) -> list[dict]:
    """Aceita o array JSON pedido no prompt ou, se vier diferente, linhas 'numero;principal;secundario'."""
    for m in reversed(list(re.finditer(r"\[\s*\{.*?\}\s*\]", texto, re.DOTALL))):
        try:
            dados = json.loads(m.group(0))
            if isinstance(dados, list) and all(isinstance(d, dict) for d in dados):
                return [{"n": d.get("n", d.get("numero")), "principal": d.get("principal"),
                         "secundario": d.get("secundario")} for d in dados]
        except json.JSONDecodeError:
            continue
    saida = []
    for linha in texto.splitlines():
        partes = [p.strip() for p in re.split(r"\s*[;|\t]\s*", linha.strip().strip("|"))]
        if partes and partes[0].isdigit():
            saida.append({"n": int(partes[0]),
                          "principal": partes[1] if len(partes) > 1 else None,
                          "secundario": partes[2] if len(partes) > 2 else None})
    return saida
