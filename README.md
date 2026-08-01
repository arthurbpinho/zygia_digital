# Site Zygia Digital — Fase 2, versão zero

Rascunho interno. Site estático puro: HTML, CSS e JavaScript baunilha, sem
framework, sem bundler, sem etapa de build, sem `node_modules`.

O conteúdo vem do **documento de diretrizes da Fase 2, versão 1.1**, via um brief
de construção. **A fonte de verdade é o documento de diretrizes.** Onde este site
e o documento divergirem, o documento vence — e a divergência deve ser corrigida
aqui, não no documento.

O brief e o documento de diretrizes **ficam fora deste repositório de propósito**
(ver `.gitignore`): trazem raciocínio de precificação, a pendência de remuneração
da equipe e dados de contato ainda errados, e o repositório é público. Quem for
mexer no site precisa dos dois — peça ao Arthur.

---

## Como rodar local

```bash
python3 -m http.server 8123
```

Depois abra <http://localhost:8123>.

**Não use a porta 8000 nesta máquina:** ela já está ocupada por outro serviço
que não pode mudar de endereço. Qualquer porta livre serve — se 8123 também
estiver em uso, `ss -ltn | grep :8123` mostra, e basta escolher outra.

Os arquivos também abrem direto no navegador (`file://`) e ficam completos —
grafismo, galho, menu e marcadores. A única diferença nesse modo é que o
`404.html` não é acionado, porque não há servidor para errar o caminho.

---

## Como publicar no GitHub Pages

1. Suba o repositório com todos os arquivos na raiz.
2. **Settings → Pages → Source: Deploy from a branch → Branch `main`, pasta `/ (root)`.**
3. Aguardar o primeiro deploy. O endereço será `https://<usuario>.github.io/<repo>/`.

Todos os caminhos do site são **relativos** (`assets/css/tokens.css`,
`planos.html`), justamente porque o site é servido em subpasta. Não trocar por
caminho absoluto (`/assets/...`): quebra tudo fora da raiz do domínio.

O arquivo vazio `.nojekyll` está na raiz para o GitHub Pages servir os arquivos
como estão, sem processamento do Jekyll.

---

## O site está bloqueado para busca, de propósito

- `robots.txt` com `Disallow: /`
- `<meta name="robots" content="noindex, nofollow">` em **todas** as páginas
- Faixa de rascunho fixa no topo de todas as páginas, dispensável por clique
  (a dispensa vale só para a sessão, via `sessionStorage`)

O motivo é simples: os valores desta versão são hipótese de trabalho. Se um
buscador indexar a página, um preço provisório passa a circular como oferta.

**Remover esses três bloqueios é decisão consciente de lançamento.** Não é
limpeza de código. Só acontece depois de a lista de pendências abaixo estar
resolvida.

---

## Estrutura

```
.
├── index.html              home longa, guiada pelo galho
├── planos.html             comparativo, valores, princípios, perguntas
├── manifesto.html          versão longa da tese (fundo Papel)
├── sobre.html              equipe, ecossistema, regra de fronteira
├── referencial.html        os sete autores e as regras de uso (fundo Papel)
├── conformidade.html       esboço da lista de verificação (fundo Papel)
├── trabalhos.html          portfólio — esqueleto com pendências
├── 404.html
├── robots.txt
├── .nojekyll
├── README.md
└── assets/
    ├── css/
    │   ├── tokens.css      variáveis, contextos de superfície, reset, escala de tipo
    │   ├── base.css        tipografia, layout, cabeçalho, rodapé, galho
    │   ├── components.css  componentes reutilizáveis
    │   └── pages.css       ajustes por página e animação da árvore
    ├── js/
    │   ├── branch.js       desenho do galho, nós de seção, revelação por scroll
    │   └── nav.js          menu mobile, faixa de rascunho, formulário
    └── svg/
        ├── arvore-sinapse.svg   grafismo do hero (fonte de verdade do desenho)
        ├── raiz-dendrito.svg    grafismo do rodapé
        ├── folha-circuito.svg   marcador de lista e marca d'água
        ├── glifo-y.svg
        ├── nos-planos.svg       sprite dos quatro nós da escada
        └── favicon.svg
```

### Onde cada SVG é usado, e o que é cópia

