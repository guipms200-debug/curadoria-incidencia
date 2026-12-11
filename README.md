# Curadoria de incidência de temas — residência médica

Mede quais temas mais caem em cada banca de residência. Cada questão é classificada
por **duas IAs que não se veem**. Se concordam, vale o consenso. Se divergem, uma pessoa
decide numa página de desempate. No ChatGPT Site, curadorias e decisões ficam na base comum; o Google Drive guarda os arquivos.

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
O fluxo atual usa GPT-6.2 Sol e GPT-6.1 Terra. A disponibilidade depende da conta. Se trocar a versão de qualquer modelo, rode um piloto novo antes de usar o par.

## Curadoria pelo site — fluxo completo

A tela principal usa o código original da referência do Claude, adaptado para Sol e Terra. As cinco etapas estão na mesma interface: **PDF → texto → questões → classificação → conciliação → resultado**. O visual verde, a navegação, a visão geral e a incidência usam a mesma base.

### Instalação no Windows

1. Instale Python 3.12+ com Add Python to PATH e Node.js LTS.
2. Baixe esta versão do repositório (branch codex/painel-curadoria-web) e extraia o ZIP.
3. Dê dois cliques em **INSTALAR.cmd**. Ele cria um ambiente Python isolado, instala dependências, instala o Codex se necessário e abre o login. Faça login com sua conta ChatGPT.
4. Abra **INICIAR-PAINEL.cmd**. Ele inicia o programa local e abre o site conectado. Mantenha a janela aberta. Se o navegador solicitar, permita acesso deste site à rede local.
5. Clique em **Conectar Drive** e escolha Curadoria de incidência no seletor de pastas. Os dois usam a mesma pasta sincronizada pelo Google Drive para computador. O botão não é OAuth Google: o aplicativo Drive realiza a sincronização.

Se o navegador bloquear a ligação local, abra **INICIAR-LOCAL.cmd**. É a mesma interface e o mesmo fluxo, servidos em 127.0.0.1. Pela linha de comando, use python ponte.py (site hospedado) ou python ponte.py --local. python servidor.py também abre o fluxo novo.

A versão publicada é privada: https://curadoria-incidencia-residencia.expertprawn34.chatgpt.site . O acesso do Leo ao repositório ou ao Drive não concede acesso automático ao site.

### Uso

1. Escolha ou solte o PDF. O PDF.js do código original lê o arquivo na página.
2. Confira e, se necessário, corrija o texto. Rascunhos e PDF são salvos em IndexedDB; quando há conexão, o rascunho também é salvo no computador.
3. Separe as questões e informe a quantidade do caderno. O botão só libera a classificação se a contagem e todos os números de 1 até a quantidade esperada conferirem. Não substitui silenciosamente uma prova existente.
4. Clique em **Classificar com Sol e Terra**. O programa local chama somente classificar.py, com **gpt-6.2-sol** e **gpt-6.1-terra** em sessões e diretórios independentes. Respostas e saídas brutas são salvas por lote. Retomar envia somente as questões ainda sem resposta. Não troca modelos automaticamente.
5. Faça a conciliação na própria página. 1 e 2 aceitam as sugestões, a busca usa o catálogo oficial, e Enter salva e avança. Cada decisão é confirmada na base comum com autor, histórico e controle de versão. Se outra pessoa editar a mesma questão, o site bloqueia a sobrescrita e pede para carregar a decisão atual. Falhas não mostram sucesso nem avançam.
6. Clique em **Concluir conciliação e ver resultado**. Pendências bloqueiam a conclusão. Consensos não precisam de uma decisão humana adicional. A conclusão é salva na base comum; a página mostra ranking, áreas, acerto auditado e divergências. Visão geral e Incidência leem a mesma base compartilhada. **Exportar resultados para o Drive** cria novos CSVs com a fotografia atual da base.

Para PDF escaneado, instale Tesseract com o idioma Português e adicione-o ao PATH. O botão **Fazer OCR local** transcreve as páginas sem texto, uma por vez. OCR não usa nem substitui as duas classificações do Codex. Esse componente é opcional para PDFs que já têm texto.

### Persistência e acesso

Os dois entram no mesmo ChatGPT Site com contas autorizadas. O banco D1 do site é a fonte comum de textos e questões confirmados, classificações, decisões e conclusão. PDFs e rascunhos antes da confirmação ficam privados no dispositivo. A ponte grava os PDFs enviados em 0 - PDFs originais, os textos e respostas nas pastas existentes e as exportações em 4 - Resultados/Exportacoes, com nomes únicos. Não apaga nem substitui arquivos anteriores. Mantenha a página aberta durante a classificação para sincronizar os lotes.

A consulta e a conciliação não precisam do programa local; Sol/Terra, OCR e arquivos do Drive precisam. Não é necessário importar JSON para atualizar o outro computador. Use Importar curadorias anteriores ou Ler arquivos do computador apenas para migrar o acervo prévio. Provas já presentes são preservadas. A interface local alternativa continua usando arquivos locais; o trabalho em dupla deve ocorrer no endereço do ChatGPT Sites.

A ligação local aceita somente a origem publicada deste site e a própria página local, com token de sessão, sem comandos livres. Não exponha a porta 8766 à rede. O token é passado no fragmento da URL e retirado pela página; não entra no servidor de hospedagem. O site não precisa de chave de API OpenAI. Codex usa a autenticação e a disponibilidade de modelos da conta de quem executa.

O catálogo oficial temas.csv não é alterado. O arquivo referencia/site_curadoria_claude.html continua intacto como fonte de visual e comportamento. scripts/gerar-interface.mjs gera a interface adaptada; edite ui/fluxo.js e os estilos correspondentes para mudar o fluxo.

### Verificações

- python -m unittest discover -s tests -v
- node --test tests/core.test.mjs tests/shared.test.mjs
- node scripts/gerar-interface.mjs
- node --check dist/curadoria.js

O piloto exige gabarito e classificações completos. Um novo par ainda precisa de piloto contra o gabarito humano; o teste técnico com questões sintéticas não valida a precisão médica dos modelos.

## Arquivos do motor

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


## Base compartilhada na hospedagem

O manifesto .openai/hosting.json usa d1: DB e não usa static. As migrações em drizzle/ criam documents, events (histórico) e claims (responsabilidade de classificação). A variável secreta MEMBER_EMAILS contém um array JSON com os e-mails das contas já autorizadas no compartilhamento do Site. O Worker verifica a identidade confiável enviada pelo ChatGPT Sites, a origem das gravações e versões por questão. Uma mudança de público exige atualizar esse conjunto no servidor; não existe acesso anônimo aos dados.

Gere a interface com node scripts/gerar-interface.mjs e o Worker com node scripts/build-shared.mjs. O pacote final contém dist/server/index.js e o manifesto; o fluxo oficial de publicação do Sites inclui as migrações. scripts/preview-shared.mjs usa apenas um banco em memória e identidades sintéticas no loopback, separado da produção. Os testes de concorrência também usam banco efêmero. Nenhuma identidade de teste é incluída no Worker publicado.
