"""Ligação autenticada entre o site, os arquivos locais e Sol + Terra no Codex."""
import argparse
import csv
import io
import hashlib
import hmac
import json
import mimetypes
import os
import re
import secrets
import shutil
import subprocess
import sys
import threading
import tempfile
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

import config
from comum import (agora, anexar_jsonl, carregar_temas, gravar_jsonl, ler_jsonl,
                   par_da_prova, pasta_classif, provas_existentes, questoes_da_prova,
                   respostas_modelo, revisoes_da_prova, status)

SITE = 'https://curadoria-incidencia-residencia.expertprawn34.chatgpt.site'
MAX_BODY = 45 * 1024 * 1024


def nome_prova(valor):
    if not isinstance(valor, str) or not re.fullmatch(r'[\w-][\w.-]{0,119}', valor):
        raise ValueError('Use um nome de prova como USP-SP_2027, sem barras.')
    return valor


def validar_questoes(dados):
    prova = nome_prova(dados.get('prova'))
    qs, esperado = dados.get('questoes'), dados.get('esperado')
    if type(esperado) is not int or not 1 <= esperado <= 500 or not isinstance(qs, list):
        raise ValueError('Confirme quantas questões a prova deveria ter.')
    if len(qs) != esperado or any(not isinstance(q, dict) or type(q.get('numero')) is not int for q in qs):
        raise ValueError('Quantidade de questões incompleta.')
    if {q['numero'] for q in qs} != set(range(1, esperado + 1)):
        raise ValueError('Há números ausentes ou repetidos. Corrija antes de classificar.')
    if any(not isinstance(q.get('texto'), str) or not q['texto'].strip() or len(q['texto']) > 100000 for q in qs):
        raise ValueError('Há questão vazia ou muito grande.')
    banca = dados.get('banca')
    ano = dados.get('ano')
    if not isinstance(banca, str) or not banca.strip() or len(banca) > 100:
        raise ValueError('Informe a banca.')
    if ano is not None and (type(ano) is not int or not 1900 <= ano <= 2200):
        raise ValueError('Ano inválido.')
    return prova, sorted(qs, key=lambda q: q['numero'])


def configurar(dados):
    nome = dados.get('revisor', '').strip()
    if not re.fullmatch(r'[\w -]{1,80}', nome):
        raise ValueError('Informe seu nome sem barras ou símbolos especiais.')
    valor = dados.get('pasta', '').strip()
    pasta = Path(valor).expanduser() if valor else config.TRABALHO / 'Curadoria de incidência'
    if valor and (not pasta.is_absolute() or not pasta.is_dir()):
        raise ValueError('A pasta informada não existe. Use o caminho completo da pasta sincronizada.')
    pasta.mkdir(parents=True, exist_ok=True)
    atual = config.carregar(exigir_drive=False)
    atual.update(revisor=nome, pasta_curadoria=str(pasta.resolve()), modelos=config.PARES['chatgpt'], drive_conectado=False)
    # O site aceita somente o par pedido e usa a configuração atual do motor.
    atual['motores']['codex'] = config.MOTORES['codex']
    config.ARQ_LOCAL.write_text(json.dumps(atual, ensure_ascii=False, indent=2), encoding='utf-8')
    for sub in (config.PASTA_TEXTOS, config.PASTA_CLASSIF, config.PASTA_DESEMPATES, config.PASTA_RESULTADOS):
        (pasta / sub).mkdir(exist_ok=True)
    return atual


def configurado(cfg):
    return bool(cfg.get('revisor') and cfg.get('pasta_curadoria') and Path(cfg['pasta_curadoria']).is_dir())


