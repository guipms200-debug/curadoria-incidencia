"""PASSO 2 — as duas IAs classificam cada questão, cada uma sem ver a outra.

Uso:
    python classificar.py USP-SP_2027                 (os dois modelos do seu config)
    python classificar.py USP-SP_2027 --modelo Sol    (só um deles)
    python classificar.py USP-SP_2027 --manual        (sem linha de comando: gera os
                                                        lotes para colar no chat)
    python classificar.py USP-SP_2027 --importar      (lê as respostas coladas no modo manual)

Manda as questões em lotes de 20 para cada modelo, pela linha de comando do Codex
(ChatGPT) ou do Claude Code, usando o plano de quem roda. Pode interromper e rodar
de novo: só manda o que ainda não tem resposta.

Grava no Drive, em "2 - Classificações das IAs/<prova>/":
    <Modelo>.jsonl          uma resposta por questão
    respostas_brutas/       o texto que cada IA devolveu, para auditoria
    par.json                quais dois modelos valem para o consenso desta prova
"""
import argparse
import json
import re
import shutil
import subprocess
import sys
import threading
import tempfile
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor

import config
from comum import (agora, anexar_jsonl, carregar_temas, ler_respostas_ia, normalizar_codigo,
                   pasta_classif, questoes_da_prova, respostas_modelo, status)

TRAVA = threading.Lock()


def espelhar_respostas(cfg, prova, respostas):
    """Copia respostas já produzidas pelas IAs. Não chama modelos nem escolhe temas."""
    if not isinstance(respostas, list) or len(respostas) > 1000:
        raise ValueError('Respostas compartilhadas inválidas.')
    qs = {q['numero'] for q in questoes_da_prova(cfg, prova)}
    temas = carregar_temas()
    pendentes = []
    pasta = pasta_classif(cfg, prova)
    par = pasta / 'par.json'
    if par.exists() and json.loads(par.read_text(encoding='utf-8'))['modelos'] != ['Sol', 'Terra']:
        raise ValueError('Esta pasta usa outro par de modelos; o original foi preservado.')
    existentes = {m: respostas_modelo(cfg, prova, m) for m in ('Sol', 'Terra')}
    for r in respostas:
        if not isinstance(r, dict) or r.get('modelo') not in ('a', 'b') or r.get('numero') not in qs:
            raise ValueError('Resposta compartilhada de questão desconhecida.')
        rotulo = 'Sol' if r['modelo'] == 'a' else 'Terra'
        if r.get('valido') and r.get('principal') is not None and r.get('principal') not in temas:
            raise ValueError('Resposta fora do catálogo oficial.')
        ant = existentes[rotulo].get(r['numero'])
        if ant:
            if any(ant.get(k) != r.get(k) for k in ('principal', 'secundario', 'valido')):
                raise ValueError('A classificação local difere da base comum. Nenhuma resposta foi substituída.')
            continue
        pendentes.append((rotulo, {**r, 'modelo':r.get('modelo_usado'), 'origem':'base compartilhada', 'por':r.get('por', 'Base compartilhada')}))
    if not pendentes:
        return
    pasta.mkdir(parents=True, exist_ok=True)
    if not par.exists():
        par.write_text(json.dumps({'modelos':['Sol','Terra'], 'por':cfg['revisor'], 'em':agora()}, ensure_ascii=False), encoding='utf-8')
    for rotulo, registro in pendentes:
        anexar_jsonl(pasta / (rotulo + '.jsonl'), registro)


def prompt_lote(lote: list[dict], temas: dict) -> str:
    lista = "\n".join(f"{c};{v['area']};{v['tema']}" for c, v in temas.items())
    qs = "\n\n".join(
        f"## Questão {q['numero']}{' [imagem]' if q.get('tem_imagem') else ''}\n"
        + re.sub(r"[ \t]+", " ", q["texto"]).strip()
        for q in lote)
    return f"""Você classifica questões de provas de residência médica do Brasil por tema, para medir a incidência de cada tema.

LISTA OFICIAL DE TEMAS (codigo;area;tema):
{lista}

REGRAS
1. Use somente códigos da lista, escritos exatamente como nela. Nunca invente código nem tema.
2. principal = o tema que o candidato precisa dominar para acertar a questão (o que ela cobra), não o cenário do caso. Exemplo: paciente diabético com infarto, em que a pergunta é a conduta no infarto: o tema é Síndrome Coronariana, não Diabetes.
3. secundario = um segundo tema da lista que a questão também cobra de verdade. Preencha sempre que existir; use null quando a questão cobra um tema só.
4. Se nenhum tema da lista serve, principal = "NENHUM".
5. "[imagem]" marca uma figura que não veio no texto. Classifique pelo texto.
6. Temas com o mesmo nome em duas áreas: Pediatria se o paciente for criança ou adolescente, Clínica Médica se for adulto. Entre Cirurgia Geral e Clínica Médica, a área do enfoque da questão.
7. Classifique cada uma das {len(lote)} questões abaixo, de forma independente, sem pular nenhuma.
8. Não use ferramentas, não leia nem crie arquivos. Responda só com o texto pedido.

RESPOSTA: somente um array JSON, um objeto por questão, na ordem, assim:
[{{"n": 12, "principal": "CM-06", "secundario": null}}]

QUESTÕES
{qs}"""


