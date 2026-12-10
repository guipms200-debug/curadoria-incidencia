"""Configuração. O que muda de pessoa para pessoa fica em config_local.json
(criado por `python configurar.py`, não vai para o GitHub)."""
import json
import os
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent
ARQ_LOCAL = Path(os.environ.get("CURADORIA_CONFIG", RAIZ / "config_local.json"))
ARQ_TEMAS = RAIZ / "temas.csv"
TRABALHO = RAIZ / "trabalho"          # rascunhos locais; não vão para o Drive

# Subpastas dentro de "Curadoria de incidência", no Drive
PASTA_TEXTOS = "1 - Textos extraídos"
PASTA_CLASSIF = "2 - Classificações das IAs"
PASTA_DESEMPATES = "3 - Desempates"
PASTA_RESULTADOS = "4 - Resultados"

# Pares de modelos prontos. Troque o nome do modelo aqui (ou no config_local.json)
# quando a empresa lançar ou aposentar um modelo.
PARES = {
    "chatgpt": [
        {"rotulo": "Sol", "motor": "codex", "modelo": "gpt-6.2-sol"},
        {"rotulo": "Terra", "motor": "codex", "modelo": "gpt-6.1-terra"},
    ],
    "claude": [
        {"rotulo": "Opus", "motor": "claude", "modelo": "claude-opus-5-5"},
        {"rotulo": "Sonnet", "motor": "claude", "modelo": "claude-sonnet-5-5"},
    ],
}

# Como chamar cada IA pela linha de comando. O texto da pergunta vai pela
# entrada padrão (stdin). {modelo} é trocado pelo nome do modelo.
MOTORES = {
    "codex": ["codex", "exec", "--ignore-user-config", "--ephemeral", "--skip-git-repo-check", "--sandbox", "read-only", "-m", "{modelo}", "-"],
    "claude": ["claude", "-p", "--model", "{modelo}"],
}

PADRAO = {
    "revisor": "",
    "pasta_curadoria": "",
    "modelos": PARES["chatgpt"],
    "motores": MOTORES,
    "lote": 20,
    "tempo_limite_lote_s": 900,
    "peso_principal": 1.0,
    "peso_secundario": 0.5,
    "decaimento_anual": 0.85,
    "min_caracteres_por_pagina": 40,
}


def carregar(exigir_drive: bool = True) -> dict:
    cfg = json.loads(json.dumps(PADRAO))
    if ARQ_LOCAL.exists():
        cfg.update(json.loads(ARQ_LOCAL.read_text(encoding="utf-8")))
    elif exigir_drive:
        sys.exit("Falta configurar. Rode primeiro:  python configurar.py")
    if exigir_drive:
        p = Path(cfg["pasta_curadoria"])
        if not cfg["pasta_curadoria"] or not p.is_dir():
            sys.exit(f"Não achei a pasta da curadoria no Drive: '{p}'.\n"
                     "Confira se o Google Drive para computador está aberto e rode  python configurar.py")
        for nome in (PASTA_TEXTOS, PASTA_CLASSIF, PASTA_DESEMPATES, PASTA_RESULTADOS):
            (p / nome).mkdir(exist_ok=True)
        if not cfg.get("revisor"):
            sys.exit("Falta o seu nome em config_local.json (campo 'revisor'). Rode  python configurar.py")
    return cfg


def pasta(cfg: dict, nome: str) -> Path:
    return Path(cfg["pasta_curadoria"]) / nome

