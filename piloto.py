"""Piloto — mede a qualidade de um par de modelos contra um gabarito humano.

Uso:
    python piloto.py USP-SP_2027 --gabarito Guilherme
    python piloto.py USP-SP_2027 --gabarito Guilherme --par Sol Terra

Gabarito = as decisões de desempate do revisor indicado para TODAS as questões
da prova (feitas com  python desempate.py <prova> --tudo).
O par padrão são os dois modelos do seu config_local.json.

Meta do método: acerto do consenso >= 90%. Mostra também quanto cada modelo
acerta sozinho e quem acertou nas divergências.
Grava o relatório em "4 - Resultados/piloto_<prova>_<A>-<B>.txt".
"""
import argparse
import sys

import config
from comum import ler_jsonl, questoes_da_prova, respostas_modelo, status


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("prova")
    ap.add_argument("--gabarito", required=True, help="nome do revisor cujo desempate é o gabarito")
    ap.add_argument("--par", nargs=2, metavar=("A", "B"))
    a = ap.parse_args()
    cfg = config.carregar()
    ra, rb = a.par or [m["rotulo"] for m in cfg["modelos"]]
    questoes = questoes_da_prova(cfg, a.prova)
    arq = config.pasta(cfg, config.PASTA_DESEMPATES) / f"{a.prova}__{a.gabarito}.jsonl"
    gab = {r["numero"]: r for r in ler_jsonl(arq)}
    if not gab:
        sys.exit(f"Não achei o gabarito {arq.name} em '{config.PASTA_DESEMPATES}'.")
    ma, mb = respostas_modelo(cfg, a.prova, ra), respostas_modelo(cfg, a.prova, rb)
    if not ma or not mb:
        sys.exit(f"Falta classificação de {ra if not ma else rb} nesta prova. Rode  python classificar.py {a.prova}")

    numeros = {q["numero"] for q in questoes}
    faltas = {a.gabarito: sorted(numeros - gab.keys()),
              ra: sorted(numeros - ma.keys()), rb: sorted(numeros - mb.keys())}
    if any(faltas.values()):
        sys.exit("Piloto incompleto: não é possível aprovar o par. Faltam questões: "
                 + "; ".join(f"{nome}: {ns}" for nome, ns in faltas.items() if ns))
    if ra == rb:
        sys.exit("O piloto exige dois modelos diferentes.")

    nums = [q["numero"] for q in questoes if q["numero"] in gab]
    certo = lambda resp, n: bool(resp) and not gab[n].get("descartar") and resp.get("principal") == gab[n].get("principal")
    concordam = [n for n in nums if status(ma.get(n), mb.get(n)) == "auto"]
    divergem = [n for n in nums if n not in concordam]
    ok_cons = [n for n in concordam if certo(ma.get(n), n)]
    erros = [n for n in concordam if n not in ok_cons]
    so_a = sum(certo(ma.get(n), n) for n in nums)
    so_b = sum(certo(mb.get(n), n) for n in nums)
    div_a = sum(certo(ma.get(n), n) for n in divergem)
    div_b = sum(certo(mb.get(n), n) for n in divergem)
    p = lambda x, t: f"{100 * x / t:.1f}%".replace(".", ",") if t else "—"
    taxa = len(ok_cons) / len(concordam) if concordam else 0
    rel = [
        f"Piloto {a.prova} · par {ra} + {rb} · gabarito: {a.gabarito} ({len(nums)} questões)",
        "",
        f"Acerto do consenso: {len(ok_cons)}/{len(concordam)} = {p(len(ok_cons), len(concordam))}  "
        f"→ {'PASSOU' if taxa >= 0.9 else 'NÃO PASSOU'} na meta de 90%",
        f"Erros do consenso nas questões: {erros or 'nenhum'}",
        f"Concordaram em {len(concordam)} de {len(nums)} ({p(len(concordam), len(nums))}); "
        f"{len(divergem)} iriam para desempate",
        f"{ra} sozinho: {so_a}/{len(nums)} = {p(so_a, len(nums))}",
        f"{rb} sozinho: {so_b}/{len(nums)} = {p(so_b, len(nums))}",
        f"Nas divergências: {ra} acertou {div_a}, {rb} acertou {div_b}, nenhum dos dois {len(divergem) - sum(certo(ma.get(n), n) or certo(mb.get(n), n) for n in divergem)}",
    ]
    meio = (nums[0] + nums[-1]) / 2 if nums else 0
    for nome, parte in (("1ª metade", [n for n in concordam if n <= meio]), ("2ª metade", [n for n in concordam if n > meio])):
        ok = sum(n in ok_cons for n in parte)
        rel.append(f"Consenso na {nome}: {ok}/{len(parte)} = {p(ok, len(parte))}")
    texto = "\n".join(rel)
    print(texto)
    (config.pasta(cfg, config.PASTA_RESULTADOS) / f"piloto_{a.prova}_{ra}-{rb}.txt").write_text(texto + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()

