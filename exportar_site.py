"""Exporta uma cópia de leitura para o painel, sem alterar os arquivos do Drive.

python exportar_site.py [--saida trabalho/painel.json] [--incluir-textos]
O JSON é aberto pelo visitante no site. Não publique o arquivo no GitHub.
"""
import argparse
import json
import math
from datetime import datetime, timezone
from pathlib import Path

import config
from comum import carregar_temas, provas_existentes
from resultados import final_da_prova


def montar_dados(cfg, incluir_textos=False):
    temas = carregar_temas()
    provas, avisos = [], []
    for prova in provas_existentes(cfg):
        linhas, par = final_da_prova(cfg, prova)
        if not linhas:
            continue
        itens = []
        for l in linhas:
            origem = l['origem']
            estado = ('descartada' if origem == 'descartada' else
                      'humana' if origem.startswith('decidida por ') else
                      'consenso' if origem == 'consenso das IAs' else
                      'divergencia' if l['status'] == 'revisar' else 'pendente')
            p, s = l['p'], l['s']
            if (p and p not in temas) or (s and s not in temas):
                avisos.append(f'{prova}, questão {l["n"]}: código fora do catálogo; excluída da incidência.')
                p, s, estado = None, None, 'pendente'
            itens.append({'numero': l['n'], 'estado': estado, 'principal': p,
                          'secundario': s, 'a': l['a'], 'b': l['b'],
                          'status_ias': l['status'], 'origem': origem,
                          'consenso_acertou': l['acertou'], 'conflito': l['conflito'],
                          'tem_imagem': bool(l['q'].get('tem_imagem')),
                          **({'texto': l['q']['texto']} if incluir_textos else {})})
        q0 = linhas[0]['q']
        provas.append({'id': prova, 'banca': q0.get('banca') or prova,
                       'ano': q0.get('ano'), 'modelos': list(par), 'questoes': itens})
    pesos = {k: float(cfg[k]) for k in ('peso_principal', 'peso_secundario', 'decaimento_anual')}
    if not all(math.isfinite(v) and v > 0 for v in pesos.values()) or pesos['decaimento_anual'] > 1:
        raise ValueError('Pesos inválidos no config_local.json.')
    return {'schema': 'curadoria-painel/v1', 'gerado_em': datetime.now(timezone.utc).isoformat(),
            'pesos': pesos, 'temas': temas, 'provas': provas, 'avisos': avisos}


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--saida', type=Path, default=config.TRABALHO / 'painel.json')
    ap.add_argument('--incluir-textos', action='store_true')
    a = ap.parse_args()
    dados = montar_dados(config.carregar(), a.incluir_textos)
    a.saida.parent.mkdir(parents=True, exist_ok=True)
    # Cada exportação é uma cópia nova. Nunca sobrescreve um arquivo existente.
    with a.saida.open('x', encoding='utf-8') as f:
        json.dump(dados, f, ensure_ascii=False, indent=2)
    print(f'{len(dados["provas"])} provas exportadas para {a.saida.resolve()}')
    print('Abra esse JSON no painel. Os originais do Drive permanecem preservados.')


if __name__ == '__main__':
    main()
