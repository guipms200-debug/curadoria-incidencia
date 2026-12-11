"""Testes isolados: dados sintéticos, sem acesso ao Drive ou aos modelos."""
import http.client
import json
import tempfile
import threading
import unittest
from pathlib import Path
from unittest.mock import patch

import config
import piloto
import servidor
from exportar_site import montar_dados


def jsonl(p, rows):
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(''.join(json.dumps(r) + '\n' for r in rows), encoding='utf-8')


class PainelTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.root = Path(self.tmp.name)
        self.cfg = {**config.PADRAO, 'pasta_curadoria': str(self.root), 'revisor': 'Teste',
                    'modelos': [{'rotulo': 'A'}, {'rotulo': 'B'}]}
        for pasta in (config.PASTA_TEXTOS, config.PASTA_CLASSIF, config.PASTA_DESEMPATES, config.PASTA_RESULTADOS):
            (self.root / pasta).mkdir()
        self.prova = 'SINTETICA_2027'
        self.qfile = self.root / config.PASTA_TEXTOS / f'{self.prova}.questoes.jsonl'
        jsonl(self.qfile, [{'numero': i, 'texto': 'Enunciado sintético', 'banca': 'SINTETICA', 'ano': 2027} for i in range(1, 5)])
        self.pasta = self.root / config.PASTA_CLASSIF / self.prova
        jsonl(self.pasta / 'A.jsonl', [{'numero': i, 'principal': 'CM-01', 'secundario': None, 'valido': True} for i in range(1,4)])
        jsonl(self.pasta / 'B.jsonl', [{'numero': i, 'principal': 'CM-01' if i==1 else 'CM-02', 'secundario': None, 'valido': True} for i in range(1,4)])
        (self.pasta / 'par.json').write_text(json.dumps({'modelos':['A','B']}),encoding='utf-8')

    def tearDown(self):
        self.tmp.cleanup()

    def test_export_is_read_only_and_preserves_origins(self):
        jsonl(self.root / config.PASTA_DESEMPATES / f'{self.prova}__Teste.jsonl',
              [{'numero':2,'principal':'CM-02','secundario':None,'revisor':'Teste','em':1}])
        before = {str(p): p.read_bytes() for p in self.root.rglob('*') if p.is_file()}
        dados = montar_dados(self.cfg)
        self.assertEqual([q['estado'] for q in dados['provas'][0]['questoes']], ['consenso','humana','divergencia','pendente'])
        self.assertNotIn('texto', dados['provas'][0]['questoes'][0])
        self.assertEqual(before, {str(p): p.read_bytes() for p in self.root.rglob('*') if p.is_file()})

    def test_classification_requires_exact_count_and_existing_confirmation(self):
        d = {'acao':'classificar','prova':self.prova,'esperado':100,'confirmar_existente':True}
        with self.assertRaisesRegex(ValueError,'extração'):
            servidor.preparar_comando(self.cfg,d)
        d['esperado']=4;d['confirmar_existente']=False
        with self.assertRaisesRegex(ValueError,'responsável'):
            servidor.preparar_comando(self.cfg,d)
        d['confirmar_existente']=True
        self.assertEqual(servidor.preparar_comando(self.cfg,d)[2:],['classificar.py',self.prova])
        d['prova']='../outra'
        with self.assertRaises(ValueError):
            servidor.preparar_comando(self.cfg,d)

    def test_pilot_never_passes_partial_reference_or_partial_models(self):
        gab = self.root / config.PASTA_DESEMPATES / f'{self.prova}__Teste.jsonl'
        jsonl(gab,[{'numero':1,'principal':'CM-01','descartar':False}])
        with patch.object(config,'carregar',return_value=self.cfg), patch('sys.argv',['piloto.py',self.prova,'--gabarito','Teste']):
            with self.assertRaisesRegex(SystemExit,'Piloto incompleto'):
                piloto.main()
        jsonl(gab,[{'numero':i,'principal':'CM-01','descartar':False} for i in range(1,5)])
        with patch.object(config,'carregar',return_value=self.cfg), patch('sys.argv',['piloto.py',self.prova,'--gabarito','Teste']):
            with self.assertRaisesRegex(SystemExit,'Piloto incompleto'):
                piloto.main()
        self.assertFalse(list((self.root/config.PASTA_RESULTADOS).glob('*')))

    def test_http_rejects_cross_origin_and_untrusted_host(self):
        srv = servidor.criar_servidor(self.cfg)
        worker = threading.Thread(target=srv.serve_forever,daemon=True);worker.start()
        try:
            c = http.client.HTTPConnection('127.0.0.1',srv.server_port)
            c.request('GET','/api/session');r=c.getresponse();session=json.loads(r.read());self.assertEqual(r.status,200)
            c.request('POST','/api/job',body='{}',headers={'Origin':'https://externo.example','X-Curadoria-Token':session['token']})
            r=c.getresponse();r.read();self.assertEqual(r.status,403)
            c.request('POST','/api/job',body='{}',headers={'Origin':f'http://127.0.0.1:{srv.server_port}'})
            r=c.getresponse();r.read();self.assertEqual(r.status,403)
            c.request('GET','/api/data',headers={'Host':'externo.example'})
            r=c.getresponse();r.read();self.assertEqual(r.status,403)
            c.request('GET','/config_local.json');r=c.getresponse();r.read();self.assertEqual(r.status,404)
            c.close()
        finally:
            srv.shutdown();srv.server_close();worker.join()


if __name__ == '__main__':
    unittest.main()