| Arquivo | Como é usado | Tem cópia? |
|---|---|---|
| `raiz-dendrito.svg` | `<img>` no rodapé de todas as páginas | não |
| `favicon.svg` | `<link rel="icon">` | não |
| `arvore-sinapse.svg` | fonte de verdade do traçado do hero | sim, *inline* em `index.html` |
| `nos-planos.svg` | fonte de verdade dos quatro nós da escada | sim, *inline* em `index.html` |
| `folha-circuito.svg` | fonte de verdade do desenho | sim, `data:` URI em `components.css` e *inline* nas marcas d'água |
| `glifo-y.svg` | fonte de verdade do desenho | sim, `data:` URI em `components.css` e *inline* na marca do cabeçalho |

As cópias existem por três motivos concretos, não por descuido:

1. **Cor por token e animação exigem *inline*.** Um `<img>` não herda variável
   CSS nem recebe `stroke-dashoffset`. A árvore do hero precisa das duas coisas.
2. **`<use href="arquivo.svg#id">` para arquivo externo não é confiável** nos
   navegadores. Por isso o sprite `nos-planos.svg` é fonte de verdade, e os
   quatro nós aparecem embutidos nos cartões.
3. **`mask-image` de arquivo local é bloqueado em `file://`.** Os marcadores de
   lista viraram `data:` URI em `components.css` para o site continuar completo
   quando alguém abre o arquivo direto, como o brief exige.

**Ao alterar qualquer um desses desenhos, alterar o arquivo e as cópias juntos.**

---

## Segunda passada de design: a home virou camada de resumo

A primeira versão seguia o brief ao pé da letra e o resultado foi um documento,
não uma página inicial: escala de tipo até 4,2rem, o h1 do hero em quatro
linhas, e a seção da escada sozinha com quase três mil pixels de altura. Quem
batia o olho não descobria o que a Zygia faz.

O que mudou, e onde o conteúdo foi:

- **Escala de tipo reduzida.** Display de 4,2rem para 3,15rem; h2 de 2,5rem
  para 1,75rem; corpo de 1rem para 0,9375rem *(hoje 0,96875rem, ajustado na
  quarta passada junto com a troca de fonte)*. As páginas de leitura
  (`manifesto`, `referencial`, `conformidade`) mantêm escala maior via
  `.leitura`, porque são feitas para ler do começo ao fim, não para varrer.
- **`--secao-y` caiu** de `clamp(3.5rem, 8vw, 6rem)` para
  `clamp(2.75rem, 5.5vw, 4.5rem)`. Fica abaixo do mínimo de 6rem que o brief
  pedia; com o tipo menor, o respiro proporcional é equivalente.
- **Faixa de frentes acrescentada** logo abaixo do hero — Escola, Laboratório
  de prática, Braço de serviço. Não está no brief. Sem ela, a home só apresenta
  a tese e nunca diz o que a Zygia faz. Os três nomes vêm da própria definição
  da Fase 2.
- **Os quatro cartões de plano com escopo completo saíram da home** e estão em
  `planos.html#degraus`, com âncora por plano. A home mostra os quatro degraus
  em versão comparável de relance, com link `O que inclui` para cada um.
- **As sete descrições de autor encurtaram para uma linha** na home; os dois a
  três parágrafos por autor continuam em `referencial.html`.
- **Os cartões de equipe perderam o parágrafo de escopo** na home; ele continua
  em `sobre.html`.
- **O bloco de ecossistema saiu da home** (o brief o pedia em 5.9) e ficou só em
  `sobre.html`, junto com a regra de fronteira.
- **Cabeça de seção virou faixa de duas colunas** — rótulo e título à esquerda,
  abertura à direita — em vez de uma pilha de três blocos. Ler uma faixa é mais
  rápido que descer uma pilha. *(A numeração visível 01–09 que entrou junto foi
  removida na terceira passada — ver abaixo.)*
- **O conteúdo cede menos espaço ao galho.** A calha agora vive na margem
  externa e o contêiner fica centralizado; só entre 900px e 1319px, quando a
  margem não cabe, o conteúdo abre recuo à esquerda.
- **Nenhum texto do brief foi descartado** — o que saiu da home está nas páginas
  internas. A única frase resequenciada é a do primeiro item de "O problema": a
  oração sobre o quinto ano passou do parágrafo da coluna para a abertura da
  seção.

---

## Terceira passada: menos terminal, mais escola

A segunda versão resolveu densidade e orientação, mas o resultado ainda lia como
console de comando: alguém de fora entrava e via um lugar de treinar hacker, não
uma escola para psicólogos. As causas eram concretas.

