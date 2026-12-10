"""PASSO 1 — PDF da prova -> texto -> questões separadas.

Uso:
    python extrair.py "caminho/da/prova.pdf"            (uma ou mais provas)
    python extrair.py "prova.pdf" --prova USP-SP_2027   (força o nome da prova)
    python extrair.py "prova.pdf" --refazer             (sobrescreve uma extração anterior)

Nome da prova: BANCA_ANO. A banca vem da pasta onde o PDF está (ex.: pasta
"USP-SP") e o ano vem do nome do arquivo. Use --prova se não der certo.

Grava no Drive, em "1 - Textos extraídos":
    <prova>.txt              texto completo, para conferir
    <prova>.questoes.jsonl   uma questão por linha (é o que os outros passos usam)

Se a separação der errado, corrija o texto à mão, salve como
<prova>.corrigido.txt na mesma pasta e rode de novo com --refazer.
"""
import argparse
import re
import sys
from collections import Counter
from pathlib import Path

import pdfplumber

import config
from comum import agora, chave_prova, gravar_jsonl

MIN_CARACTERES = 40

PADROES_QUESTAO = {
    "{01}": re.compile(r"^\s*\{(\d{1,3})\}\s*$"),
    "(1)": re.compile(r"^\s*\((\d{1,3})\)\s*(?:\S.*)?$"),
    "QUESTÃO 12": re.compile(r"^\s*QUEST[ÃA]O\s*(?:N[º°O.]?\s*)?(\d{1,3})\b", re.IGNORECASE),
    "12. / 12) / 12 -": re.compile(r"^\s*(\d{1,3})\s*[.)\-–—]\s+\S"),
    "número sozinho na linha": re.compile(r"^\s*(\d{1,3})\s*$"),
}
PALAVRAS_IMAGEM = re.compile(
    r"\b(imagem|figura|fotografia|foto|radiografia|eletrocardiograma|ecg|tomografia|"
    r"ultrassonografia|gr[áa]fico|tabela)\b", re.IGNORECASE)