def comando(cfg: dict, m: dict) -> list[str]:
    modelo = [p.replace("{modelo}", m["modelo"]) for p in cfg["motores"][m["motor"]]]
    exe = (shutil.which('codex.exe') if modelo[0] == 'codex' else None) or shutil.which(modelo[0])
    if not exe:
        sys.exit(f"Não achei o programa '{modelo[0]}' (motor {m['motor']}). Instale e faça login, "
                 "ou use --manual.")
    if Path(exe).suffix.lower() == '.cmd' and modelo[0] == 'codex':
        js = Path(exe).parent / 'node_modules' / '@openai' / 'codex' / 'bin' / 'codex.js'
        node = shutil.which('node')
        if node and js.is_file():
            return [node, str(js)] + modelo[1:]
        sys.exit('Não encontrei o executável do Codex. Reinstale com npm install -g @openai/codex.')
    return [exe] + modelo[1:]


def registrar(cfg, prova, m, temas, resp_ia: list[dict], numeros: set[int], bruto_nome: str) -> set[int]:
    feitos = set()
    arq = pasta_classif(cfg, prova) / f"{m['rotulo']}.jsonl"
    for r in resp_ia:
        try:
            n = int(r.get("n"))
        except (TypeError, ValueError):
            continue
        if n not in numeros:
            continue
        p, ok_p = normalizar_codigo(r.get("principal"), temas)
        s, ok_s = normalizar_codigo(r.get("secundario"), temas)
        if s == p:
            s, ok_s = None, True
        with TRAVA:
            anexar_jsonl(arq, {"numero": n, "principal": p, "secundario": s if ok_s else None,
                               "valido": ok_p, "bruto": f"{r.get('principal')};{r.get('secundario')}",
                               "modelo": m.get("modelo"), "motor": m.get("motor"),
                               "por": cfg["revisor"], "arquivo_bruto": bruto_nome, "em": agora()})
        feitos.add(n)
    return feitos


def rodar_modelo(cfg, prova, m, questoes, temas) -> int:
    pend = [q for q in questoes if q["numero"] not in respostas_modelo(cfg, prova, m["rotulo"])]
    if not pend:
        print(f"[{m['rotulo']}] já tinha respondido todas.")
        return 0
    cmd = comando(cfg, m)
    brutas = pasta_classif(cfg, prova) / "respostas_brutas"
    brutas.mkdir(parents=True, exist_ok=True)
    tam = cfg["lote"]
    faltam = 0
    for i in range(0, len(pend), tam):
        lote = pend[i:i + tam]
        nums = {q["numero"] for q in lote}
        rotulo_lote = f"{lote[0]['numero']:03d}-{lote[-1]['numero']:03d}"
        for tentativa in (1, 2):
            with TRAVA:
                print(f"[{m['rotulo']}] questões {rotulo_lote} (tentativa {tentativa})...", flush=True)
            try:
                # Sessão e diretório novos: o modelo não recebe os arquivos da outra IA.
                with tempfile.TemporaryDirectory(prefix='curadoria-modelo-') as isolado:
                    mensagem = Path(isolado) / 'resposta.txt'
                    efetivo = cmd[:-1] + ['-o', str(mensagem), '-'] if m['motor'] == 'codex' else cmd
                    proc = subprocess.run(efetivo, input=prompt_lote(lote, temas).encode("utf-8"),
                                          capture_output=True, timeout=cfg["tempo_limite_lote_s"], cwd=isolado)
                    saida = mensagem.read_text(encoding='utf-8') if mensagem.exists() else proc.stdout.decode("utf-8", errors="replace")
                erro = proc.stderr.decode("utf-8", errors="replace")
            except subprocess.TimeoutExpired:
                saida, erro, proc = "", "tempo esgotado", None
            nome = f"{m['rotulo']}_{rotulo_lote}_{agora()}.txt"
            (brutas / nome).write_text(saida + ("\n\n--- stderr ---\n" + erro[-4000:] if erro else ""),
                                       encoding="utf-8")
            feitos = registrar(cfg, prova, m, temas, ler_respostas_ia(saida), nums, nome)
            nums -= feitos
            if not nums:
                break
            if proc is not None and proc.returncode != 0 and not feitos:
                print(f"[{m['rotulo']}] o programa falhou (código {proc.returncode}). Fim do erro:\n"
                      + erro[-1500:])
            lote = [q for q in lote if q["numero"] in nums]
        if nums:
            print(f"[{m['rotulo']}] ⚠ ficaram sem resposta: {sorted(nums)}")
            faltam += len(nums)
    return faltam