**Monoespaçada em quase tudo.** IBM Plex Mono estava em rótulo de seção, número
de seção, preço, teto, rótulo de formulário, assinatura de marca, botão do menu,
chips, legenda de tabela e rótulo dos nós do galho. Mono + caixa-alta +
entreletra de 0,18em é a assinatura visual de terminal. Agora a monoespaçada só
aparece em três lugares, e os três desaparecem no lançamento:

- a faixa de rascunho, que é de fato um aviso técnico;
- os blocos `[pendência: …]`, que são artefato de engenharia;
- a linha de versão no rodapé.

Todo o resto foi para Inter ou Poppins. O rótulo de seção perdeu a mono e caiu de
0,18em para 0,1em de entreletra. **Preço agora é Poppins**, não mono — um preço
deve ler como preço, não como valor num arquivo de configuração.

**A numeração visível 01–09 das seções saiu.** Era minha tentativa de orientar,
mas `01 —— OS QUATRO DEGRAUS` em monoespaçada lia como sumário de documentação.
Sobrou a régua curta em Petróleo antes do rótulo. O número continua no
`aria-label` dos nós do galho, onde ajuda quem navega por leitor de tela.

**Uma faixa clara no meio da página.** O site inteiro em Noite com acento em
Verde Seiva era metade do problema. Método, escada e referencial passaram para
fundo Papel, e a home ficou em três atos: escuro no problema, **claro na
escola**, escuro na conduta e na entrada. O brief pedia institucional em Noite —
esta é uma exceção deliberada, e é a mudança que mais alterou a impressão. Como
consequência técnica, `.secao--papel` agora troca o contexto inteiro de
variáveis, não só o fundo, e as regras de componente que dependiam de
`.tema-papel` passaram a valer para os dois via `:is()`.

**Verde Seiva ficou de fato escasso.** Estava no rótulo, no link, no teto do
plano, no destaque da nota e nos nós — várias vezes por seção. Agora: rótulo de
seção (um por seção), botão de ação, nó ativo do galho e três nós da árvore. O
link de seção passou a ter cor de texto com sublinhado permanente em Petróleo.

**A árvore voltou a ser árvore.** Tinha 10 dos 20 ramos em segmento reto com
canto em ângulo, e a copa lia como placa de circuito. Agora são **4 cantos em
ângulo**, todos no terço médio e superior; os terminais têm duas hastes em vez de
três; e as folhas-circuito subiram de quatro para **seis**, maiores, para a
leitura chegar primeiro em copa. As ondas de conexão da seção de entrada caíram
de 0,26 para 0,13 de opacidade — em cima liam como radar.

**Código saiu da tela.** O aviso do formulário citava `FORM_ENDPOINT` e
`assets/js/nav.js` na página. Agora diz, em português: "A lista de e-mail ainda
não está ligada — o cadastro entra em funcionamento quando o serviço for
escolhido." O caminho técnico virou comentário HTML, para quem for implementar.

Se ainda parecer tecnológico demais, os próximos botões a girar são:
`--radius`, hoje em 2px por decisão do brief ("quase reto: a marca é sóbria"), e a
proporção de fundo Noite nas páginas internas, que continuam escuras.

---

## Quarta passada: a trilha cresce, e a fonte de texto arredonda

### A trilha da esquerda

Antes, o galho inteiro já estava desenhado na primeira tela — os nove nós
existiam desde o primeiro pixel e só o nó ativo acendia. Não havia crescimento
nenhum, só um destaque que pulava de bolinha em bolinha. Agora:

- **O caminho começa como fantasma**, em 10% de opacidade. Diz por onde o galho
  vai passar sem entregar o desenho.
- **Cada nó só existe depois que a ponta passa por ele.** Até lá fica com
  `visibility: hidden` — o que também o mantém fora da ordem de tabulação, para
  ninguém receber foco num nó invisível. Ao brotar, entra com um leve overshoot
  (`cubic-bezier(.34, 1.46, .64, 1)`). É reversível: subindo, os nós recolhem na
  mesma ordem.
- **Uma ponta em Verde Seiva avança** junto com o traço, e some quando encosta
  num nó que já brotou (a menos de 26px) — dois pontos em Seiva colados não
  ajudam, e o nó já diz "você está aqui".
