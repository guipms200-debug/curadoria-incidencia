# Curadoria de incidência de temas — residência médica

Mede quais temas mais caem em cada banca de residência. Cada questão é classificada
por **duas IAs que não se veem**. Se concordam, vale o consenso. Se divergem, uma pessoa
decide numa página de desempate. Tudo fica salvo na pasta compartilhada do Google Drive.

Cada pessoa usa **a própria IA e os próprios limites**:

| Quem | Programa | Modelos |
|---|---|---|
| Guilherme | Claude Code | Opus + Sonnet (piloto USP-SP 2027: consenso 94,8%) |
| Leo | Codex (ChatGPT) | Sol + Terra (piloto pendente) |

## Instalação (uma vez)

1. **Google Drive para computador**: instale e entre com sua conta Google.
   - Leo: no drive.google.com, em *Compartilhados comigo*, clique com o botão direito em
     **Banco de provas de residência** → *Organizar* → *Adicionar atalho* → *Meu Drive*.
     Assim a pasta aparece no computador (ex.: `G:\Meu Drive\Banco de provas de residência`).
2. **Python 3.10 ou mais novo** (python.org). No Windows, marque "Add Python to PATH".
3. **Programa da IA**
   - ChatGPT: instale o Codex CLI (`npm install -g @openai/codex`) e rode `codex login`
     com a conta do ChatGPT.
   - Claude: instale o Claude Code e faça login.
4. **Este repositório**: `git clone` (ou baixe o .zip pelo GitHub) e, dentro da pasta:
   ```
   pip install -r requirements.txt
   python configurar.py
   ```

## Como usar

Abra o Codex (ou o Claude Code) **dentro da pasta do repositório** e peça, por exemplo:

> Processa a prova "Einstein 2027 — Acesso Direto.pdf" da pasta Einstein.

O agente segue o roteiro do `AGENTS.md`: extrai o texto, manda as duas IAs
classificarem, abre a página de desempate para você e gera os resultados.

Se preferir sem agente, os comandos são:

```
python extrair.py "G:\Meu Drive\Banco de provas de residência\Einstein\Einstein 2027 — Acesso Direto.pdf"
python classificar.py Einstein_2027
python desempate.py Einstein_2027
python resultados.py
```

## Primeiro passo do Leo: o piloto do Sol + Terra

A USP-SP 2027 já tem as 100 decisões do Guilherme. Basta:

```
python classificar.py USP-SP_2027
python piloto.py USP-SP_2027 --gabarito Guilherme
```

Se o consenso Sol + Terra der 90% ou mais, o par está aprovado.

## Trocar de modelo

Os nomes dos modelos ficam em `config.py` (padrão) e em `config_local.json` (seu).
A OpenAI anunciou que o GPT-5.6 Sol e o Terra saem do Codex em 23/12/2026: quando
isso acontecer, troque o campo `modelo` e rode um piloto novo antes de usar o par.

## Arquivos

| Arquivo | Para quê |
|---|---|
| `extrair.py` | PDF → texto → questões separadas |
| `classificar.py` | as duas IAs classificam, em lotes de 20 |
| `desempate.py` + `desempate.html` | página local para decidir as divergências |
| `resultados.py` | CSVs por prova e incidência geral (com peso por recência) |
| `piloto.py` | mede um par de modelos contra um gabarito humano |
| `configurar.py` | configuração inicial do computador |
| `temas.csv` | lista oficial de 181 temas (Medway Extensivo 2026) |
| `AGENTS.md` / `CLAUDE.md` | roteiro que o Codex e o Claude Code seguem |