def manual(cfg, prova, questoes, temas, modelos):
    pasta = config.TRABALHO / prova
    pasta.mkdir(parents=True, exist_ok=True)
    for m in modelos:
        pend = [q for q in questoes if q["numero"] not in respostas_modelo(cfg, prova, m["rotulo"])]
        for i in range(0, len(pend), cfg["lote"]):
            lote = pend[i:i + cfg["lote"]]
            base = f"{m['rotulo']}_{lote[0]['numero']:03d}-{lote[-1]['numero']:03d}"
            (pasta / f"{base}.pergunta.md").write_text(prompt_lote(lote, temas), encoding="utf-8")
            resp = pasta / f"{base}.resposta.txt"
            if not resp.exists():
                resp.write_text("", encoding="utf-8")
    print(f"Lotes gerados em {pasta}.\nPara cada arquivo .pergunta.md: abra uma conversa NOVA com o modelo "
          "indicado no nome, cole o texto, copie a resposta inteira para o .resposta.txt de mesmo nome.\n"
          f"Depois rode:  python classificar.py {prova} --importar")


def importar(cfg, prova, questoes, temas, modelos):
    pasta = config.TRABALHO / prova
    numeros = {q["numero"] for q in questoes}
    for m in modelos:
        for resp in sorted(pasta.glob(f"{m['rotulo']}_*.resposta.txt")):
            texto = resp.read_text(encoding="utf-8")
            if texto.strip():
                brutas = pasta_classif(cfg, prova) / "respostas_brutas"
                brutas.mkdir(parents=True, exist_ok=True)
                (brutas / resp.name).write_text(texto, encoding="utf-8")
                feitos = registrar(cfg, prova, {**m, "motor": "manual"}, temas, ler_respostas_ia(texto),
                                   numeros, resp.name)
                print(f"{resp.name}: {len(feitos)} respostas importadas")


def resumo(cfg, prova, questoes) -> bool:
    par = [m["rotulo"] for m in cfg["modelos"]]
    a, b = (respostas_modelo(cfg, prova, r) for r in par)
    st = [status(a.get(q["numero"]), b.get(q["numero"])) for q in questoes]
    n_auto, n_rev, n_pend = st.count("auto"), st.count("revisar"), st.count("pendente")
    print(f"\n{prova}: {len(questoes)} questões · {n_auto} os dois concordam · "
          f"{n_rev} para desempate · {n_pend} pendentes")
    arq_par = pasta_classif(cfg, prova) / "par.json"
    if not n_pend and not arq_par.exists():
        arq_par.write_text(json.dumps({"modelos": par, "por": cfg["revisor"], "em": agora()},
                                      ensure_ascii=False), encoding="utf-8")
    elif arq_par.exists():
        dono = json.loads(arq_par.read_text(encoding="utf-8"))
        if dono["modelos"] != par:
            print(f"  Obs.: o consenso oficial desta prova é {' + '.join(dono['modelos'])} "
                  f"(de {dono['por']}). As suas respostas ficaram salvas ao lado, para o piloto.")
    if n_pend:
        print(f"Rode de novo para completar:  python classificar.py {prova}")
    else:
        print(f"Próximo passo:  python desempate.py {prova}")
    return not n_pend


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("prova")
    ap.add_argument("--modelo", help="rótulo de um dos modelos do config (ex.: Sol)")
    ap.add_argument("--manual", action="store_true")
    ap.add_argument("--importar", action="store_true")
    a = ap.parse_args()
    cfg = config.carregar()
    temas = carregar_temas()
    questoes = questoes_da_prova(cfg, a.prova)
    modelos = [m for m in cfg["modelos"] if not a.modelo or m["rotulo"].lower() == a.modelo.lower()]
    if not modelos:
        sys.exit(f"Modelo '{a.modelo}' não está no config. Opções: {[m['rotulo'] for m in cfg['modelos']]}")
    if a.manual:
        return manual(cfg, a.prova, questoes, temas, modelos)
    if a.importar:
        importar(cfg, a.prova, questoes, temas, modelos)
    else:
        print(f"{a.prova}: {len(questoes)} questões · modelos: "
              + ", ".join(f"{m['rotulo']} ({m['modelo']})" for m in modelos))
        with ThreadPoolExecutor(max_workers=len(modelos)) as ex:
            list(ex.map(lambda m: rodar_modelo(cfg, a.prova, m, questoes, temas), modelos))
    sys.exit(0 if resumo(cfg, a.prova, questoes) else 1)


if __name__ == "__main__":
    main()

