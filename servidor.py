"""Painel local: python servidor.py (somente 127.0.0.1).

Usa os scripts existentes. O desempate abre a página original para a pessoa.
Não recebe comandos livres, não classifica questões nem decide desempates.
"""
import argparse
import hmac
import json
import re
import secrets
import shutil
import subprocess
import sys
import threading
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse

import config
from comum import provas_existentes, questoes_da_prova, pasta_classif
from exportar_site import montar_dados

RAIZ_WEB = config.RAIZ / 'dist'
LIMITE = 16_384


def preparar_comando(cfg, dados):
    acao = dados.get('acao')
    prova = dados.get('prova', '')
    if not isinstance(prova, str) or not re.fullmatch(r'[\w.-]{1,120}', prova) or prova.startswith('.'):
        raise ValueError('Use um identificador de prova como USP-SP_2027.')
    existentes = provas_existentes(cfg)
    if acao == 'extrair':
        pdf = Path(dados.get('pdf', '')).expanduser()
        if not pdf.is_absolute() or not pdf.is_file() or pdf.suffix.lower() != '.pdf':
            raise ValueError('Informe o caminho completo de um PDF existente neste computador.')
        if prova in existentes:
            raise ValueError('A prova já foi extraída. O painel não sobrescreve extrações.')
        args = ['extrair.py', str(pdf), '--prova', prova]
    else:
        if prova not in existentes:
            raise ValueError('Extraia a prova primeiro.')
        if acao == 'classificar':
            qs = questoes_da_prova(cfg, prova)
            esperado = dados.get('esperado')
            if type(esperado) is not int or not 1 <= esperado <= 500:
                raise ValueError('Confirme o número de questões indicado no caderno (1 a 500).')
            if len(qs) != esperado or {q['numero'] for q in qs} != set(range(1, esperado + 1)):
                raise ValueError('A extração não bate com a quantidade e sequência esperadas. Resolva antes de classificar.')
            if pasta_classif(cfg, prova).exists() and dados.get('confirmar_existente') is not True:
                raise ValueError('Já existem classificações. Confirme com o responsável antes de continuar.')
            args = ['classificar.py', prova]
        elif acao == 'desempate':
            # A página existente, aberta no navegador da pessoa, é a única que grava decisões.
            args = ['desempate.py', prova]
        elif acao == 'resultados':
            args = ['resultados.py', prova]
        elif acao == 'piloto':
            revisor = dados.get('gabarito', '')
            if not isinstance(revisor, str) or not re.fullmatch(r'[\w -]{1,80}', revisor):
                raise ValueError('Informe o nome do revisor do gabarito.')
            args = ['piloto.py', prova, '--gabarito', revisor]
        else:
            raise ValueError('Ação desconhecida.')
    return [sys.executable, '-u', *args]