def escolher_drive(dados):
    """A pessoa escolhe uma pasta existente no seletor nativo; nenhuma credencial Google sai do computador."""
    codigo = "import tkinter as t; from tkinter import filedialog; r=t.Tk(); r.withdraw(); r.attributes('-topmost',True); p=filedialog.askdirectory(title='Escolha Curadoria de incidência no Google Drive',mustexist=True); print(p); r.destroy()"
    p = subprocess.run([sys.executable, '-c', codigo], capture_output=True, timeout=230,
                       encoding='utf-8', errors='replace', env={**os.environ, 'PYTHONIOENCODING':'utf-8'})
    if p.returncode:
        raise ValueError('Não foi possível abrir o seletor. Informe a pasta em Como usar.')
    pasta = p.stdout.strip()
    if not pasta:
        raise ValueError('Seleção cancelada. A configuração anterior foi preservada.')
    cfg = configurar({**dados, 'pasta': pasta})
    cfg['drive_conectado'] = True
    config.ARQ_LOCAL.write_text(json.dumps(cfg, ensure_ascii=False, indent=2), encoding='utf-8')
    return cfg


def exportar_compartilhado(cfg, dados):
    """Exporta uma fotografia da base comum, sem alterar classificações ou decisões."""
    prova = nome_prova(dados.get('prova'))
    if not configurado(cfg) or not cfg.get('drive_conectado'):
        raise ValueError('Clique em Conectar Drive e escolha a pasta compartilhada primeiro.')
    arquivos = dados.get('arquivos')
    permitidos = {'classificacoes.csv', 'incidencia_prova.csv', 'incidencia_geral.csv'}
    if not isinstance(arquivos, dict) or set(arquivos) != permitidos:
        raise ValueError('Arquivos de exportação inválidos.')
    if any(not isinstance(v, str) or len(v) > 2_000_000 for v in arquivos.values()):
        raise ValueError('Exportação muito grande.')
    pasta = config.pasta(cfg, config.PASTA_RESULTADOS) / 'Exportacoes' / prova / (str(agora()) + '-' + secrets.token_hex(4))
    pasta.mkdir(parents=True, exist_ok=False)
    for nome, conteudo in arquivos.items():
        # Os arquivos são novos. Neutraliza fórmulas mesmo em exportações externas.
        linhas = csv.reader(io.StringIO(conteudo.lstrip('\ufeff')), delimiter=';')
        with (pasta / nome).open('x', encoding='utf-8-sig', newline='') as f:
            gravador = csv.writer(f, delimiter=';')
            for linha in linhas:
                gravador.writerow(["'" + c if c.startswith(('=', '+', '-', '@', '\t', '\r', '\n')) else c for c in linha])
    return {'ok': True, 'arquivos': sorted(arquivos)}


def preparar(cfg, dados):
    prova, qs = validar_questoes(dados)
    if not configurado(cfg):
        raise ValueError('Conclua a configuração em Como usar.')
    arquivo = config.pasta(cfg, config.PASTA_TEXTOS) / f'{prova}.questoes.jsonl'
    if arquivo.exists():
        anteriores = ler_jsonl(arquivo)
        if [(q['numero'], q['texto']) for q in anteriores] != [(q['numero'], q['texto']) for q in qs]:
            raise ValueError('Esta prova já tem outra extração. Abra a existente ou use outro nome; nada foi sobrescrito.')
        return prova
    if pasta_classif(cfg, prova).exists():
        raise ValueError('Já existe pasta de classificação desta prova. Confira o responsável antes de continuar.')
    registros = [{**q, 'prova': prova, 'banca': dados['banca'], 'ano': dados.get('ano'),
                  'extraido_por': cfg['revisor'], 'em': agora()} for q in qs]
    gravar_jsonl(arquivo, registros)
    texto = config.pasta(cfg, config.PASTA_TEXTOS) / f'{prova}.txt'
    if not texto.exists():
        texto.write_text(dados.get('texto', ''), encoding='utf-8')
    return prova


def dados_prova(cfg, prova):
    qs = questoes_da_prova(cfg, prova)
    par = par_da_prova(cfg, prova)
    a, b = [respostas_modelo(cfg, prova, r) for r in par]
    revisoes, conflitos = revisoes_da_prova(cfg, prova)
    return {'prova': prova, 'banca': qs[0].get('banca'), 'ano': qs[0].get('ano'),
            'modelos': par, 'questoes': qs, 'a': a, 'b': b, 'revisoes': revisoes,
            'conflitos': conflitos, 'contagens': {par[0]: len(a), par[1]: len(b)}}


