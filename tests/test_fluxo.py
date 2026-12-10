import http.client
import json
import tempfile
import threading
import unittest
from pathlib import Path
from unittest.mock import patch

import config
import ponte


def pdf_sintetico():
    linhas=['Questao 1','Exemplo sintetico: manejo de diabetes no adulto.','Qual tema principal esta sendo cobrado?',
            'Questao 2','Exemplo sintetico: tratamento da hipertensao arterial.','Qual tema principal esta sendo cobrado?',
            'Questao 3','Exemplo sintetico: vacinacao de criancas.','Qual tema principal esta sendo cobrado?']
    stream=('BT /F1 12 Tf 50 760 Td '+' '.join(('0 -22 Td ' if i else '')+'('+l+') Tj' for i,l in enumerate(linhas))+' ET').encode('ascii')
    objetos=[b'<< /Type /Catalog /Pages 2 0 R >>',b'<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
             b'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
             b'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',b'<< /Length '+str(len(stream)).encode()+b' >>\nstream\n'+stream+b'\nendstream']
    data=b'%PDF-1.4\n';offsets=[0]
    for i,obj in enumerate(objetos,1):
        offsets.append(len(data));data+=str(i).encode()+b' 0 obj\n'+obj+b'\nendobj\n'
    xref=len(data);data+=b'xref\n0 6\n0000000000 65535 f \n'+b''.join(f'{o:010} 00000 n \n'.encode() for o in offsets[1:])
    return data+b'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+str(xref).encode()+b'\n%%EOF\n'