# ---------------------------------------------------------------------------
# Extração de texto
# ---------------------------------------------------------------------------
def achar_calha(pagina) -> float | None:
    """Se a página tem duas colunas, devolve o x da separação; senão None.
    Critério: existe um x no meio da página que (quase) nenhuma linha atravessa
    e, à direita dele, as linhas começam alinhadas (margem da 2ª coluna)."""
    palavras = pagina.extract_words()
    if len(palavras) < 40:
        return None
    linhas = {}
    for p in palavras:
        linhas.setdefault(round(p["top"] / 3), []).append(p)
    n_linhas = len(linhas)
    w = pagina.width
    melhor_x, menor = None, None
    x = 0.35 * w
    while x <= 0.65 * w:
        cruzam = sum(1 for ps in linhas.values() if any(p["x0"] < x - 1 and p["x1"] > x + 1 for p in ps))
        if menor is None or cruzam < menor:
            melhor_x, menor = x, cruzam
        x += 2
    if menor > max(2, 0.05 * n_linhas):
        return None
    inicios = sorted(min(p["x0"] for p in ps if p["x0"] >= melhor_x)
                     for ps in linhas.values() if any(p["x0"] >= melhor_x for p in ps))
    if len(inicios) < 0.25 * n_linhas:
        return None
    mediana = inicios[len(inicios) // 2]
    alinhadas = sum(1 for v in inicios if abs(v - mediana) <= 4)
    return melhor_x if alinhadas >= 0.7 * len(inicios) else None


def extrair_paginas(caminho_pdf) -> tuple[list[str], list[bool], list[int]]:
    """Devolve (texto de cada página, página tem imagem?, páginas sem texto)."""
    textos, com_imagem, sem_texto = [], [], []
    with pdfplumber.open(caminho_pdf) as pdf:
        for i, pag in enumerate(pdf.pages, start=1):
            # Algumas provas alternam texto em largura inteira e duas colunas
            # na mesma página. Marcadores entre chaves permitem detectar a transição.
            palavras = pag.extract_words()
            marcadores = [p for p in palavras if re.fullmatch(r"\{\d{1,3}\}", p["text"])]
            centro = pag.width / 2
            cruzam = [p for p in palavras if 45 < p["top"] < pag.height - 35
                      and p["x0"] < centro - 2 and p["x1"] > centro + 2]
            pares = [a["top"] for a in marcadores for b in marcadores
                     if a["x0"] < centro < b["x0"] and abs(a["top"] - b["top"]) < 3]
            if marcadores and cruzam and pares:
                transicao = min(pares) - 2
                superior = pag.crop((0, 0, pag.width, transicao)).extract_text() or ""
                esquerda = pag.crop((0, transicao, centro, pag.height)).extract_text() or ""
                direita = pag.crop((centro, transicao, pag.width, pag.height)).extract_text() or ""
                texto = superior + "\n" + esquerda + "\n" + direita
            elif marcadores and not cruzam:
                esq = pag.crop((0, 0, centro, pag.height)).extract_text() or ""
                dir_ = pag.crop((centro, 0, pag.width, pag.height)).extract_text() or ""
                texto = esq + "\n" + dir_
            elif marcadores:
                texto = pag.extract_text() or ""
            elif (calha := achar_calha(pag)):
                esq = pag.crop((0, 0, calha, pag.height)).extract_text() or ""
                dir_ = pag.crop((calha, 0, pag.width, pag.height)).extract_text() or ""
                texto = esq + "\n" + dir_
            else:
                texto = pag.extract_text() or ""
            if len(texto.strip()) < MIN_CARACTERES:
                sem_texto.append(i)
            textos.append(texto)
            com_imagem.append(len(pag.images) > 0)
    return textos, com_imagem, sem_texto


def remover_cabecalho_rodape(paginas: list[str]) -> list[list[str]]:
    """Remove linhas que se repetem no topo/rodapé de metade ou mais das páginas."""
    def norm(l):
        return re.sub(r"\d+", "#", l.strip().lower())

    linhas_por_pag = [p.splitlines() for p in paginas]
    if len(paginas) < 3:
        return linhas_por_pag
    contagem = Counter()
    for linhas in linhas_por_pag:
        bordas = {norm(l) for l in linhas[:3] + linhas[-3:] if l.strip()}
        contagem.update(bordas)
    repetidas = {l for l, n in contagem.items() if n >= len(paginas) / 2}
    protegidas = list(PADROES_QUESTAO.values())

    def e_borda(l):
        return norm(l) in repetidas and not any(pd.match(l) for pd in protegidas)

    limpas = []
    for linhas in linhas_por_pag:
        n = len(linhas)
        limpas.append([l for j, l in enumerate(linhas)
                       if not ((j < 3 or j >= n - 3) and e_borda(l))])
    return limpas


# ---------------------------------------------------------------------------
# Separação das questões
# ---------------------------------------------------------------------------
def maior_sequencia(candidatos: list[tuple[int, int]]) -> list[tuple[int, int]]:
    """Entre as linhas que parecem 'início de questão', acha a maior sequência
    numérica crescente (tolera 1 número faltando por vez). Isso ignora listas
    numeradas das instruções da capa e números soltos no meio do texto."""
    melhor = []
    for i, (linha_ini, num_ini) in enumerate(candidatos):
        cadeia = [(linha_ini, num_ini)]
        esperado = num_ini + 1
        for linha, num in candidatos[i + 1:]:
            if num == esperado or num == esperado + 1:
                cadeia.append((linha, num))
                esperado = num + 1
        if len(cadeia) > len(melhor):
            melhor = cadeia
    # Ajuste: se o mesmo número aparece de novo antes do próximo da sequência
    # (ex.: "1. Confira seu caderno" na capa e depois a questão 1 de verdade),
    # fica a ocorrência mais próxima do número seguinte.
    for k in range(len(melhor) - 2, -1, -1):
        linha, num = melhor[k]
        prox_linha = melhor[k + 1][0]
        mesmas = [c for c in candidatos if c[1] == num and linha < c[0] < prox_linha]
        if mesmas:
            melhor[k] = mesmas[-1]
    return melhor


def separar_questoes(linhas: list[str]) -> tuple[list[tuple[int, str, int, int]], str]:
    melhor, nome_melhor = [], ""
    for nome, padrao in PADROES_QUESTAO.items():
        cand = []
        for idx, l in enumerate(linhas):
            m = padrao.match(l)
            if m:
                cand.append((idx, int(m.group(1))))
        seq = maior_sequencia(cand)
        if len(seq) > len(melhor):
            melhor, nome_melhor = seq, nome
    questoes = []
    for k, (idx, num) in enumerate(melhor):
        fim = melhor[k + 1][0] if k + 1 < len(melhor) else len(linhas)
        texto = "\n".join(linhas[idx:fim]).strip()
        questoes.append((num, texto, idx, fim))
    # Textos de apoio anteriores à primeira questão citada pertencem a todas
    # as questões referidas, não à questão imediatamente anterior.
    compartilhados = []
    padrao_apoio = re.compile(r"^Texto para as questões?\s+(\d+)\s+e\s+(\d+)\s*$", re.IGNORECASE)
    for k, (num, texto, ini, fim) in enumerate(questoes):
        partes = texto.splitlines()
        for j, linha in enumerate(partes):
            m = padrao_apoio.match(linha.strip())
            if m:
                compartilhados.append((int(m.group(1)), int(m.group(2)), "\n".join(partes[j:])))
                questoes[k] = (num, "\n".join(partes[:j]).strip(), ini, fim)
                break
    for inicio, fim_num, apoio in compartilhados:
        for k, (num, texto, ini, fim) in enumerate(questoes):
            if inicio <= num <= fim_num:
                primeira, _, restante = texto.partition("\n")
                questoes[k] = (num, primeira + "\n" + apoio + "\n" + restante, ini, fim)
    return questoes, nome_melhor


def info_prova(stem: str) -> tuple[str, int | None]:
    m = re.match(r"^(.*?)[_\- ]((?:19|20)\d{2})\b", stem)
    if m:
        return m.group(1), int(m.group(2))
    return stem, None


ROTULO = re.compile(r"^\s*(?:\{\d{1,3}\}|\(\d{1,3}\)|QUEST[ÃA]O\s*(?:N[º°O.]?\s*)?\d{1,3}\s*[.:)\-–—]?|\d{1,3}\s*[.)\-–—])\s*",
                    re.IGNORECASE)



def nome_da_prova(pdf: Path) -> tuple[str, str, int | None]:
    banca, ano = info_prova(pdf.stem)
    pai = pdf.parent.name
    if pai and not re.search(r"(?i)banco de provas|curadoria|downloads|desktop|documents|documentos", pai):
        banca = pai                      # a pasta da banca manda (USP-SP, Einstein, ...)
    return chave_prova(banca, ano), banca, ano


def processar(pdf: Path, cfg: dict, prova: str | None, refazer: bool) -> bool:
    nome, banca, ano = nome_da_prova(pdf)
    prova = prova or nome
    destino = config.pasta(cfg, config.PASTA_TEXTOS)
    arq_q = destino / f"{prova}.questoes.jsonl"
    corrigido = destino / f"{prova}.corrigido.txt"
    if arq_q.exists() and not refazer:
        print(f"• {prova}: já extraída antes ({arq_q.name}). Use --refazer para extrair de novo.")
        return True

    if corrigido.exists():
        linhas, pags_imagem, mapa_pag, origem = corrigido.read_text(encoding="utf-8").splitlines(), set(), [], "texto corrigido"
    else:
        textos, com_imagem, sem_texto = extrair_paginas(pdf)
        if len(sem_texto) > len(textos) / 2:
            print(f"✗ {prova}: o PDF parece escaneado (sem texto em {len(sem_texto)} de {len(textos)} páginas).")
            print("  Precisa de OCR antes. Veja a seção OCR do AGENTS.md.")
            return False
        linhas_pag = remover_cabecalho_rodape(textos)
        linhas, pags_imagem, mapa_pag = [], set(), []
        for n, (ls, img) in enumerate(zip(linhas_pag, com_imagem), start=1):
            linhas.extend(ls)
            mapa_pag.extend([n] * len(ls))
            if img:
                pags_imagem.add(n)
        (destino / f"{prova}.txt").write_text("\n".join(linhas), encoding="utf-8")
        origem = "PDF"
        if sem_texto:
            print(f"  ⚠ páginas sem texto: {sem_texto} (capa? imagem?)")

    questoes, padrao = separar_questoes(linhas)
    if not questoes:
        print(f"✗ {prova}: não consegui separar as questões. Confira {prova}.txt no Drive.")
        return False
    nums = [q[0] for q in questoes]
    faltando = sorted(set(range(nums[0], nums[-1] + 1)) - set(nums))
    registros = []
    for num, texto, ini, fim in questoes:
        paginas = set(mapa_pag[ini:max(fim, ini + 1)]) if mapa_pag else set()
        registros.append({
            "prova": prova, "banca": banca, "ano": ano, "numero": num,
            "tem_imagem": bool(paginas & pags_imagem) or bool(PALAVRAS_IMAGEM.search(texto)),
            "texto": ROTULO.sub("", texto, count=1).strip(),
            "extraido_por": cfg["revisor"], "em": agora(),
        })
    gravar_jsonl(arq_q, registros)
    print(f"✓ {prova}: {len(questoes)} questões ({nums[0]} a {nums[-1]}) [padrão: {padrao}; fonte: {origem}]")
    if faltando:
        print(f"  ⚠ faltando os números {faltando}: provavelmente colados na questão anterior. Confira.")
    return not faltando


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("pdfs", nargs="+", help="PDF(s) da prova")
    ap.add_argument("--prova", help="nome da prova (BANCA_ANO), se o automático errar")
    ap.add_argument("--refazer", action="store_true", help="sobrescreve uma extração anterior")
    a = ap.parse_args()
    cfg = config.carregar()
    global MIN_CARACTERES
    MIN_CARACTERES = cfg.get("min_caracteres_por_pagina", 40)
    if a.prova and len(a.pdfs) > 1:
        sys.exit("--prova só vale com um PDF por vez.")
    ok = True
    for p in a.pdfs:
        pdf = Path(p)
        if not pdf.is_file():
            print(f"✗ não achei o arquivo: {pdf}")
            ok = False
            continue
        ok = processar(pdf, cfg, a.prova, a.refazer) and ok
    print("\nPróximo passo:  python classificar.py <prova>" if ok else "\nResolva os avisos acima antes de classificar.")
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