- **O progresso é interpolado, não colado no scroll.** `alvo` vem da posição da
  página e `atual` persegue o alvo num laço de `requestAnimationFrame`, andando
  14% da distância por quadro. Era isso que faltava para parecer fluido: a
  rolagem de roda chega em degraus grandes, e antes o traço saltava com ela. Um
  salto de 0 a 60% agora assenta em cerca de 42 quadros.
- A caixa do SVG passou a ser medida uma vez por `medir()` em vez de a cada
  quadro, porque `aplicar()` agora roda no laço e não pode ficar lendo layout.

Medido no navegador: no carregamento, 1 nó de 9 e nenhuma ponta; a 30%, 3 nós;
a 80%, 8 nós; a 100%, todos os 9 e a ponta some. O fim do traço desenhado e o
centro da ponta ficam a 1px de distância. Com
`prefers-reduced-motion: reduce` nada disso acontece: o caminho aparece inteiro,
os nove nós presentes e parados, sem ponta, e o fantasma sobe para 30% de
opacidade para o traço estático se ler.

### A fonte de texto

**Inter saiu; entrou Nunito.** A Inter é uma grotesca de terminais retos e
desenho neutro-técnico — era literalmente a "quadriculada". A Nunito tem
terminais arredondados e bojos circulares, e combina com a geometria circular da
Poppins, que continua no display. O corpo subiu de 0,9375rem para 0,96875rem
porque a altura-x da Nunito é um pouco menor.

**Isto contraria o brief.** A seção 2.2 fixa Inter como a família de corpo e diz
"não substituir por outra coisa". A troca foi pedida depois, e **o documento de
identidade precisa ser atualizado para refletir isso** — está na lista de
pendências. Se a Nunito soar informal demais, Rubik e Figtree são as
alternativas mais próximas mantendo o arredondado.

**A monoespaçada agora existe em um único lugar:** a linha de versão do rodapé.
A faixa de rascunho e os blocos `[pendência]` saíram dela — eram os blocos mais
gradeados da tela, e o que os identifica como técnicos continua sendo o fundo
Petróleo e a borda tracejada com hachura. Com isso o IBM Plex Mono caiu para um
único peso no carregamento, e a home foi de 218 KB para 197 KB.

---

## Quinta passada: valores, vocabulário de limite, e a trilha que finalmente cresce

### Valores

Tronco passou para **R$ 160 / mês ou R$ 1.500 / ano** e Copa para
**R$ 500 / mês ou R$ 5.000 / ano**. Raiz não mudou. Isso mexeu em dois textos
derivados, que foram recalculados em vez de copiados: a conta do desconto anual
em `planos.html` (Raiz e Copa em 10 meses, Tronco em 9,4) e a tabela de valores.

### "Teto" virou "Máximo da turma"

A palavra *teto* saiu de toda a interface, inclusive da faixa de rascunho
("Valores, escopos e **limites** são provisórios"). No lugar, por degrau:

| Degrau | Máximo da turma |
|---|---|
| Raiz | ilimitado |
| Tronco | 50 participantes |
| Copa | 15 participantes |
| Sob Medida | `[pendência: piso e limite]` |

As classes CSS `.plano__teto` e `.cartao-plano__teto` foram renomeadas para
`__limite`, para o nome do componente corresponder ao que ele mostra.

**Duas coisas mudaram de fato, não só de nome, e as duas estão marcadas como
pendência no site:** o limite do Tronco subiu de 15 para 50, o que derruba a
justificativa do brief ("mão na massa não sobrevive a plateia"); e o do Copa
subiu de 10 para 15, o que leva a produção de 20 para 30 peças por semana. As
frases que justificavam os números antigos foram retiradas em vez de mantidas
com número novo — `manifesto.html` e o princípio de precificação em
`planos.html` foram reescritos.

### A trilha agora cresce mesmo — e havia um defeito real

Duas mudanças:

1. **O caminho-fantasma saiu.** Existia um segundo `<path>` desenhando a trilha
   inteira em 10% de opacidade. Em cima da faixa clara, 10% de Petróleo já lê
   como linha cheia — era ele que fazia a trilha parecer pronta desde o começo.
   Agora existe **um único traço**, e ele começa com comprimento zero.