class FluxoTest(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory();self.root=Path(self.temp.name)
        self.cfg={**config.PADRAO,'revisor':'Teste','pasta_curadoria':str(self.root)}
        for pasta in (config.PASTA_TEXTOS,config.PASTA_CLASSIF,config.PASTA_DESEMPATES,config.PASTA_RESULTADOS):(self.root/pasta).mkdir()
        self.d={'prova':'SINTETICA_2027','banca':'SINTETICA','ano':2027,'esperado':2,'texto':'Texto sintético',
                'questoes':[{'numero':1,'texto':'Enunciado sintético A'},{'numero':2,'texto':'Enunciado sintético B'}]}

    def tearDown(self):self.temp.cleanup()

    def test_sequencia_completa_obrigatoria(self):
        ponte.validar_questoes(self.d)
        self.d['questoes'][1]['numero']=3
        with self.assertRaisesRegex(ValueError,'ausentes'):ponte.validar_questoes(self.d)
        self.d['prova']='../fora'
        with self.assertRaises(ValueError):ponte.validar_questoes(self.d)

    def test_drive_seletor_cancelamento_e_configuracao(self):
        from types import SimpleNamespace
        arq = self.root/'config-teste.json'
        with patch.object(config, 'ARQ_LOCAL', arq), patch('ponte.subprocess.run') as run:
            run.return_value = SimpleNamespace(returncode=0, stdout=str(self.root))
            cfg = ponte.escolher_drive({'revisor':'Pessoa Teste'})
            self.assertTrue(cfg['drive_conectado'])
            antes = arq.read_bytes()
            run.return_value = SimpleNamespace(returncode=0, stdout='')
            with self.assertRaisesRegex(ValueError, 'cancelada'):ponte.escolher_drive({'revisor':'Pessoa Teste'})
            self.assertEqual(arq.read_bytes(), antes)

    def test_exportacao_comum_cria_copias_e_nao_grava_decisoes(self):
        cfg={**self.cfg, 'drive_conectado':True}
        d={'prova':self.d['prova'], 'arquivos':{n:'Tema;Valor\r\n"=1+1";2' for n in ('classificacoes.csv','incidencia_prova.csv','incidencia_geral.csv')}}
        ponte.exportar_compartilhado(cfg,d);ponte.exportar_compartilhado(cfg,d)
        arquivos=list((self.root/config.PASTA_RESULTADOS).rglob('*.csv'))
        self.assertEqual(len(arquivos),6)
        self.assertIn("'=1+1",arquivos[0].read_text(encoding='utf-8-sig'))
        self.assertFalse(list((self.root/config.PASTA_DESEMPATES).glob('*')))
        with self.assertRaises(ValueError):ponte.exportar_compartilhado(cfg,{**d,'arquivos':{'../fora':'errado'}})

    def test_retomada_usa_respostas_existentes_sem_rodar_ia(self):
        from classificar import espelhar_respostas
        ponte.preparar(self.cfg,self.d)
        r={'numero':1,'modelo':'a','modelo_usado':'gpt-6.2-sol','principal':'CM-10','secundario':None,'valido':True,'em':'teste'}
        espelhar_respostas(self.cfg,self.d['prova'],[r])
        arq=self.root/config.PASTA_CLASSIF/self.d['prova']/'Sol.jsonl';antes=arq.read_bytes()
        espelhar_respostas(self.cfg,self.d['prova'],[r]);self.assertEqual(arq.read_bytes(),antes)
        with self.assertRaisesRegex(ValueError,'difere'):espelhar_respostas(self.cfg,self.d['prova'],[{**r,'principal':'CM-11'}])
        self.assertEqual(arq.read_bytes(),antes)

    def test_preparar_nao_sobrescreve_nem_reclassifica(self):
        ponte.preparar(self.cfg,self.d)
        antes={str(p):p.read_bytes() for p in self.root.rglob('*') if p.is_file()}
        ponte.preparar(self.cfg,self.d)
        self.assertEqual(antes,{str(p):p.read_bytes() for p in self.root.rglob('*') if p.is_file()})
        self.d['questoes'][0]['texto']='Outro enunciado'
        with self.assertRaisesRegex(ValueError,'sobrescrito'):ponte.preparar(self.cfg,self.d)

    def test_revisao_validada_sem_gravar_decisoes(self):
        ponte.preparar(self.cfg,self.d)
        valido={'numero':1,'principal':'CM-10','secundario':None,'descartar':False,'request_id':'teste-12345678'}
        r=ponte.validar_revisao(self.cfg,self.d['prova'],valido)
        self.assertEqual(r['revisor'],'Teste')
        with self.assertRaisesRegex(ValueError,'catálogo'):ponte.validar_revisao(self.cfg,self.d['prova'],{**valido,'principal':'INVENTADO'})
        self.assertFalse(list((self.root/config.PASTA_DESEMPATES).glob('*')))

    def test_origem_e_token_para_leituras_e_escritas(self):
        srv=ponte.criar_servidor(self.cfg,porta=0);t=threading.Thread(target=srv.serve_forever,daemon=True);t.start()
        try:
            c=http.client.HTTPConnection('127.0.0.1',srv.server_port)
            c.request('GET','/api/bootstrap',headers={'Origin':'https://externo.example','Sec-Fetch-Site':'cross-site'})
            r=c.getresponse();r.read();self.assertEqual(r.status,403)
            c.request('GET','/api/v2/session');r=c.getresponse();r.read();self.assertEqual(r.status,403)
            c.request('GET','/api/v2/session',headers={'X-Curadoria-Token':srv.servico.token,'Origin':ponte.SITE})
            r=c.getresponse();d=json.loads(r.read());self.assertEqual(r.status,200);self.assertEqual(r.getheader('Access-Control-Allow-Origin'),ponte.SITE)
            self.assertEqual([m['rotulo'] for m in d['modelos']],['Sol','Terra'])
            c.request('GET','/config_local.json');r=c.getresponse();r.read();self.assertEqual(r.status,404)
            c.close()
        finally:srv.shutdown();srv.server_close();t.join()

    def test_pdf_sintetico_e_extrator_real(self):
        import extrair
        p=self.root/'SINTETICA_2027.pdf';p.write_bytes(pdf_sintetico())
        paginas,_,vazias=extrair.extrair_paginas(p)
        qs,_=extrair.separar_questoes('\n'.join(paginas).splitlines())
        self.assertEqual([q[0] for q in qs],[1,2,3]);self.assertEqual(vazias,[])


if __name__=='__main__':unittest.main()
