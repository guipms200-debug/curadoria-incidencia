"""PASSO 4 — resultados: classificação final por questão e incidência dos temas.

Uso:
    python resultados.py                 (todas as provas)
    python resultados.py USP-SP_2027     (só uma)

Regra da decisão final de cada questão:
    1. se alguém decidiu no desempate, vale a decisão (a mais recente);
    2. senão, se as duas IAs concordaram no tema principal, vale o consenso;
    3. senão, fica pendente e não entra na conta.
Pontuação: principal 1 · secundário 0,5. Na incidência geral, cada prova pesa
0,85 por ano de distância da prova mais recente da mesma banca.

Grava no Drive, em "4 - Resultados":
    <prova>_classificacao_por_questao.csv
    <prova>_incidencia_dos_temas.csv
    incidencia_geral.csv           (todas as provas juntas, com colunas por banca)
"""
import argparse
import csv
from collections import defaultdict

import config
from comum import (carregar_temas, par_da_prova, provas_existentes, questoes_da_prova, respostas_modelo,
                   revisoes_da_prova, status)


def pct(x: float) -> str:
    return f"{100 * x:.1f}%".replace(".", ",")


def num(x: float) -> str:
    return f"{x:g}".replace(".", ",")


def final_da_prova(cfg, prova):
    """Lista de linhas por questão + contagens."""
    questoes = questoes_da_prova(cfg, prova)
    ra, rb = par_da_prova(cfg, prova)
    a, b = respostas_modelo(cfg, prova, ra), respostas_modelo(cfg, prova, rb)
    revs, conflitos = revisoes_da_prova(cfg, prova)
    linhas = []
    for q in questoes:
        n = q["numero"]
        qa, qb, r = a.get(n), b.get(n), revs.get(n)
        st = status(qa, qb)
        if r:
            origem = "descartada" if r.get("descartar") else f"decidida por {r.get('revisor')}"
            p, s = (None, None) if r.get("descartar") else (r.get("principal"), r.get("secundario"))
        elif st == "auto":
            origem = "consenso das IAs"
            p = qa["principal"]
            s = qa.get("secundario") if qa.get("secundario") == qb.get("secundario") else None
        else:
            origem, p, s = "pendente", None, None
        acertou = ""
        if st == "auto" and r:
            acertou = "Sim" if (not r.get("descartar") and r.get("principal") == qa["principal"]) else "Não"
        fmt = lambda x: "" if not x else f"{x['principal'] or 'NENHUM'}" + (f";{x['secundario']}" if x.get("secundario") else "")
        linhas.append({"q": q, "n": n, "a": fmt(qa), "b": fmt(qb), "status": st, "origem": origem,
                       "p": p, "s": s, "acertou": acertou, "conflito": n in conflitos})
    return linhas, (ra, rb)


