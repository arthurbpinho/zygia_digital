/* ==========================================================================
   Zygia Digital — branch.js
   O galho: desenho por scroll, nós de seção como navegação, seção ativa.
   No mobile (abaixo de 900px) o mesmo estado alimenta uma barra fina de
   progresso no topo.

   Sem JavaScript não há galho — e nada se perde: a navegação de páginas
   está no cabeçalho e no rodapé, e todo o conteúdo é HTML estático.
   ========================================================================== */

(function () {
  "use strict";

  const doc = document;
  const galho = doc.querySelector("[data-galho]");
  const semMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ======================================================================
     Revelação por scroll — opacidade e 8px, uma vez por elemento.
     Nunca em conteúdo essencial: o texto já está no HTML.
     ====================================================================== */
  (function revelar() {
    const alvos = doc.querySelectorAll("[data-revela]");
    if (!alvos.length) return;

    if (semMovimento || !("IntersectionObserver" in window)) {
      Array.prototype.forEach.call(alvos, function (el) {
        el.classList.add("revelado");
      });
      return;
    }

    const obs = new IntersectionObserver(
      function (entradas) {
        entradas.forEach(function (e) {
          if (!e.isIntersecting) return;
          e.target.classList.add("revelado");
          obs.unobserve(e.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.1 }
    );

    Array.prototype.forEach.call(alvos, function (el) {
      obs.observe(el);
    });
  })();

  if (!galho) return;

  const secoes = Array.prototype.slice.call(doc.querySelectorAll("main [data-secao]"));
  if (!secoes.length) {
    galho.remove();
    return;
  }

  const traco = galho.querySelector(".galho__traco");
  const ponta = doc.createElement("span");
  ponta.className = "galho__ponta";
  const caixaNosRail = galho.querySelector(".galho__nos");
  const caixaNosBarra = galho.querySelector(".galho__barra-nos");
  const svg = galho.querySelector(".galho__svg");

  /* ======================================================================
     Amostragem do traçado.
     O SVG usa preserveAspectRatio="none", então x e y são independentes:
     dado um y do viewBox, o x correspondente é exato. Amostra-se uma vez
     e consulta-se por proximidade de y (o traçado é monotônico em y).
     ====================================================================== */
  const VB_W = 40;
  const VB_H = 1000;
  let amostras = [];

  function amostrar() {
    amostras = [];
    if (!traco || typeof traco.getTotalLength !== "function") return;
    let total = 0;
    try {
      total = traco.getTotalLength();
    } catch (e) {
      return;
    }
    if (!total) return;
    const N = 240;
    for (let i = 0; i <= N; i++) {
      const p = traco.getPointAtLength((total * i) / N);
      amostras.push(p);
    }
  }

  /* Ponto do traçado numa fração de 0 a 1 da altura. Como o SVG usa
     preserveAspectRatio="none", basta procurar a amostra de y correspondente. */
  function pontoNaFracao(f) {
    const y = f * VB_H;
    return { x: xNoY(y), y: y };
  }

  function xNoY(y) {
    if (!amostras.length) return VB_W / 2;
    let melhor = amostras[0];
    let dist = Math.abs(melhor.y - y);
    for (let i = 1; i < amostras.length; i++) {
      const d = Math.abs(amostras[i].y - y);
      if (d < dist) {
        dist = d;
        melhor = amostras[i];
      }
    }
    return melhor.x;
  }

  /* ======================================================================
     Nós: um por seção, em duas cópias (calha vertical e barra mobile).
     São a navegação: link real, aria-label com o nome da seção, foco visível.
     ====================================================================== */
  const nos = [];

  secoes.forEach(function (secao, i) {
    const nome = secao.getAttribute("data-secao") || "Seção " + (i + 1);
    const num = secao.getAttribute("data-num") || "";
    const id = secao.id;
    if (!id) return;

    const par = { secao: secao, frac: 0, els: [] };

    [caixaNosRail, caixaNosBarra].forEach(function (caixa) {
      if (!caixa) return;
      const a = doc.createElement("a");
      a.className = "no-galho";
      a.href = "#" + id;
      a.setAttribute(
        "aria-label",
        "Ir para a seção " + (num ? num + ", " : "") + nome
      );
      const rot = doc.createElement("span");
      rot.className = "no-galho__nome";
      if (num) {
        const n = doc.createElement("b");
        n.textContent = num;
        rot.appendChild(n);
      }
      rot.appendChild(doc.createTextNode(nome));
      a.appendChild(rot);
      caixa.appendChild(a);
      par.els.push(a);
    });

    nos.push(par);
  });

  if (!nos.length) {
    galho.remove();
    return;
  }

  if (caixaNosRail) caixaNosRail.appendChild(ponta);

  /* ======================================================================
     Posicionamento
     A fração de cada nó é a mesma fração de scroll em que sua seção passa
     a ser a ativa. Assim o traço alcança o nó exatamente quando a seção
     entra: a calha é um mapa do documento, não um enfeite.
     ====================================================================== */
  let alcance = 1;
  let deslocTopo = 0;
  let caixaSvg = null;   /* medida uma vez por medir(): aplicar() roda a cada
                            quadro e não pode ficar lendo layout */

  function medir() {
    const topo = doc.querySelector(".topo");
    deslocTopo = topo ? topo.offsetHeight + 12 : 0;

    alcance = Math.max(
      1,
      doc.documentElement.scrollHeight - window.innerHeight
    );

    caixaSvg = svg ? svg.getBoundingClientRect() : null;

    nos.forEach(function (par) {
      const topoSecao = par.secao.getBoundingClientRect().top + window.scrollY;
      par.frac = Math.min(1, Math.max(0, (topoSecao - deslocTopo) / alcance));

      const y = par.frac * VB_H;
      const x = xNoY(y);

      par.els.forEach(function (el, idx) {
        if (idx === 0 && caixaSvg && caixaSvg.height) {
          /* calha vertical */
          el.style.left = (x / VB_W) * caixaSvg.width + "px";
          el.style.top = par.frac * caixaSvg.height + "px";
        } else {
          /* barra horizontal */
          el.style.left = par.frac * 100 + "%";
        }
      });
    });
  }

  /* ======================================================================
     Estado: o galho cresce, os nós brotam, a ponta avança.

     O progresso não é colado no scroll: `alvo` vem da posição da página e
     `atual` persegue o alvo num laço de rAF. É isso que faz o traço parecer
     crescer em vez de saltar — sobretudo em rolagem de roda, que chega em
     degraus grandes.
     ====================================================================== */
  let ativo = -1;
  let alvo = 0;
  let atual = 0;
  let rodando = false;

  const APROXIMACAO = 0.14;   /* fração da distância percorrida por quadro */
  const PARADA = 0.0004;      /* abaixo disso, encosta no alvo e para */

  function medirAlvo() {
    alvo = Math.min(1, Math.max(0, window.scrollY / alcance));
  }

  function aplicar() {
    galho.style.setProperty("--galho-progresso", atual.toFixed(4));

    /* Nó brota quando a ponta do galho passa por ele. Reversível: subindo,
       os nós recolhem na mesma ordem. */
    nos.forEach(function (par) {
      const brotou = atual >= par.frac - 0.0015;
      par.els.forEach(function (el) {
        el.classList.toggle("no-galho--brotou", brotou);
      });
    });

    /* Ponta viva, só na calha vertical. Quando ela encosta num nó que já
       brotou, some: os dois seriam dois pontos em Seiva colados, e o nó já
       diz "você está aqui". */
    if (caixaSvg && caixaSvg.height) {
      const p = pontoNaFracao(atual);
      const topoPonta = atual * caixaSvg.height;
      ponta.style.left = (p.x / VB_W) * caixaSvg.width + "px";
      ponta.style.top = topoPonta + "px";

      let encostada = false;
      for (let k = 0; k < nos.length; k++) {
        if (Math.abs(nos[k].frac * caixaSvg.height - topoPonta) < 13) {
          encostada = true;
          break;
        }
      }
      ponta.classList.toggle(
        "galho__ponta--visivel",
        !encostada && atual > 0.006 && atual < 0.996
      );
    }
  }

  function marcarAtiva() {
    /* A seção ativa é a última cujo topo já cruzou a borda do topo fixo */
    let i = 0;
    for (let k = 0; k < secoes.length; k++) {
      const t = secoes[k].getBoundingClientRect().top;
      if (t - deslocTopo <= 1) i = k;
    }
    if (i === ativo) return;
    nos.forEach(function (par, k) {
      par.els.forEach(function (el) {
        if (k === i) el.setAttribute("aria-current", "true");
        else el.removeAttribute("aria-current");
      });
    });
    ativo = i;
  }

  function laco() {
    const dif = alvo - atual;
    if (Math.abs(dif) < PARADA) {
      atual = alvo;
      aplicar();
      rodando = false;
      return;
    }
    atual += dif * APROXIMACAO;
    aplicar();
    window.requestAnimationFrame(laco);
  }

  function agendar() {
    medirAlvo();
    marcarAtiva();
    if (semMovimento) {
      atual = alvo;
      aplicar();
      return;
    }
    if (!rodando) {
      rodando = true;
      window.requestAnimationFrame(laco);
    }
  }

  /* Com prefers-reduced-motion o galho aparece inteiro e parado: sem laço,
     sem ponta e com todos os nós presentes (o CSS cuida do resto). */
  function atualizar() {
    if (semMovimento) {
      galho.style.setProperty("--galho-progresso", "1");
      atual = 1;
      alvo = 1;
      marcarAtiva();
      return;
    }
    agendar();
  }

  function remedir() {
    amostrar();
    medir();
    medirAlvo();
    if (!semMovimento) atual = alvo;   /* sem animar em resize */
    atualizar();
    if (!semMovimento) aplicar();
  }

  amostrar();
  medir();
  atualizar();

  window.addEventListener("scroll", agendar, { passive: true });
  window.addEventListener("resize", remedir, { passive: true });
  window.addEventListener("load", remedir);

  /* Conteúdo pode mudar de altura (faixa dispensada, fontes carregando) */
  if ("ResizeObserver" in window) {
    const ro = new ResizeObserver(function () {
      remedir();
    });
    ro.observe(doc.body);
  }
})();
