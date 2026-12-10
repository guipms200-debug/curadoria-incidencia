"""Configuração inicial (uma vez por computador).

Uso:
    python configurar.py
    python configurar.py --nome Leo --ia chatgpt --pasta "G:\\Meu Drive\\Banco de provas de residência\\Curadoria de incidência"

Pergunta seu nome, qual IA você usa (chatgpt = Codex com Sol e Terra; claude = Claude
Code com Opus e Sonnet) e onde está a pasta "Curadoria de incidência" no seu computador
(sincronizada pelo Google Drive para computador). Grava config_local.json.
"""
import argparse
import json
import os
import shutil
import string
import sys
from pathlib import Path

import config

ALVO = "Curadoria de incidência"


def candidatos_raiz():
    casa = Path.home()
    raizes = [casa / "Google Drive", casa / "Meu Drive", casa / "My Drive", Path("/Volumes/GoogleDrive")]
    raizes += list((casa / "Library" / "CloudStorage").glob("GoogleDrive*")) if sys.platform == "darwin" else []
    if os.name == "nt":
        for letra in string.ascii_uppercase[3:]:
            for sub in ("Meu Drive", "My Drive", ""):
                raizes.append(Path(f"{letra}:\\") / sub)
    return [r for r in raizes if r.is_dir()]


def achar_pasta():
    for raiz in candidatos_raiz():
        fila = [(raiz, 0)]
        while fila:
            p, d = fila.pop(0)
            if p.name == ALVO:
                return p
            if d >= 3:
                continue
            try:
                fila += [(f, d + 1) for f in sorted(p.iterdir()) if f.is_dir() and not f.name.startswith(".")]
            except OSError:
                pass
    return None


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--nome")
    ap.add_argument("--ia", choices=list(config.PARES))
    ap.add_argument("--pasta")
    a = ap.parse_args()
    atual = json.loads(config.ARQ_LOCAL.read_text(encoding="utf-8")) if config.ARQ_LOCAL.exists() else {}

    nome = a.nome or input(f"Seu nome (aparece nos desempates) [{atual.get('revisor', '')}]: ").strip() or atual.get("revisor", "")
    ia = a.ia or (input("Qual IA você usa? chatgpt ou claude [chatgpt]: ").strip().lower() or "chatgpt")
    if ia not in config.PARES:
        sys.exit("Responda chatgpt ou claude.")
    pasta = a.pasta
    if not pasta:
        achada = achar_pasta()
        sugestao = str(achada) if achada else atual.get("pasta_curadoria", "")
        pasta = input(f"Caminho da pasta '{ALVO}' [{sugestao}]: ").strip().strip('"') or sugestao
    p = Path(pasta)
    if not p.is_dir():
        sys.exit(f"A pasta '{p}' não existe neste computador. Confira o Google Drive para computador "
                 "e se você adicionou o atalho da pasta compartilhada ao 'Meu Drive'.")
    if p.name != ALVO:
        print(f"Aviso: a pasta escolhida não se chama '{ALVO}'.")

    cfg = {**atual, "revisor": nome, "pasta_curadoria": str(p), "modelos": config.PARES[ia]}
    config.ARQ_LOCAL.write_text(json.dumps(cfg, ensure_ascii=False, indent=2), encoding="utf-8")
    motor = config.PARES[ia][0]["motor"]
    exe = config.MOTORES[motor][0]
    print(f"\n✓ Configurado: {nome} · {ia} ({' + '.join(m['rotulo'] for m in config.PARES[ia])}) · {p}")
    if not shutil.which(exe):
        print(f"⚠ Não achei o programa '{exe}' neste computador. Instale e faça login antes de classificar "
              "(veja o README).")
    for nome_pasta in (config.PASTA_TEXTOS, config.PASTA_CLASSIF, config.PASTA_DESEMPATES, config.PASTA_RESULTADOS):
        (p / nome_pasta).mkdir(exist_ok=True)


if __name__ == "__main__":
    main()
