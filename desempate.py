"""PASSO 3 — desempate: você decide onde as duas IAs divergiram.

Uso:
    python desempate.py USP-SP_2027          (abre a página no navegador)
    python desempate.py USP-SP_2027 --tudo   (mostra todas as questões, para piloto/auditoria)

Abre uma página no seu navegador (só no seu computador). Cada "Salvar" grava na hora
no Drive, em "3 - Desempates/<prova>__<seu nome>.jsonl". Pode fechar e voltar depois.
Ao clicar em "Terminei", a página gera os resultados da prova (passo 4).

Quem decide é sempre a pessoa. A IA que estiver rodando este script não escolhe temas.
"""
import argparse
import json
import socket
import threading
import webbrowser
from collections import Counter
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

import config
from comum import (agora, anexar_jsonl, carregar_temas, normalizar_codigo, par_da_prova, provas_existentes,
                   questoes_da_prova, respostas_modelo, revisoes_da_prova, status)

HTML = (config.RAIZ / "desempate.html").read_text(encoding="utf-8")


def uso_dos_temas(cfg) -> Counter:
    """Quantas vezes cada tema já foi decidido (para ordenar as sugestões da busca)."""
    c = Counter()
    for prova in provas_existentes(cfg):
        revs, _ = revisoes_da_prova(cfg, prova)
        for r in revs.values():
            for k in ("principal", "secundario"):
                if r.get(k):
                    c[r[k]] += 1
    return c


def montar_dados(cfg, prova, tudo):
    temas = carregar_temas()
    questoes = questoes_da_prova(cfg, prova)
    ra, rb = par_da_prova(cfg, prova)
    a, b = respostas_modelo(cfg, prova, ra), respostas_modelo(cfg, prova, rb)
    revs, conflitos = revisoes_da_prova(cfg, prova)
    lista = []
    for q in questoes:
        n = q["numero"]
        qa, qb = a.get(n), b.get(n)
        lista.append({
            "numero": n, "texto": q["texto"], "tem_imagem": q.get("tem_imagem", False),
            "a": {"p": qa and qa["principal"], "s": qa and qa.get("secundario"), "ok": bool(qa and qa["valido"])},
            "b": {"p": qb and qb["principal"], "s": qb and qb.get("secundario"), "ok": bool(qb and qb["valido"])},
            "status": status(qa, qb),
        })
    return {
        "prova": prova, "revisor": cfg["revisor"], "modelos": [ra, rb], "tudo": tudo,
        "temas": [[c, v["area"], v["tema"]] for c, v in temas.items()],
        "questoes": lista, "revisoes": {str(k): v for k, v in revs.items()},
        "conflitos": conflitos, "uso": dict(uso_dos_temas(cfg)),
    }


def servidor(cfg, prova, tudo):
    arq = config.pasta(cfg, config.PASTA_DESEMPATES) / f"{prova}__{cfg['revisor']}.jsonl"
    temas = carregar_temas()
    fim = threading.Event()

    class H(BaseHTTPRequestHandler):
        def log_message(self, *a):
            pass

        def _json(self, obj, code=200):
            corpo = json.dumps(obj, ensure_ascii=False).encode("utf-8")
            self.send_response(code)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(corpo)))
            self.end_headers()
            self.wfile.write(corpo)

        def do_GET(self):
            if self.path == "/":
                corpo = HTML.encode("utf-8")
                self.send_response(200)
                self.send_header("Content-Type", "text/html; charset=utf-8")
                self.send_header("Content-Length", str(len(corpo)))
                self.end_headers()
                self.wfile.write(corpo)
            elif self.path == "/api/dados":
                self._json(montar_dados(cfg, prova, tudo))
            else:
                self.send_error(404)

        def do_POST(self):
            tam = int(self.headers.get("Content-Length", 0))
            dados = json.loads(self.rfile.read(tam) or b"{}")
            if self.path == "/api/salvar":
                p, ok_p = normalizar_codigo(dados.get("principal"), temas)
                s, ok_s = normalizar_codigo(dados.get("secundario"), temas)
                descartar = bool(dados.get("descartar"))
                if not descartar and (not p or not ok_p or not ok_s):
                    return self._json({"erro": "código de tema inválido"}, 400)
                reg = {"numero": int(dados["numero"]), "principal": None if descartar else p,
                       "secundario": None if descartar or s == p else s, "descartar": descartar,
                       "modelos": dados.get("modelos"), "ia": dados.get("ia"),
                       "revisor": cfg["revisor"], "em": agora()}
                anexar_jsonl(arq, reg)
                self._json({"ok": True, "registro": reg})
            elif self.path == "/api/fim":
                self._json({"ok": True})
                fim.set()
            else:
                self.send_error(404)

    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        porta = s.getsockname()[1]
    srv = ThreadingHTTPServer(("127.0.0.1", porta), H)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{porta}/"
    print(f"Desempate de {prova} aberto em {url}\n(se o navegador não abrir, copie o endereço). "
          "Clique em 'Terminei' na página quando acabar, ou Ctrl+C aqui.")
    webbrowser.open(url)
    try:
        fim.wait()
    except KeyboardInterrupt:
        pass
    srv.shutdown()


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("prova")
    ap.add_argument("--tudo", action="store_true", help="mostra todas as questões, não só as divergências")
    a = ap.parse_args()
    cfg = config.carregar()
    questoes_da_prova(cfg, a.prova)
    servidor(cfg, a.prova, a.tudo)
    import resultados
    resultados.gerar(cfg, [a.prova])


if __name__ == "__main__":
    main()
