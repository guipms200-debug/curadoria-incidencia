# Instruções para o agente (Codex ou Claude Code)

Este repositório mede a **incidência de temas** em provas de residência médica.
Cada questão é classificada por **duas IAs, de forma independente**. Quando as duas
concordam no tema principal, o consenso vale. Quando divergem, **uma pessoa decide**
(o desempate). Tudo é salvo na pasta **"Curadoria de incidência"** do Google Drive,
compartilhada entre Guilherme e Leo.

Fale com a pessoa em português, de forma curta e direta.

## Interface de curadoria

O site usa o fluxo original em cinco etapas; `ponte.py` conecta a página ao Codex e
à pasta configurada. Abra com `INICIAR-PAINEL.cmd` ou `python ponte.py`. A alternativa
`INICIAR-LOCAL.cmd` serve a mesma interface em 127.0.0.1. O par do fluxo é Sol e Terra.
`ui/fluxo.js` e `scripts/gerar-interface.mjs` adaptam a referência sem modificá-la.
O catálogo `temas.csv` permanece oficial. A identidade visual é a verde compartilhada.
As decisões da rota `/api/v2/revisao` são exclusivas de cliques humanos: o agente não
deve chamar essa rota nem escolher temas para testar. Use validação isolada com dados
sintéticos, sem registrar decisões em arquivos reais. Não confunda teste técnico
do fluxo com validação da precisão médica; o novo par exige piloto completo.

## Regras que você nunca quebra

1. **Você não decide desempates.** Nunca escolha temas por conta própria, nunca escreva
   em `3 - Desempates/` e nunca chame a API `/api/salvar` da página de desempate. Abra a
   página e espere a pessoa terminar.
2. **Você não classifica questões no lugar dos modelos.** A classificação é feita só por
   `classificar.py`, que chama cada modelo numa sessão própria. Não leia as questões para
   "ajudar" nem corrija respostas das IAs.
3. **Não edite à mão os arquivos do Drive** (`.jsonl`, `par.json`, CSVs). Use os scripts.
   Nunca apague nada no Drive.
4. **Não altere `temas.csv`.** Mudanças na lista de temas são decididas por Guilherme e Leo.
5. Uma prova, um responsável: antes de começar uma prova, veja se já existe a pasta
   `2 - Classificações das IAs/<prova>/`. Se existir e não for um piloto, avise a pessoa e
   pergunte antes de continuar.

## Primeira vez neste computador

1. `pip install -r requirements.txt`
2. Confira se o programa da IA está instalado e logado:
   - ChatGPT: `codex --version` (login com `codex login`, usando a conta do ChatGPT)
   - Claude: `claude --version`
3. `python configurar.py` (pergunta o nome, a IA e o caminho da pasta do Drive).
   Se a pasta não for achada, peça à pessoa para abrir o Google Drive para computador e,
   no caso do Leo, adicionar o atalho da pasta compartilhada ao "Meu Drive".

## Roteiro de cada prova (sempre nesta ordem)

Os PDFs ficam no Drive, em `Banco de provas de residência/<banca>/`.

1. **Extrair**: `python extrair.py "<caminho do PDF>"`
   - Confira se o número de questões bate com o da prova (em geral 100 ou 120).
     Se faltar número, mostre o aviso à pessoa e não siga adiante.
   - Se o PDF for escaneado (sem texto), veja a seção OCR abaixo.
2. **Classificar**: `python classificar.py <prova>` (ex.: `USP-SP_2027`)
   - Demora alguns minutos. Se cair no meio, rode de novo: só manda o que falta.
   - Se o programa da IA falhar, leia a mensagem. Se for nome de opção da linha de
     comando, veja `codex exec --help` (ou `claude --help`) e ajuste só o campo `motores`
     de `config_local.json`. Se for nome de modelo, ajuste `modelos` em
     `config_local.json` e avise a pessoa qual modelo passou a usar.
   - Se não houver jeito de rodar pela linha de comando, use `--manual` e explique os
     passos que o script imprime.
3. **Desempate**: `python desempate.py <prova>`
   - Abre uma página no navegador. Diga à pessoa: "A página do desempate abriu. Decida as
     questões em amarelo e clique em Terminei." e **espere** o comando terminar.
4. **Resultados**: já rodam sozinhos ao clicar em Terminei. Para refazer:
   `python resultados.py` (todas as provas) ou `python resultados.py <prova>`.

No final, diga quantas questões a prova tem, quantas foram por consenso, quantas a
pessoa decidiu e se ficou alguma pendente.

## Piloto de um par novo de modelos

Para saber se um par de modelos é confiável, use uma prova em que alguém já decidiu
**todas** as questões (o gabarito). Hoje o gabarito é a USP-SP 2027, revisada pelo
Guilherme:

1. `python classificar.py USP-SP_2027` (com o par novo no config)
2. `python piloto.py USP-SP_2027 --gabarito Guilherme`

Meta: acerto do consenso **≥ 90%**. Mostre o relatório inteiro para a pessoa.
Não rode `desempate.py` nessa prova durante o piloto.

## OCR (PDF escaneado)

Se `extrair.py` disser que o PDF é escaneado:
- Se `ocrmypdf` estiver instalado: `ocrmypdf -l por "<entrada.pdf>" "<saida_ocr.pdf>"` e
  rode `extrair.py` no arquivo novo com `--prova <BANCA_ANO>`. Salve o arquivo novo ao lado
  do original, sem apagar o original.
- Se não estiver, avise a pessoa e pergunte se pode instalar.

## Onde fica cada coisa no Drive ("Curadoria de incidência")

| Pasta | Conteúdo | Quem grava |
|---|---|---|
| `1 - Textos extraídos` | `<prova>.txt` e `<prova>.questoes.jsonl` | `extrair.py` |
| `2 - Classificações das IAs/<prova>/` | `<Modelo>.jsonl`, `par.json`, `respostas_brutas/` | `classificar.py` |
| `3 - Desempates` | `<prova>__<pessoa>.jsonl` | página de desempate |
| `4 - Resultados` | CSVs por prova, `incidencia_geral.csv`, relatórios de piloto | `resultados.py`, `piloto.py` |