2. **`vector-effect: non-scaling-stroke` estava quebrando a sincronia.** Com ele,
   o Chrome calcula o tracejado em espaço de tela, não no espaço do traçado. Como
   a calha usa `preserveAspectRatio="none"` com o `viewBox` esticado em Y por
   ~0,715, o traço avançava **1/0,715 ≈ 1,39× mais rápido** que o progresso: a
   linha chegava ao fim da calha com cerca de **72%** da página rolada, sempre à
   frente dos nós. Removido o `vector-effect`, tracejado e traçado voltam ao
   mesmo espaço.

   A espessura não sofreu: a calha tem exatamente a largura do `viewBox` (40px
   para 40 unidades), então a escala em X é 1 e os trechos quase verticais — que
   são quase todo o traçado — mantêm os 2,2px.

Medido lendo os pixels realmente pintados, e não a geometria calculada: com 0%
de rolagem só existe o primeiro nó, sem linha; a 20% a linha vai de y=121 a
y=269; a 40%, até y=412; a 70%, até y=627 — em todos os casos a 1 ou 2px do
ponto esperado, que é a sobra do `stroke-linecap: round`.

---

## Decisões que valem revisar

- **Fontes por CDN.** Um único `<link>` para Google Fonts, com `preconnect`.
  Para auto-hospedar depois: baixar os `.woff2` de Poppins, Nunito e IBM Plex
  Mono para `assets/fonts/`, declarar `@font-face` em `tokens.css` e remover o
  bloco de `<link>` e os `preconnect` de todas as páginas. Isso remove a última
  dependência externa do site.
- **`--zg-slate: #2E4A54`** foi acrescentado aos tokens. Não é cor de marca: é
  Noite clareado, usado só como texto secundário sobre fundo Papel, porque o
  documento de identidade não define um secundário para fundo claro e Névoa não
  passa em contraste sobre Papel.
- **Petróleo clareado (`#2E9186`) sobre fundo escuro** nos marcadores de lista e
  nos quatro nós da escada, em vez de Petróleo puro. Em 12px sobre Noite,
  Petróleo puro é ilegível, e o nó do plano — que é o que faz o degrau ser lido
  — desaparecia sobre Azul Profundo. Seiva está descartada nesses dois lugares
  de propósito: viraria acento repetido em toda linha de lista.
- **A coluna Sim/Não da tabela comparativa não usa Seiva.** Vinte "Sim" em Verde
  Seiva na mesma tela fariam o acento parar de significar, o que contraria a
  regra de escassez. A distinção é por peso e tom.
- **`em construção` no rodapé** usa Névoa a 62% de opacidade, e não Petróleo. O
  rótulo é pequeno, e Petróleo em 0,62rem sobre Noite fica em 2,4:1 — reprova em
  AA. O rótulo se distingue por moldura de 1px, não por outra cor.
- **O painel de menu do mobile começa abaixo do bloco fixo do topo**, não em
  `inset: 0`. Assim a marca continua visível e o próprio botão Menu — que passa
  a se chamar Fechar — é o fechamento, em vez de um segundo botão dentro de um
  painel decapitado. O foco fica preso no ciclo painel + botão, e `Esc` fecha.
- **`404.html` tem estilo embutido**, e é a única página que tem. O GitHub Pages
  serve essa página em qualquer caminho inexistente, inclusive em subpastas
  fundas, onde os caminhos relativos do CSS não resolvem.
- **`404.html` não tem o galho.** Uma página de uma seção não tem por onde
  navegar.

---

## Lista de pendências

Tudo que está marcado como `[pendência: ...]` no código, reunido. Nada aqui foi
preenchido por suposição.

### Valores e estrutura comercial

- [ ] **Revalidar todos os valores** dos quatro planos depois da primeira
      reunião. Hoje são hipótese de trabalho não testada.
- [ ] **Regra do plano anual.** Com os valores atuais, Raiz e Copa equivalem a
      10 meses do mensal; Tronco equivale a 9,4 meses e é o único fora do
      padrão. Em 10 meses, o anual do Tronco sairia a R$ 1.600, não R$ 1.500.
- [ ] **Remuneração da equipe por frente** — em que base cada responsável é
      remunerado, e a partir de que volume de clientes a conta de Copa fecha.
- [ ] **Limite do Copa:** o número subiu de 10 para 15 participantes. Com dois
      conteúdos semanais por cliente, a produção vai de 20 para 30 peças por
      semana. Refazer a conta de capacidade e de remuneração da equipe antes de
      publicar o número.
- [ ] **Justificar o limite de 50 no Tronco.** O documento de diretrizes fixava
      15 por turma, com o argumento de que mão na massa não sobrevive a
      plateia. Com 50, ou o argumento cai ou o formato do workshop muda — é
      preciso decidir qual, e o texto do site precisa acompanhar.
