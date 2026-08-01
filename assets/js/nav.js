/* ==========================================================================
   Zygia Digital — nav.js
   Menu mobile com foco preso, faixa de rascunho dispensável, medida do topo
   fixo e o estado do formulário de entrada.

   Nada de conteúdo depende deste arquivo: sem JavaScript o site continua
   legível e navegável (a navegação completa existe também no rodapé).
   ========================================================================== */

/* --------------------------------------------------------------------------
   Endpoint da lista de e-mail.
   Enquanto esta constante estiver vazia, o formulário fica desabilitado e
   exibe a pendência. Não simular envio bem-sucedido.
   [pendência: definir serviço de lista de e-mail]
   -------------------------------------------------------------------------- */
const FORM_ENDPOINT = "";

(function () {
  "use strict";

  const doc = document;
  const raiz = doc.documentElement;

  /* ======================================================================
     Altura do bloco fixo do topo → --topo-h
     Usada por scroll-padding-top, scroll-margin-top e pelo painel mobile.
     ====================================================================== */
  const topo = doc.querySelector(".topo");

  function medirTopo() {
    if (!topo) return;
    raiz.style.setProperty("--topo-h", topo.offsetHeight + "px");
  }

  /* ======================================================================
     Faixa de rascunho — dispensável, volta na próxima sessão
     ====================================================================== */
  const faixa = doc.querySelector(".faixa-rascunho");
  const CHAVE_FAIXA = "zg-faixa-dispensada";

  if (faixa) {
    let dispensada = false;
    try {
      dispensada = sessionStorage.getItem(CHAVE_FAIXA) === "1";
    } catch (e) {
      /* sessionStorage indisponível: a faixa simplesmente permanece */
    }

    if (dispensada) faixa.remove();

    const botaoFaixa = faixa.querySelector(".faixa-rascunho__dispensar");
    if (botaoFaixa) {
      botaoFaixa.addEventListener("click", function () {
        faixa.remove();
        try {
          sessionStorage.setItem(CHAVE_FAIXA, "1");
        } catch (e) {
          /* sem persistência: dispensa vale só para esta visualização */
        }
        medirTopo();
      });
    }
  }

  /* ======================================================================
     Menu mobile: painel de tela cheia, foco preso, fechamento por Esc
     ====================================================================== */
  const botaoMenu = doc.querySelector(".menu-botao");
  const painel = doc.querySelector(".nav-principal");
  const estreito = window.matchMedia("(max-width: 899px)");

  const FOCAVEIS =
    'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';

  const ROTULO_ABRIR = "Menu";
  const ROTULO_FECHAR = "Fechar";

  let ultimoFoco = null;

  function menuAberto() {
    return !!painel && painel.classList.contains("aberto");
  }

  function abrirMenu() {
    if (!painel) return;
    ultimoFoco = doc.activeElement;
    painel.classList.add("aberto");
    if (botaoMenu) {
      botaoMenu.setAttribute("aria-expanded", "true");
      botaoMenu.textContent = ROTULO_FECHAR;
    }
    doc.body.style.overflow = "hidden";
    const alvo = painel.querySelector(FOCAVEIS);
    if (alvo) alvo.focus();
  }

  function fecharMenu(devolverFoco) {
    if (!painel) return;
    painel.classList.remove("aberto");
    if (botaoMenu) {
      botaoMenu.setAttribute("aria-expanded", "false");
      botaoMenu.textContent = ROTULO_ABRIR;
    }
    doc.body.style.overflow = "";
    if (devolverFoco !== false) {
      const alvo = ultimoFoco && ultimoFoco.isConnected ? ultimoFoco : botaoMenu;
      if (alvo) alvo.focus();
    }
  }

  if (botaoMenu && painel) {
    botaoMenu.setAttribute("aria-expanded", "false");

    botaoMenu.addEventListener("click", function () {
      if (menuAberto()) fecharMenu();
      else abrirMenu();
    });

    /* Ao seguir um link do painel, fechar sem roubar o foco de volta */
    painel.addEventListener("click", function (ev) {
      if (ev.target.closest("a[href]")) fecharMenu(false);
    });

    doc.addEventListener("keydown", function (ev) {
      if (!menuAberto()) return;

      if (ev.key === "Escape") {
        ev.preventDefault();
        fecharMenu();
        return;
      }

      if (ev.key !== "Tab") return;

      /* Foco preso enquanto o painel está aberto. O botão Menu entra no
         ciclo porque ele é o fechamento: continua visível acima do painel. */
      const itens = [botaoMenu].concat(
        Array.prototype.filter.call(
          painel.querySelectorAll(FOCAVEIS),
          function (el) {
            return el.offsetParent !== null || el === doc.activeElement;
          }
        )
      );
      if (itens.length < 2) return;

      const primeiro = itens[0];
      const ultimo = itens[itens.length - 1];

      if (ev.shiftKey && doc.activeElement === primeiro) {
        ev.preventDefault();
        ultimo.focus();
      } else if (!ev.shiftKey && doc.activeElement === ultimo) {
        ev.preventDefault();
        primeiro.focus();
      }
    });

    /* Ao alargar a janela o painel deixa de existir como painel */
    const aoTrocarLargura = function () {
      if (!estreito.matches && menuAberto()) fecharMenu(false);
    };
    if (estreito.addEventListener) estreito.addEventListener("change", aoTrocarLargura);
    else if (estreito.addListener) estreito.addListener(aoTrocarLargura);
  }

  /* ======================================================================
     Formulário de entrada — sem backend nesta versão
     ====================================================================== */
  const form = doc.querySelector("[data-form-entrada]");

  if (form) {
    const botao = form.querySelector("button[type='submit']");
    const campo = form.querySelector("input[type='email']");
    const aviso = form.querySelector("[data-form-pendencia]");

    if (FORM_ENDPOINT) {
      form.setAttribute("action", FORM_ENDPOINT);
      form.setAttribute("method", "post");
      if (botao) botao.disabled = false;
      if (campo) campo.disabled = false;
      if (aviso) aviso.hidden = true;
    } else {
      if (botao) botao.disabled = true;
      if (campo) campo.disabled = true;
      if (aviso) aviso.hidden = false;
      form.addEventListener("submit", function (ev) {
        ev.preventDefault();
      });
    }
  }

  /* ======================================================================
     Marcar o item de navegação da página atual
     ====================================================================== */
  const arquivo = (function () {
    const partes = window.location.pathname.split("/");
    const ultimo = partes[partes.length - 1];
    return ultimo === "" ? "index.html" : ultimo;
  })();

  Array.prototype.forEach.call(
    doc.querySelectorAll('.nav-principal a[href$=".html"]'),
    function (a) {
      const href = a.getAttribute("href").split("#")[0];
      if (href === arquivo) a.setAttribute("aria-current", "page");
    }
  );

  /* ====================================================================== */
  medirTopo();
  window.addEventListener("resize", medirTopo, { passive: true });
  window.addEventListener("load", medirTopo);
})();