def validar_revisao(cfg, prova, dados):
    numero = dados.get('numero')
    if type(numero) is not int or numero not in {q['numero'] for q in questoes_da_prova(cfg, prova)}:
        raise ValueError('Questão não encontrada nesta prova.')
    temas = carregar_temas()
    descartar = dados.get('descartar') is True
    p, s = dados.get('principal'), dados.get('secundario')
    if not descartar and (p not in temas or (s is not None and s not in temas)):
        raise ValueError('Escolha somente códigos do catálogo oficial.')
    req = dados.get('request_id')
    if not isinstance(req, str) or not re.fullmatch(r'[\w-]{8,100}', req):
        raise ValueError('Identificador de salvamento inválido.')
    return {'numero': numero, 'principal': None if descartar else p,
            'secundario': None if descartar or p == s else s, 'descartar': descartar,
            'revisor': cfg['revisor'], 'modelos': par_da_prova(cfg, prova),
            'request_id': req, 'em': agora()}


class Servico:
    def __init__(self, cfg):
        self.cfg = cfg
        self.token = secrets.token_urlsafe(32)
        self.trava = threading.RLock()
        self.job = {'estado': 'ocioso', 'log': '', 'prova': None}
        self.processo = None

    def iniciar(self, prova, dados):
        nome_prova(prova)
        with self.trava:
            if self.job['estado'] == 'executando':
                raise ValueError('Já há uma classificação em andamento.')
            qs = questoes_da_prova(self.cfg, prova)
            if dados.get('esperado') != len(qs) or {q['numero'] for q in qs} != set(range(1, len(qs) + 1)):
                raise ValueError('A contagem de questões não confere.')
            if [m['rotulo'] for m in self.cfg['modelos']] != ['Sol', 'Terra']:
                raise ValueError('Configure Sol e Terra em Como usar. Nenhum modelo será substituído automaticamente.')
            if [(m.get('motor'), m.get('modelo')) for m in self.cfg['modelos']] != [('codex','gpt-6.2-sol'),('codex','gpt-6.1-terra')]:
                raise ValueError('Atualize a configuração em Como usar para o par GPT-6.2 Sol + GPT-6.1 Terra.')
            par = pasta_classif(self.cfg, prova) / 'par.json'
            if par.exists() and json.loads(par.read_text(encoding='utf-8'))['modelos'] != ['Sol','Terra']:
                raise ValueError('Esta prova tem outro par oficial. Preserve o original e faça o piloto do novo par separadamente.')
            if pasta_classif(self.cfg, prova).exists() and dados.get('confirmar_existente') is not True:
                raise ValueError('Já existem classificações. Confirme com o responsável antes de continuar.')
            if not shutil.which('codex') and not shutil.which('codex.exe'):
                raise ValueError('Codex não encontrado. Siga a instalação em Como usar e faça codex login.')
            self.job = {'estado': 'executando', 'log': '', 'prova': prova}
            threading.Thread(target=self.rodar, args=(prova,), daemon=True).start()

    def rodar(self, prova):
        try:
            env = {**os.environ, 'PYTHONIOENCODING': 'utf-8', 'CURADORIA_CONFIG': str(config.ARQ_LOCAL)}
            p = subprocess.Popen([sys.executable, '-u', str(config.RAIZ / 'classificar.py'), prova],
                                 cwd=config.RAIZ, env=env, stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                                 text=True, encoding='utf-8', errors='replace')
            with self.trava:
                self.processo = p
            for linha in p.stdout:
                with self.trava:
                    self.job['log'] = (self.job['log'] + linha)[-30000:]
            codigo = p.wait()
            with self.trava:
                self.job['estado'] = 'concluido' if codigo == 0 else 'falhou'
                self.job['codigo'] = codigo
        except Exception as e:
            with self.trava:
                self.job.update(estado='falhou', log=str(e))
        finally:
            with self.trava:
                self.processo = None