- [ ] **Piso do Sob Medida**, e se existe limite.
- [ ] **Escopo do Sob Medida.** O plano é o último degrau da escada mas herda de
      Tronco, não de Copa. Se a intenção é que contenha Copa, a frase de escopo
      precisa mudar — ver a nota em `planos.html`.
- [ ] **Regra de mudança de degrau:** proporcional no ciclo, prazo de aviso,
      prioridade quando o degrau de destino está no limite.
- [ ] **Regra de saída:** prazo de aviso, transferência de domínio e site em
      Copa, prazo de acesso ao acervo depois da saída.

### Conteúdo e identificação

- [ ] **Telefone.** O número do material da Fase 1 tem oito dígitos e está
      errado. Confirmar antes de publicar.
- [ ] **Razão social e CNPJ.**
- [ ] **Identificação profissional** exigida pela norma, para quando houver fala
      como psicólogo: formato exato e onde precisa aparecer em cada formato.
- [ ] **Fotos e credenciais** das quatro pessoas, mais link para o trabalho
      próprio de cada uma.
- [ ] **Trabalhos do portfólio:** selecionar 2 ou 3 da Fase 1 e obter
      autorização de uso por escrito. Modelo de termo ainda não existe.
- [ ] **Reconciliar `manifesto.html`** com o documento de diretrizes v1.1. Os
      cinco pontos foram redigidos a partir do material do brief; a redação
      canônica é a do documento.
- [ ] **Trilha de leitura** do referencial — ordem, edições e textos escolhidos.
      Só depois dos primeiros encontros reais.
- [ ] **Atualizar o documento de identidade** para registrar a troca da família
      de corpo: Inter saiu, Nunito entrou. Enquanto o documento disser Inter, ele
      e o site divergem — e o documento é a fonte de verdade.
- [ ] **Imagem Open Graph** (1200×630). O formato exige arquivo raster, e a
      regra do projeto é não usar PNG para grafismo. Decidir a exceção.

### Conformidade

- [ ] **Revisar a lista de verificação item por item** contra o Código de Ética
      Profissional do Psicólogo e as resoluções vigentes do CFP. A página é um
      esboço redigido a partir dos princípios do projeto.
- [ ] **Citar número, ano e artigo** de cada norma invocada, conferidos no texto
      vigente publicado pelo CFP. Nesta versão as referências estão em termos
      gerais de propósito, para não afirmar dispositivo não verificado.
- [ ] **Registro da checagem:** onde fica, e se o cliente recebe o item checado
      junto com a entrega.
- [ ] **A quem recorrer** em dúvida de interpretação de norma: orientação do CRP
      da jurisdição, assessoria jurídica, ou ambas.
- [ ] **Referência a serviços de atenção em crise:** se entra, e em que formatos.
- [ ] **Política de privacidade e aviso de cookies.** Não existem nesta versão
      porque não há coleta ativa nem medição. Passam a ser obrigatórios no
      momento em que o formulário de e-mail funcionar.

### Plataforma

- [ ] **Serviço de lista de e-mail.** Definir e preencher `FORM_ENDPOINT` no
      topo de `assets/js/nav.js`. Enquanto a constante estiver vazia, o campo e
      o botão ficam desabilitados e a pendência fica visível — nenhum envio é
      simulado.
- [ ] **Integração com Academia Junguiana e Allos:** como cada frente aparece no
      site da outra, se há condição para quem já é aluno, quem responde por cada
      canal.
- [ ] **Plataforma de checkout.** Não existe nesta versão.
- [ ] **Área de membros** e **blog.** Aparecem no rodapé como texto sem link,
      com rótulo `em construção`.

---

## Conferência antes de mostrar para alguém

- [ ] Abre em GitHub Pages sem caminho quebrado
- [ ] Faixa de rascunho presente em toda página
- [ ] `noindex` e `robots.txt` no lugar
- [ ] Todo valor de preço aparece acompanhado do aviso de provisoriedade
- [ ] Galho funcionando como navegação, com estado ativo e foco visível
- [ ] Funciona com JavaScript desligado
- [ ] Funciona em 360px, sem rolagem horizontal
- [ ] `prefers-reduced-motion: reduce` respeitado: galho estático, árvore
      completa e parada, sem pulso, sem revelação por scroll
- [ ] Zero emoji, zero promessa de resultado, zero número inventado, zero foto
      de banco de imagem