def criar_servidor(cfg, porta=0):
    token = secrets.token_urlsafe(32)
    trava = threading.Lock()
    trabalho = {'estado': 'ocioso', 'log': '', 'acao': None}

    def executar(cmd, acao):
        try:
            with subprocess.Popen(cmd, cwd=config.RAIZ, stdout=subprocess.PIPE,
                                  stderr=subprocess.STDOUT, text=True, encoding='utf-8',
                                  errors='replace', env={**__import__('os').environ, 'PYTHONIOENCODING': 'utf-8'}) as p:
                for linha in p.stdout:
                    with trava:
                        trabalho['log'] = (trabalho['log'] + linha)[-24000:]
                codigo = p.wait()
            with trava:
                trabalho.update(estado='concluido' if codigo == 0 else 'falhou', codigo=codigo)
        except Exception as e:
            with trava:
                trabalho.update(estado='falhou', log=str(e))

    class H(BaseHTTPRequestHandler):
        def log_message(self, *args):
            pass

        def resposta(self, obj, codigo=200):
            corpo = json.dumps(obj, ensure_ascii=False).encode('utf-8')
            self.send_response(codigo)
            self.send_header('Content-Type', 'application/json; charset=utf-8')
            self.send_header('Content-Length', str(len(corpo)))
            self.send_header('Cache-Control', 'no-store')
            self.send_header('X-Content-Type-Options', 'nosniff')
            self.end_headers()
            self.wfile.write(corpo)

        def host_valido(self):
            return self.headers.get('Host') == f'127.0.0.1:{self.server.server_port}'

        def do_GET(self):
            if not self.host_valido():
                return self.resposta({'erro': 'Host inválido.'}, 403)
            caminho = urlparse(self.path).path
            if caminho == '/api/session':
                return self.resposta({'token': token, 'revisor': cfg['revisor'],
                                      'modelos': cfg['modelos'],
                                      'motores_disponiveis': {k: bool(shutil.which(v[0])) for k, v in cfg['motores'].items()}})
            if caminho == '/api/data':
                try:
                    return self.resposta(montar_dados(cfg, incluir_textos=True))
                except (Exception, SystemExit) as e:
                    return self.resposta({'erro': str(e)}, 400)
            if caminho == '/api/job':
                with trava:
                    return self.resposta(dict(trabalho))
            arquivos = {'/': ('index.html', 'text/html; charset=utf-8'),
                        '/style.css': ('style.css', 'text/css; charset=utf-8'),
                        '/app.js': ('app.js', 'text/javascript; charset=utf-8'),
                        '/core.mjs': ('core.mjs', 'text/javascript; charset=utf-8')}
            if caminho not in arquivos:
                return self.resposta({'erro': 'Não encontrado.'}, 404)
            nome, tipo = arquivos[caminho]
            corpo = (RAIZ_WEB / nome).read_bytes()
            self.send_response(200)
            self.send_header('Content-Type', tipo)
            self.send_header('Content-Length', str(len(corpo)))
            self.send_header('Cache-Control', 'no-store')
            self.send_header('X-Content-Type-Options', 'nosniff')
            self.send_header('Content-Security-Policy', "default-src 'self'; style-src 'self'; script-src 'self'; connect-src 'self'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'")
            self.end_headers()
            self.wfile.write(corpo)

        def do_POST(self):
            origem = f'http://127.0.0.1:{self.server.server_port}'
            if (not self.host_valido() or self.headers.get('Origin') != origem or
                    not hmac.compare_digest(self.headers.get('X-Curadoria-Token', ''), token)):
                return self.resposta({'erro': 'Abra o painel local e use seus botões.'}, 403)
            if self.path != '/api/job':
                return self.resposta({'erro': 'Não encontrado.'}, 404)
            try:
                tam = int(self.headers.get('Content-Length', 0))
                if not 0 < tam <= LIMITE:
                    raise ValueError('Pedido muito grande ou vazio.')
                dados = json.loads(self.rfile.read(tam))
                if not isinstance(dados, dict):
                    raise ValueError('Pedido inválido.')
                cmd = preparar_comando(cfg, dados)
                with trava:
                    if trabalho['estado'] == 'executando':
                        return self.resposta({'erro': 'Já há uma operação em andamento.'}, 409)
                    trabalho.update(estado='executando', log='', acao=dados['acao'])
                threading.Thread(target=executar, args=(cmd, dados['acao']), daemon=True).start()
                return self.resposta({'ok': True}, 202)
            except (ValueError, TypeError, OSError, SystemExit) as e:
                return self.resposta({'erro': str(e)}, 400)

    return ThreadingHTTPServer(('127.0.0.1', porta), H)


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--porta', type=int, default=0)
    ap.add_argument('--sem-abrir', action='store_true')
    a = ap.parse_args()
    srv = criar_servidor(config.carregar(), a.porta)
    url = f'http://127.0.0.1:{srv.server_port}/'
    print(f'Painel local: {url}', flush=True)
    if not a.sem_abrir:
        webbrowser.open(url)
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        srv.server_close()


if __name__ == '__main__':
    from ponte import main as fluxo_principal
    fluxo_principal()