def gerar(cfg, provas=None):
    temas = carregar_temas()
    nome = lambda c: temas[c]["tema"] if c in temas else ""
    area = lambda c: temas[c]["area"] if c in temas else ""
    destino = config.pasta(cfg, config.PASTA_RESULTADOS)
    todas = provas_existentes(cfg)
    alvo = provas or todas

    geral = []   # (prova, banca, ano, codigo, peso_tipo)
    for prova in todas:
        linhas, (ra, rb) = final_da_prova(cfg, prova)
        q0 = linhas[0]["q"]
        for l in linhas:
            if l["p"]:
                geral.append((prova, q0.get("banca"), q0.get("ano"), l["p"], cfg["peso_principal"]))
            if l["s"]:
                geral.append((prova, q0.get("banca"), q0.get("ano"), l["s"], cfg["peso_secundario"]))
        if prova not in alvo:
            continue

        with open(destino / f"{prova}_classificacao_por_questao.csv", "w", encoding="utf-8-sig", newline="") as f:
            w = csv.writer(f, delimiter=";")
            w.writerow(["Prova", "Nº", f"{ra} (principal;secundário)", f"{rb} (principal;secundário)", "Situação",
                        "Tema principal final", "Tema principal (nome)", "Área", "Tema secundário final",
                        "Tema secundário (nome)", "Consenso acertou?", "Origem da decisão"])
            for l in linhas:
                sit = {"auto": "Os dois concordaram", "revisar": "Divergência",
                       "pendente": "Falta resposta de uma IA"}[l["status"]]
                if l["conflito"]:
                    sit += " (revisores discordaram)"
                w.writerow([prova, l["n"], l["a"], l["b"], sit, l["p"] or "", nome(l["p"]), area(l["p"]),
                            l["s"] or "", nome(l["s"]), l["acertou"], l["origem"]])

        pri, sec, pont = defaultdict(int), defaultdict(int), defaultdict(float)
        for l in linhas:
            if l["p"]:
                pri[l["p"]] += 1
                pont[l["p"]] += cfg["peso_principal"]
            if l["s"]:
                sec[l["s"]] += 1
                pont[l["s"]] += cfg["peso_secundario"]
        total = sum(pont.values()) or 1
        with open(destino / f"{prova}_incidencia_dos_temas.csv", "w", encoding="utf-8-sig", newline="") as f:
            w = csv.writer(f, delimiter=";")
            w.writerow(["#", "Código", "Área", "Tema", "Questões (principal)", "Como secundário",
                        "Pontuação", "% do total"])
            for i, c in enumerate(sorted(pont, key=lambda c: (-pont[c], -pri[c], c)), 1):
                w.writerow([i, c, area(c), nome(c), pri[c], sec[c], num(pont[c]), pct(pont[c] / total)])

        cont = defaultdict(int)
        for l in linhas:
            cont[l["origem"].split(" por ")[0]] += 1
        auditadas = [l for l in linhas if l["acertou"]]
        extra = ""
        if auditadas:
            ok = sum(l["acertou"] == "Sim" for l in auditadas)
            extra = f" · consenso conferido: {ok}/{len(auditadas)} ({pct(ok / len(auditadas))})"
        print(f"✓ {prova}: " + ", ".join(f"{v} {k}" for k, v in cont.items()) + extra)
        if cont.get("pendente"):
            print(f"  ⚠ {cont['pendente']} pendentes ficaram fora da conta. Rode  python desempate.py {prova}")

    # Incidência geral, com peso por recência dentro de cada banca
    ano_max = defaultdict(int)
    for _, banca, ano, _, _ in geral:
        if ano:
            ano_max[banca] = max(ano_max[banca], ano)
    bancas = sorted({g[1] for g in geral})
    pont, pont_banca, tot_banca, qtd = defaultdict(float), defaultdict(lambda: defaultdict(float)), defaultdict(float), defaultdict(int)
    for prova, banca, ano, c, peso_tipo in geral:
        peso = cfg["decaimento_anual"] ** (ano_max[banca] - ano) if ano else 1.0
        pont[c] += peso * peso_tipo
        pont_banca[banca][c] += peso * peso_tipo
        tot_banca[banca] += peso * peso_tipo
        if peso_tipo == cfg["peso_principal"]:
            qtd[c] += 1
    total = sum(pont.values()) or 1
    with open(destino / "incidencia_geral.csv", "w", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f, delimiter=";")
        w.writerow(["#", "Código", "Área", "Tema", "Questões (principal)", "Pontuação ponderada", "% do total",
                    "Bancas em que caiu"] + [f"% {b}" for b in bancas])
        for i, c in enumerate(sorted(pont, key=lambda c: (-pont[c], c)), 1):
            w.writerow([i, c, area(c), nome(c), qtd[c], num(round(pont[c], 2)), pct(pont[c] / total),
                        sum(1 for b in bancas if pont_banca[b][c] > 0)]
                       + [pct(pont_banca[b][c] / tot_banca[b]) if tot_banca[b] else "" for b in bancas])
    print(f"✓ incidência geral: {len(todas)} prova(s), {len(pont)} temas → {config.PASTA_RESULTADOS}/incidencia_geral.csv")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("provas", nargs="*")
    a = ap.parse_args()
    gerar(config.carregar(), a.provas or None)


if __name__ == "__main__":
    main()