def criar_servidor(cfg=None, porta=8766):
    servico = Servico(cfg or config.carregar(exigir_drive=False))

    class H(BaseHTTPRequestHandler):
        def log_message(self, *args):
            pass

        def origem_local(self):
            return f'http://127.0.0.1:{self.server.server_port}'

        def origem_valida(self):
            return self.headers.get('Origin') in (None, self.origem_local(), SITE)

        def host_valido(self):
            return self.headers.get('Host') == f'127.0.0.1:{self.server.server_port}'

        def cabecalhos(self, tipo, tamanho):
            origem = self.headers.get('Origin')
            if origem in (self.origem_local(), SITE):
                self.send_header('Access-Control-Allow-Origin', origem)
                self.send_header('Vary', 'Origin')
            self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
            self.send_header('Access-Control-Allow-Headers', 'Content-Type, X-Curadoria-Token')
            self.send_header('Access-Control-Allow-Private-Network', 'true')
            self.send_header('Content-Type', tipo)
            self.send_header('Content-Length', str(tamanho))
            self.send_header('Cache-Control', 'no-store')
            self.send_header('X-Content-Type-Options', 'nosniff')

        def responder(self, obj, codigo=200):
            corpo = json.dumps(obj, ensure_ascii=False).encode('utf-8')
            self.send_response(codigo)
            self.cabecalhos('application/json; charset=utf-8', len(corpo))
            self.end_headers()
            self.wfile.write(corpo)

        def autorizado(self):
            return (self.host_valido() and self.origem_valida() and
                    hmac.compare_digest(self.headers.get('X-Curadoria-Token', ''), servico.token))

        def do_OPTIONS(self):
            if not self.host_valido() or not self.origem_valida() or not self.headers.get('Origin'):
                return self.responder({'erro': 'Origem não autorizada.'}, 403)
            self.send_response(204)
            self.cabecalhos('text/plain', 0)
            self.end_headers()

        def do_GET(self):
            if not self.host_valido():
                return self.responder({'erro': 'Host inválido.'}, 403)
            url = urlparse(self.path)
            if url.path == '/conectar':
                self.send_response(303)
                self.send_header('Location', SITE + '/#conectar=' + servico.token)
                self.send_header('Cache-Control', 'no-store')
                self.send_header('Content-Length', '0')
                self.end_headers()
                return
            if url.path == '/api/bootstrap':
                if self.headers.get('Origin') not in (None, self.origem_local()) or self.headers.get('Sec-Fetch-Site') == 'cross-site':
                    return self.responder({'erro': 'Abra a página local.'}, 403)
                return self.responder({'token': servico.token})
            if url.path.startswith('/api/'):
                if not self.autorizado():
                    return self.responder({'erro': 'Conecte o programa local em Como usar.'}, 403)
                try:
                    cfg = servico.cfg
                    if url.path == '/api/v2/session':
                        return self.responder({'configurado': configurado(cfg), 'revisor': cfg.get('revisor'),
                            'pasta': cfg.get('pasta_curadoria'), 'modelos': cfg['modelos'],
                            'codex': bool(shutil.which('codex') or shutil.which('codex.exe')),
                            'ocr': bool(shutil.which('tesseract')), 'drive_conectado': bool(cfg.get('drive_conectado')), 'versao': 3})
                    if not configurado(cfg):
                        raise ValueError('Conclua a configuração em Como usar.')
                    if url.path == '/api/v2/provas':
                        provas = []
                        for prova in provas_existentes(cfg):
                            qs = questoes_da_prova(cfg, prova)
                            provas.append({'prova': prova, 'banca': qs[0].get('banca'), 'ano': qs[0].get('ano'), 'total': len(qs), 'modelos': par_da_prova(cfg, prova)})
                        return self.responder({'provas': provas})
                    if url.path == '/api/v2/prova':
                        prova = nome_prova(parse_qs(url.query).get('prova', [''])[0])
                        return self.responder(dados_prova(cfg, prova))
                    if url.path == '/api/v2/job':
                        with servico.trava:
                            return self.responder(dict(servico.job))
                    raise ValueError('Rota desconhecida.')
                except (ValueError, OSError, SystemExit) as e:
                    return self.responder({'erro': str(e)}, 400)
            # Somente os arquivos públicos do site; não serve config, provas ou dados.
            relativo = 'index.html' if url.path == '/' else url.path.lstrip('/')
            raiz = (config.RAIZ / 'dist').resolve()
            alvo = (raiz / relativo).resolve()
            if not alvo.is_relative_to(raiz) or not alvo.is_file():
                return self.responder({'erro': 'Não encontrado.'}, 404)
            corpo = alvo.read_bytes()
            tipo = {'js': 'text/javascript', 'mjs': 'text/javascript', 'css': 'text/css', 'html': 'text/html'}.get(alvo.suffix[1:], mimetypes.guess_type(str(alvo))[0] or 'application/octet-stream')
            self.send_response(200)
            self.cabecalhos(tipo + '; charset=utf-8', len(corpo))
            self.end_headers()
            self.wfile.write(corpo)

        def do_POST(self):
            if not self.autorizado():
                return self.responder({'erro': 'Pedido não autorizado.'}, 403)
            try:
                tam = int(self.headers.get('Content-Length', 0))
                if not 0 < tam <= MAX_BODY:
                    raise ValueError('Arquivo vazio ou maior que 45 MB.')
                bruto = self.rfile.read(tam)
                caminho = urlparse(self.path).path
                if caminho == '/api/v2/ocr':
                    exe = shutil.which('tesseract')
                    if not exe:
                        raise ValueError('Instale o Tesseract com o idioma Português, conforme Como usar, e reabra o programa local.')
                    if not (bruto.startswith(b'\x89PNG') or bruto.startswith(b'\xff\xd8')):
                        raise ValueError('Imagem inválida para OCR.')
                    with tempfile.TemporaryDirectory(prefix='curadoria-ocr-') as pasta:
                        entrada = Path(pasta) / 'pagina.png'
                        entrada.write_bytes(bruto)
                        proc = subprocess.run([exe, str(entrada), 'stdout', '-l', 'por+eng'], capture_output=True, timeout=120)
                        if proc.returncode:
                            raise ValueError('O OCR falhou. Confira a instalação do idioma Português no Tesseract.')
                        texto = proc.stdout.decode('utf-8', errors='replace')
                    return self.responder({'texto': texto})
                if caminho == '/api/v2/pdf':
                    prova = nome_prova(parse_qs(urlparse(self.path).query).get('prova', [''])[0])
                    if not bruto.startswith(b'%PDF-'):
                        raise ValueError('O arquivo não é um PDF válido.')
                    pasta = (Path(servico.cfg['pasta_curadoria']) / '0 - PDFs originais' / prova) if servico.cfg.get('drive_conectado') else config.TRABALHO / 'originais' / prova
                    pasta.mkdir(parents=True, exist_ok=True)
                    arquivo = pasta / (hashlib.sha256(bruto).hexdigest()[:20] + '.pdf')
                    if not arquivo.exists():
                        arquivo.write_bytes(bruto)
                    return self.responder({'ok': True, 'arquivo': arquivo.name})
                dados = json.loads(bruto)
                if not isinstance(dados, dict):
                    raise ValueError('Pedido inválido.')
                with servico.trava:
                    if caminho == '/api/v3/drive':
                        if servico.job['estado'] == 'executando':
                            raise ValueError('Espere a classificação terminar antes de mudar a pasta.')
                        servico.cfg = escolher_drive(dados)
                        return self.responder({'ok': True})
                    if caminho == '/api/v3/exportar':
                        return self.responder(exportar_compartilhado(servico.cfg, dados))
                    if caminho == '/api/v2/configurar':
                        if servico.job['estado'] == 'executando':
                            raise ValueError('Espere a classificação terminar antes de mudar a pasta.')
                        servico.cfg = configurar(dados)
                        return self.responder({'ok': True})
                    if caminho == '/api/v2/rascunho':
                        prova = nome_prova(dados.get('prova'))
                        pasta = config.TRABALHO / 'rascunhos' / prova
                        pasta.mkdir(parents=True, exist_ok=True)
                        tmp = pasta / 'atual.tmp'
                        tmp.write_text(json.dumps(dados, ensure_ascii=False), encoding='utf-8')
                        tmp.replace(pasta / 'atual.json')
                        return self.responder({'ok': True})
                    if caminho == '/api/v2/preparar':
                        prova = preparar(servico.cfg, dados)
                        if dados.get('respostas_existentes'):
                            from classificar import espelhar_respostas
                            espelhar_respostas(servico.cfg, prova, dados['respostas_existentes'])
                        return self.responder({'ok': True, 'prova': prova})
                    prova = nome_prova(dados.get('prova'))
                    if not configurado(servico.cfg):
                        raise ValueError('Conclua a configuração em Como usar.')
                    if caminho == '/api/v2/classificar':
                        servico.iniciar(prova, dados)
                        return self.responder({'ok': True}, 202)
                    if caminho == '/api/v2/parar':
                        p = servico.processo
                        if p and p.poll() is None:
                            if os.name == 'nt':
                                subprocess.run(['taskkill', '/PID', str(p.pid), '/T', '/F'], capture_output=True)
                            else:
                                p.terminate()
                        return self.responder({'ok': True})
                    if caminho == '/api/v2/revisao':
                        registro = validar_revisao(servico.cfg, prova, dados)
                        arquivo = config.pasta(servico.cfg, config.PASTA_DESEMPATES) / f'{prova}__{servico.cfg["revisor"]}.jsonl'
                        anterior = next((r for r in ler_jsonl(arquivo) if r.get('request_id') == registro['request_id']), None)
                        if anterior and (anterior['numero'], anterior.get('principal'), anterior.get('secundario'), anterior.get('descartar')) != (registro['numero'], registro['principal'], registro['secundario'], registro['descartar']):
                            raise ValueError('Identificador já utilizado para outra decisão.')
                        if not anterior:
                            anexar_jsonl(arquivo, registro)
                        return self.responder({'ok': True, 'registro': anterior or registro})
                    if caminho == '/api/v2/resultados':
                        d = dados_prova(servico.cfg, prova)
                        pend = [q['numero'] for q in d['questoes'] if q['numero'] not in d['revisoes'] and status(d['a'].get(q['numero']), d['b'].get(q['numero'])) != 'auto']
                        if pend:
                            raise ValueError(f'Ainda há {len(pend)} questões sem decisão. Termine a conciliação.')
                        import resultados
                        resultados.gerar(servico.cfg, [prova])
                        return self.responder({'ok': True, 'pasta': str(config.pasta(servico.cfg, config.PASTA_RESULTADOS))})
                    raise ValueError('Rota desconhecida.')
            except (ValueError, TypeError, OSError, SystemExit) as e:
                return self.responder({'erro': str(e)}, 400)

    srv = ThreadingHTTPServer(('127.0.0.1', porta), H)
    srv.servico = servico
    return srv


def main():
    if hasattr(sys.stdout, 'reconfigure'):
        sys.stdout.reconfigure(encoding='utf-8', errors='replace')
        sys.stderr.reconfigure(encoding='utf-8', errors='replace')
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--porta', type=int, default=8766)
    ap.add_argument('--sem-abrir', action='store_true')
    ap.add_argument('--local', action='store_true', help='abre a mesma interface no computador')
    a = ap.parse_args()
    srv = criar_servidor(porta=a.porta)
    local = f'http://127.0.0.1:{srv.server_port}/'
    print(f'Programa local iniciado. Interface local: {local}', flush=True)
    if not a.sem_abrir:
        # O fragmento não é enviado ao servidor da hospedagem. O navegador o remove após ler.
        webbrowser.open(local if a.local else SITE + '/#conectar=' + srv.servico.token)
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        srv.server_close()


if __name__ == '__main__':
    main()
