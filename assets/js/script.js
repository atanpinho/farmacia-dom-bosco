/* =========================================================
   FARMÁCIA HOMEOPÁTICA DOM BOSCO
   SCRIPT PRINCIPAL + PAINEL DE ACESSIBILIDADE

   Mantém:
   - Busca da página inicial
   - Busca do catálogo
   - Navegação alfabética
   - Modais de produtos
   - Botão voltar ao topo
   - Carrossel automático

   Acessibilidade:
   - Ajuste de fonte
   - Fonte alternativa
   - Espaçamento de texto
   - Destaque de links e títulos
   - Alto contraste
   - Modo escuro
   - Escala de cinza
   - Inversão de cores
   - Pausa de animações
   - Cursor ampliado
   - Guia e régua de leitura
   - Foco de teclado
   - Leitura em voz alta
   - VLibras
   - Atalho Alt + A
   - Salvamento das preferências
========================================================= */


/* =========================================================
   1. ELEMENTOS DA PÁGINA
========================================================= */

// Busca da página inicial.
const formularioBusca = document.querySelector("#form-busca");
const campoBusca = document.querySelector("#campo-busca");
const mensagemBusca = document.querySelector("#mensagem-busca");

// Busca dentro do catálogo.
const formularioBuscaCatalogo = document.querySelector("#form-busca-catalogo");
const campoBuscaCatalogo = document.querySelector("#campo-busca-catalogo");

// Elementos do catálogo.
const secaoCatalogo = document.querySelector("#catalogo");
const navegacaoAlfabeto = document.querySelector("#catalogo-alfabeto");
const listaProdutos = document.querySelector("#lista-produtos");
const statusCatalogo = document.querySelector("#catalogo-status");

// Elementos das janelas.
const catalogoModalElemento = document.querySelector("#catalogoModal");
const produtoModalElemento = document.querySelector("#produtoModal");
const produtoModalNome = document.querySelector("#produtoModalNome");


/* =========================================================
   2. VERIFICAÇÃO E INICIALIZAÇÃO
========================================================= */

if (
    Array.isArray(window.produtos) &&
    navegacaoAlfabeto &&
    listaProdutos &&
    statusCatalogo &&
    secaoCatalogo &&
    catalogoModalElemento &&
    produtoModalElemento &&
    produtoModalNome
) {

    // Mantém todas as entradas originais, inclusive repetidas.
    const produtosOrdenados = [...window.produtos].sort((a, b) =>
        a.localeCompare(b, "pt-BR", { sensitivity: "base" })
    );

    let letraSelecionada = null;
    let termoAtual = "";

    // Identifica quando o catálogo está fechando para abrir um produto.
    let abrindoProduto = false;


    /* =====================================================
       3. NORMALIZAÇÃO DA PESQUISA
    ===================================================== */

    function normalizarTexto(texto) {

        return texto
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLocaleLowerCase("pt-BR")
            .trim();

    }


    /* =====================================================
       4. CONTROLE DAS JANELAS
    ===================================================== */

    function abrirCatalogo() {

        const modal = bootstrap.Modal.getOrCreateInstance(
            catalogoModalElemento
        );

        modal.show();

    }


    function abrirProduto(nome) {

        produtoModalNome.textContent = nome;

        const catalogoModal = bootstrap.Modal.getOrCreateInstance(
            catalogoModalElemento
        );

        const produtoModal = bootstrap.Modal.getOrCreateInstance(
            produtoModalElemento
        );

        abrindoProduto = true;

        // Aguarda o fechamento do catálogo para abrir um produto.
        catalogoModalElemento.addEventListener(
            "hidden.bs.modal",
            function abrirJanelaProduto() {

                produtoModal.show();

            },
            { once: true }
        );

        // Ao fechar o produto, retorna ao catálogo.
        produtoModalElemento.addEventListener(
            "hidden.bs.modal",
            function retornarAoCatalogo() {

                catalogoModal.show();

            },
            { once: true }
        );

        catalogoModal.hide();

    }


    /* =====================================================
       5. CONTROLE DA EXIBIÇÃO
    ===================================================== */

    function ocultarResultados() {

        secaoCatalogo.classList.remove("has-results");

        listaProdutos.replaceChildren();

        statusCatalogo.textContent = "";

    }


    function mostrarResultados() {

        secaoCatalogo.classList.add("has-results");

    }


    /* =====================================================
       6. NAVEGAÇÃO ALFABÉTICA
    ===================================================== */

    function criarNavegacaoAlfabeto() {

        const letrasDisponiveis = [
            ...new Set(
                produtosOrdenados.map(produto =>
                    produto.charAt(0).toLocaleUpperCase("pt-BR")
                )
            )
        ];

        navegacaoAlfabeto.replaceChildren();

        letrasDisponiveis.forEach(letra => {

            const botao = document.createElement("button");

            botao.type = "button";
            botao.className = "catalog-letter";
            botao.textContent = letra;

            botao.setAttribute(
                "aria-label",
                `Mostrar produtos com a letra ${letra}`
            );

            botao.setAttribute(
                "aria-pressed",
                String(letra === letraSelecionada)
            );

            if (letra === letraSelecionada) {
                botao.classList.add("is-active");
            }

            botao.addEventListener("click", () => {

                letraSelecionada = letra;
                termoAtual = "";

                if (campoBuscaCatalogo) {
                    campoBuscaCatalogo.value = "";
                }

                if (campoBusca) {
                    campoBusca.value = "";
                }

                if (mensagemBusca) {
                    mensagemBusca.textContent = "";
                    mensagemBusca.style.display = "none";
                }

                atualizarCatalogo();

            });

            navegacaoAlfabeto.appendChild(botao);

        });

    }


    /* =====================================================
       7. EXIBIÇÃO DOS PRODUTOS
    ===================================================== */

    function exibirProdutos(produtosFiltrados) {

        listaProdutos.replaceChildren();

        mostrarResultados();

        if (produtosFiltrados.length === 0) {

            statusCatalogo.textContent =
                "Nenhum produto encontrado. Confira o nome digitado ou consulte nossa equipe pelo WhatsApp.";

            return;

        }

        const grupoProdutos = document.createElement("div");

        grupoProdutos.className = "catalog-products-grid";

        produtosFiltrados.forEach(nome => {

            const botao = document.createElement("button");

            botao.type = "button";
            botao.className = "catalog-product-button";
            botao.textContent = nome;

            botao.setAttribute(
                "aria-label",
                `Ver produto: ${nome}`
            );

            botao.addEventListener("click", () => {
                abrirProduto(nome);
            });

            grupoProdutos.appendChild(botao);

        });

        listaProdutos.appendChild(grupoProdutos);

        statusCatalogo.textContent =
            `${produtosFiltrados.length} ${
                produtosFiltrados.length === 1
                    ? "produto encontrado"
                    : "produtos encontrados"
            }.`;

    }


    /* =====================================================
       8. FILTRO DO CATÁLOGO
    ===================================================== */

    function atualizarCatalogo() {

        const termoNormalizado = normalizarTexto(termoAtual);

        const produtosFiltrados = produtosOrdenados.filter(produto => {

            const produtoNormalizado = normalizarTexto(produto);

            const correspondeAoTermo =
                termoNormalizado === "" ||
                produtoNormalizado.includes(termoNormalizado);

            const correspondeALetra =
                letraSelecionada === null ||
                produto.charAt(0).toLocaleUpperCase("pt-BR") === letraSelecionada;

            return correspondeAoTermo && correspondeALetra;

        });

        criarNavegacaoAlfabeto();

        exibirProdutos(produtosFiltrados);

    }


    /* =====================================================
       9. BUSCA DENTRO DO CATÁLOGO
    ===================================================== */

    if (campoBuscaCatalogo) {

        campoBuscaCatalogo.addEventListener("input", () => {

            termoAtual = campoBuscaCatalogo.value.trim();

            letraSelecionada = null;

            if (termoAtual.length === 0) {

                ocultarResultados();
                criarNavegacaoAlfabeto();

                return;

            }

            atualizarCatalogo();

        });

    }


    if (formularioBuscaCatalogo && campoBuscaCatalogo) {

        formularioBuscaCatalogo.addEventListener("submit", evento => {

            evento.preventDefault();

            termoAtual = campoBuscaCatalogo.value.trim();
            letraSelecionada = null;

            if (termoAtual.length === 0) {

                ocultarResultados();
                criarNavegacaoAlfabeto();

                campoBuscaCatalogo.focus();

                return;

            }

            atualizarCatalogo();

        });

    }


    /* =====================================================
       10. BUSCA NA PÁGINA INICIAL
    ===================================================== */

    if (campoBusca) {

        campoBusca.addEventListener("input", () => {

            if (mensagemBusca) {
                mensagemBusca.textContent = "";
                mensagemBusca.style.display = "none";
            }

        });

    }


    if (formularioBusca && campoBusca && mensagemBusca) {

        formularioBusca.addEventListener("submit", evento => {

            evento.preventDefault();

            const termoBusca = campoBusca.value.trim();

            if (normalizarTexto(termoBusca).length < 2) {

                mensagemBusca.textContent =
                    "Digite pelo menos duas letras para pesquisar.";

                mensagemBusca.style.display = "block";

                campoBusca.focus();

                return;

            }

            letraSelecionada = null;
            termoAtual = termoBusca;

            if (campoBuscaCatalogo) {
                campoBuscaCatalogo.value = termoBusca;
            }

            atualizarCatalogo();

            abrirCatalogo();

            mensagemBusca.textContent = "";
            mensagemBusca.style.display = "none";

        });

    }


    /* =====================================================
       11. ESTADO INICIAL
    ===================================================== */

    criarNavegacaoAlfabeto();

    ocultarResultados();


    /* =====================================================
       12. LIMPEZA AO FECHAR O CATÁLOGO
    ===================================================== */

    catalogoModalElemento.addEventListener(
        "hidden.bs.modal",
        () => {

            if (abrindoProduto) {

                abrindoProduto = false;

                return;

            }

            letraSelecionada = null;
            termoAtual = "";

            if (campoBuscaCatalogo) {
                campoBuscaCatalogo.value = "";
            }

            if (campoBusca) {
                campoBusca.value = "";
            }

            if (mensagemBusca) {
                mensagemBusca.textContent = "";
                mensagemBusca.style.display = "none";
            }

            ocultarResultados();

            criarNavegacaoAlfabeto();

        }
    );


} else {

    console.error(
        "Erro ao carregar o catálogo. Verifique os arquivos produtos.js, script.js e index.html."
    );

}


/* =========================================================
   13. BOTÃO FLUTUANTE VOLTAR AO TOPO
========================================================= */

const botaoVoltarTopo = document.querySelector("#botao-voltar-topo");

if (botaoVoltarTopo) {

    function atualizarBotaoTopo() {

        if (window.scrollY > 400) {
            botaoVoltarTopo.classList.add("is-visible");
        } else {
            botaoVoltarTopo.classList.remove("is-visible");
        }

    }

    window.addEventListener("scroll", atualizarBotaoTopo, {
        passive: true
    });

    botaoVoltarTopo.addEventListener("click", function () {

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    });

    atualizarBotaoTopo();

}


/* =========================================================
   14. CARROSSEL DE PRODUTOS DA PÁGINA INICIAL
========================================================= */

(() => {

    const carrossel = document.querySelector("#heroCarousel");

    if (!carrossel) {
        return;
    }

    const slides = [
        ...carrossel.querySelectorAll(".hero-carousel-slide")
    ];

    const indicadores = [
        ...carrossel.querySelectorAll(".hero-carousel-indicator")
    ];

    const botaoAnterior = carrossel.querySelector(
        ".hero-carousel-prev"
    );

    const botaoProximo = carrossel.querySelector(
        ".hero-carousel-next"
    );

    if (
        slides.length < 2 ||
        indicadores.length !== slides.length ||
        !botaoAnterior ||
        !botaoProximo
    ) {
        console.error("Não foi possível inicializar o carrossel de produtos.");
        return;
    }

    let indiceAtual = 0;
    let intervaloCarrossel = null;

    const tempoTroca = 5000;

    const prefereMovimentoReduzido = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    function mostrarSlide(novoIndice) {

        slides[indiceAtual].classList.remove("is-active");
        slides[indiceAtual].setAttribute("aria-hidden", "true");

        indicadores[indiceAtual].classList.remove("is-active");
        indicadores[indiceAtual].removeAttribute("aria-current");

        indiceAtual = (novoIndice + slides.length) % slides.length;

        slides[indiceAtual].classList.add("is-active");
        slides[indiceAtual].setAttribute("aria-hidden", "false");

        indicadores[indiceAtual].classList.add("is-active");
        indicadores[indiceAtual].setAttribute("aria-current", "true");

    }

    function proximoSlide() {
        mostrarSlide(indiceAtual + 1);
    }

    function slideAnterior() {
        mostrarSlide(indiceAtual - 1);
    }

    function pararCarrossel() {

        if (intervaloCarrossel !== null) {

            clearInterval(intervaloCarrossel);

            intervaloCarrossel = null;

        }

    }

    function iniciarCarrossel() {

        pararCarrossel();

        if (
            prefereMovimentoReduzido.matches ||
            document.hidden ||
            window.__a11yMotionPaused === true
        ) {
            return;
        }

        intervaloCarrossel = setInterval(
            proximoSlide,
            tempoTroca
        );

    }

    botaoAnterior.addEventListener("click", () => {

        slideAnterior();

        iniciarCarrossel();

    });

    botaoProximo.addEventListener("click", () => {

        proximoSlide();

        iniciarCarrossel();

    });

    indicadores.forEach((indicador, indice) => {

        indicador.addEventListener("click", () => {

            mostrarSlide(indice);

            iniciarCarrossel();

        });

    });

    carrossel.addEventListener("mouseenter", pararCarrossel);

    carrossel.addEventListener("mouseleave", iniciarCarrossel);

    carrossel.addEventListener("focusin", pararCarrossel);

    carrossel.addEventListener("focusout", evento => {

        if (!carrossel.contains(evento.relatedTarget)) {
            iniciarCarrossel();
        }

    });

    document.addEventListener("visibilitychange", () => {

        if (document.hidden) {
            pararCarrossel();
        } else {
            iniciarCarrossel();
        }

    });

    prefereMovimentoReduzido.addEventListener("change", iniciarCarrossel);

    // Permite que o painel de acessibilidade controle o carrossel.
    window.addEventListener("a11y:motionchange", evento => {

        if (evento.detail && evento.detail.paused) {
            pararCarrossel();
        } else {
            iniciarCarrossel();
        }

    });

    iniciarCarrossel();

})();


/* =========================================================
   15. PAINEL DE ACESSIBILIDADE
========================================================= */

(() => {

    // Evita inicialização duplicada.
    if (document.querySelector("#painel-acessibilidade")) {
        return;
    }

    const CHAVE_CONFIGURACOES = "domBoscoAccessibilitySettings";

    const configuracoesPadrao = {
        fontScale: 1,
        dyslexia: false,
        letterSpacing: false,
        lineSpacing: false,
        highlightLinks: false,
        highlightHeadings: false,
        highContrast: false,
        darkMode: false,
        grayscale: false,
        invert: false,
        pauseMotion: false,
        bigCursor: false,
        keyboardFocus: false,
        readingGuide: false,
        readingRuler: false
    };

    let configuracoes = { ...configuracoesPadrao };

    let guiaLeitura = null;
    let reguaLeitura = null;

    let leituraAtiva = false;


    /* =====================================================
       15.1. RECUPERA AS CONFIGURAÇÕES SALVAS
    ===================================================== */

    try {

        const dadosSalvos = localStorage.getItem(CHAVE_CONFIGURACOES);

        if (dadosSalvos) {

            configuracoes = {
                ...configuracoesPadrao,
                ...JSON.parse(dadosSalvos)
            };

        }

    } catch (erro) {

        console.warn(
            "Não foi possível recuperar as configurações de acessibilidade.",
            erro
        );

    }


    /* =====================================================
       15.2. ESTILOS DO PAINEL E ALINHAMENTO DOS BOTÕES
    ===================================================== */

    const estilos = document.createElement("style");

    estilos.id = "estilos-acessibilidade";

    estilos.textContent = `

        /* =================================================
           ALINHAMENTO DOS BOTÕES FLUTUANTES
           DESKTOP
        ================================================= */

        #botao-acessibilidade {
            position: fixed;
            right: auto;
            left: 25px;
            bottom: 100px;
            z-index: 1050;
            width: 54px;
            height: 54px;
            display: flex;
            align-items: center;
            justify-content: center;
            border: 2px solid #D1AE62;
            border-radius: 50%;
            background: #173D2E;
            color: #F1EBDD;
            font-size: 27px;
            cursor: pointer;
            box-shadow: 0 5px 18px rgba(0,0,0,.25);
            transition: transform .25s ease, background .25s ease;
        }

        #botao-acessibilidade:hover {
            background: #286448;
            transform: scale(1.07);
        }

        #botao-acessibilidade:focus-visible,
        #painel-acessibilidade button:focus-visible {
            outline: 3px solid #D1AE62;
            outline-offset: 4px;
        }


        /* WHATSAPP */

        .floating-whatsapp {
            right: 25px;
            bottom: 160px;
        }


        /* VOLTAR AO TOPO */

        .floating-top-button {
            right: 31px;
            bottom: 98px;
        }


        /* =================================================
           PAINEL DE ACESSIBILIDADE
           ALINHADO AO BOTÃO NO LADO ESQUERDO
        ================================================= */

        #painel-acessibilidade {
            position: fixed;
            z-index: 1051;
            right: auto;
            left: 25px;
            bottom: 166px;
            width: min(360px, calc(100vw - 50px));
            max-height: min(75vh, 680px);
            overflow-y: auto;
            overscroll-behavior: contain;
            padding: 20px;
            border: 1px solid #D1AE62;
            border-radius: 16px;
            background: #F1EBDD;
            color: #173D2E;
            box-shadow: 0 12px 40px rgba(0,0,0,.28);
            font-family: Arial, Helvetica, sans-serif;
        }

        #painel-acessibilidade[hidden] {
            display: none !important;
        }

        #painel-acessibilidade .a11y-cabecalho {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 12px;
            margin-bottom: 16px;
            padding-bottom: 12px;
            border-bottom: 1px solid rgba(23,61,46,.2);
        }

        #painel-acessibilidade h2 {
            margin: 0;
            color: #173D2E;
            font-size: 19px;
            font-weight: 700;
        }

        #painel-acessibilidade h3 {
            margin: 18px 0 10px;
            color: #286448;
            font-size: 13px;
            font-weight: 700;
            letter-spacing: .7px;
            text-transform: uppercase;
        }

        #painel-acessibilidade p {
            margin: 0 0 12px;
            color: #4b554d;
            font-size: 12px;
            line-height: 1.5;
        }

        #painel-acessibilidade button {
            font-family: inherit;
        }

        #painel-acessibilidade .a11y-fechar {
            width: 32px;
            height: 32px;
            border: 0;
            border-radius: 50%;
            background: #173D2E;
            color: #fff;
            font-size: 20px;
            cursor: pointer;
        }

        #painel-acessibilidade .a11y-grade {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 8px;
        }

        #painel-acessibilidade .a11y-acao {
            min-height: 42px;
            padding: 9px 10px;
            border: 1px solid rgba(23,61,46,.25);
            border-radius: 8px;
            background: #fff;
            color: #173D2E;
            font-size: 12px;
            font-weight: 600;
            cursor: pointer;
            transition: background .2s ease, color .2s ease;
        }

        #painel-acessibilidade .a11y-acao:hover {
            background: #e8e1d1;
        }

        #painel-acessibilidade .a11y-acao[aria-pressed="true"] {
            border-color: #173D2E;
            background: #173D2E;
            color: #fff;
        }

        #painel-acessibilidade .a11y-tamanho {
            display: grid;
            grid-template-columns: 1fr 1fr 1fr;
            gap: 8px;
        }

        #painel-acessibilidade .a11y-tamanho button {
            min-height: 40px;
            border: 1px solid #173D2E;
            border-radius: 8px;
            background: #fff;
            color: #173D2E;
            font-size: 13px;
            font-weight: 700;
            cursor: pointer;
        }

        #painel-acessibilidade .a11y-leitura {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 8px;
        }

        #painel-acessibilidade .a11y-leitura button {
            min-height: 42px;
            border: 1px solid #D1AE62;
            border-radius: 8px;
            background: #173D2E;
            color: #fff;
            font-size: 12px;
            font-weight: 600;
            cursor: pointer;
        }

        #painel-acessibilidade .a11y-restaurar {
            width: 100%;
            min-height: 42px;
            margin-top: 18px;
            border: 1px solid #9c5b43;
            border-radius: 8px;
            background: #fff;
            color: #8a3e2b;
            font-weight: 700;
            cursor: pointer;
        }

        #painel-acessibilidade .a11y-restaurar:hover {
            background: #f8e7e1;
        }


        /* AJUSTE DO TAMANHO DA FONTE */

        body.a11y-font-large {
            font-size: 1.12em;
        }

        body.a11y-font-larger {
            font-size: 1.25em;
        }

        body.a11y-dyslexia-font,
        body.a11y-dyslexia-font * {
            font-family: Arial, Verdana, sans-serif !important;
            letter-spacing: .025em;
        }


        /* ESPAÇAMENTO */

        body.a11y-letter-spacing,
        body.a11y-letter-spacing p,
        body.a11y-letter-spacing li,
        body.a11y-letter-spacing a,
        body.a11y-letter-spacing button {
            letter-spacing: .08em !important;
        }

        body.a11y-line-spacing p,
        body.a11y-line-spacing li {
            line-height: 2 !important;
        }


        /* DESTAQUES */

        body.a11y-highlight-links a {
            outline: 2px solid #D1AE62 !important;
            outline-offset: 3px !important;
            text-decoration: underline !important;
            font-weight: 700 !important;
        }

        body.a11y-highlight-headings h1,
        body.a11y-highlight-headings h2,
        body.a11y-highlight-headings h3,
        body.a11y-highlight-headings h4 {
            outline: 2px solid #D1AE62;
            outline-offset: 5px;
            border-radius: 3px;
        }


        /* ALTO CONTRASTE */

        body.a11y-high-contrast {
            background: #000 !important;
            color: #fff !important;
        }

        body.a11y-high-contrast main,
        body.a11y-high-contrast section,
        body.a11y-high-contrast footer,
        body.a11y-high-contrast header,
        body.a11y-high-contrast nav,
        body.a11y-high-contrast .card,
        body.a11y-high-contrast .modal-content {
            background-color: #000 !important;
            color: #fff !important;
            border-color: #ffeb3b !important;
        }

        body.a11y-high-contrast h1,
        body.a11y-high-contrast h2,
        body.a11y-high-contrast h3,
        body.a11y-high-contrast h4,
        body.a11y-high-contrast p,
        body.a11y-high-contrast span,
        body.a11y-high-contrast li,
        body.a11y-high-contrast label {
            color: #fff !important;
        }

        body.a11y-high-contrast a,
        body.a11y-high-contrast button {
            color: #ffeb3b !important;
            border-color: #ffeb3b !important;
        }


        /* MODO ESCURO */

        body.a11y-dark-mode {
            background-color: #111 !important;
            color: #f5f5f5 !important;
        }

        body.a11y-dark-mode main,
        body.a11y-dark-mode section,
        body.a11y-dark-mode footer,
        body.a11y-dark-mode .card,
        body.a11y-dark-mode .modal-content {
            background-color: #1b1b1b;
            color: #f5f5f5;
        }

        body.a11y-dark-mode p,
        body.a11y-dark-mode li,
        body.a11y-dark-mode label {
            color: #e6e6e6;
        }

        body.a11y-dark-mode h1,
        body.a11y-dark-mode h2,
        body.a11y-dark-mode h3,
        body.a11y-dark-mode h4 {
            color: #e2c47f;
        }


        /* ESCALA DE CINZA */

        body.a11y-grayscale {
            filter: grayscale(100%) !important;
        }


        /* INVERSÃO DE CORES */

        body.a11y-invert {
            filter: invert(100%) hue-rotate(180deg) !important;
        }

        body.a11y-invert img,
        body.a11y-invert video,
        body.a11y-invert iframe {
            filter: invert(100%) hue-rotate(180deg) !important;
        }


        /* PAUSA DE ANIMAÇÕES */

        body.a11y-pause-motion *,
        body.a11y-pause-motion *::before,
        body.a11y-pause-motion *::after {
            animation-play-state: paused !important;
            animation-duration: 0.001ms !important;
            transition-duration: 0.001ms !important;
            scroll-behavior: auto !important;
        }


        /* CURSOR AMPLIADO */

        body.a11y-big-cursor,
        body.a11y-big-cursor * {
            cursor: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'%3E%3Cpath d='M4 2 L4 25 L10 19 L15 29 L19 27 L14 17 L23 17 Z' fill='black' stroke='white' stroke-width='2'/%3E%3C/svg%3E") 4 2, auto !important;
        }


        /* FOCO DO TECLADO */

        body.a11y-keyboard-focus *:focus {
            outline: 3px solid #D1AE62 !important;
            outline-offset: 4px !important;
        }


        /* GUIA E RÉGUA DE LEITURA */

        #a11y-guia-leitura {
            position: fixed;
            z-index: 1040;
            left: 0;
            top: 50%;
            width: 100%;
            height: 3px;
            background: #e4b83f;
            box-shadow: 0 0 0 9999px rgba(0,0,0,.12);
            pointer-events: none;
            display: none;
        }

        #a11y-regua-leitura {
            position: fixed;
            z-index: 1040;
            left: 0;
            top: 50%;
            width: 100%;
            height: 42px;
            background: rgba(228,184,63,.18);
            border-top: 2px solid #D1AE62;
            border-bottom: 2px solid #D1AE62;
            pointer-events: none;
            display: none;
        }


        /* =================================================
           RESPONSIVIDADE
           ALINHAMENTO DOS BOTÕES NO CELULAR
        ================================================= */

        @media (max-width: 576px) {

            #botao-acessibilidade {
                right: auto;
                left: 19px;
                bottom: 100px;
                width: 48px;
                height: 48px;
                font-size: 24px;
            }

            .floating-whatsapp {
                right: 17px;
                bottom: 149px;
            }

            .floating-top-button {
                right: 23px;
                bottom: 87px;
            }

            #painel-acessibilidade {
                right: auto;
                left: 10px;
                bottom: 158px;
                width: calc(100vw - 20px);
                max-height: calc(100vh - 180px);
                padding: 16px;
            }

        }

        @media (prefers-reduced-motion: reduce) {

            #botao-acessibilidade,
            #painel-acessibilidade * {
                transition: none !important;
                animation: none !important;
            }

        }

    `;

    document.head.appendChild(estilos);


    /* =====================================================
       15.3. CRIA O BOTÃO E O PAINEL
    ===================================================== */

    const botaoAcessibilidade = document.createElement("button");

    botaoAcessibilidade.id = "botao-acessibilidade";
    botaoAcessibilidade.type = "button";
    botaoAcessibilidade.innerHTML = '<i class="bi bi-universal-access" aria-hidden="true"></i>';

    botaoAcessibilidade.setAttribute(
        "aria-label",
        "Abrir painel de acessibilidade"
    );

    botaoAcessibilidade.setAttribute(
        "aria-expanded",
        "false"
    );

    botaoAcessibilidade.setAttribute(
        "aria-controls",
        "painel-acessibilidade"
    );


    const painel = document.createElement("aside");

    painel.id = "painel-acessibilidade";
    painel.hidden = true;

    painel.setAttribute("role", "dialog");
    painel.setAttribute("aria-modal", "false");
    painel.setAttribute("aria-labelledby", "a11y-titulo");

    painel.innerHTML = `

        <div class="a11y-cabecalho">

            <h2 id="a11y-titulo">
                Acessibilidade
            </h2>

            <button
                type="button"
                class="a11y-fechar"
                id="a11y-fechar"
                aria-label="Fechar painel"
            >
                ×
            </button>

        </div>

        <p>
            Ajuste a visualização e a leitura da página conforme sua necessidade.
        </p>

        <h3>Leitura e fonte</h3>

        <div class="a11y-tamanho">

            <button type="button" data-font="down">
                A− Diminuir
            </button>

            <button type="button" data-font="normal">
                A Restaurar
            </button>

            <button type="button" data-font="up">
                A+ Aumentar
            </button>

        </div>

        <div class="a11y-grade" style="margin-top: 8px;">

            <button class="a11y-acao" type="button" data-setting="dyslexia">
                Fonte legível
            </button>

            <button class="a11y-acao" type="button" data-setting="letterSpacing">
                Espaço entre letras
            </button>

            <button class="a11y-acao" type="button" data-setting="lineSpacing">
                Espaço entre linhas
            </button>

            <button class="a11y-acao" type="button" data-setting="highlightLinks">
                Destacar links
            </button>

            <button class="a11y-acao" type="button" data-setting="highlightHeadings">
                Destacar títulos
            </button>

        </div>

        <h3>Visualização</h3>

        <div class="a11y-grade">

            <button class="a11y-acao" type="button" data-setting="highContrast">
                Alto contraste
            </button>

            <button class="a11y-acao" type="button" data-setting="darkMode">
                Modo escuro
            </button>

            <button class="a11y-acao" type="button" data-setting="grayscale">
                Escala de cinza
            </button>

            <button class="a11y-acao" type="button" data-setting="invert">
                Inverter cores
            </button>

            <button class="a11y-acao" type="button" data-setting="pauseMotion">
                Pausar animações
            </button>

            <button class="a11y-acao" type="button" data-setting="bigCursor">
                Cursor ampliado
            </button>

            <button class="a11y-acao" type="button" data-setting="keyboardFocus">
                Foco do teclado
            </button>

            <button class="a11y-acao" type="button" data-setting="readingGuide">
                Guia de leitura
            </button>

            <button class="a11y-acao" type="button" data-setting="readingRuler">
                Régua de leitura
            </button>

        </div>

        <h3>Leitura em voz alta</h3>

        <div class="a11y-leitura">

            <button type="button" id="a11y-ler">
                <i class="bi bi-volume-up" aria-hidden="true"></i>
                Ler página
            </button>

            <button type="button" id="a11y-pausar">
                <i class="bi bi-pause-fill" aria-hidden="true"></i>
                Pausar leitura
            </button>

            <button type="button" id="a11y-continuar">
                <i class="bi bi-play-fill" aria-hidden="true"></i>
                Continuar
            </button>

            <button type="button" id="a11y-parar">
                <i class="bi bi-stop-fill" aria-hidden="true"></i>
                Parar leitura
            </button>

        </div>

        <h3>Outros recursos</h3>

        <div class="a11y-leitura">

            <button type="button" id="a11y-vlibras">
                <i class="bi bi-person-raised-hand" aria-hidden="true"></i>
                Ativar VLibras
            </button>

        </div>

        <button
            type="button"
            class="a11y-restaurar"
            id="a11y-restaurar"
        >
            Restaurar configurações
        </button>

    `;

    document.body.appendChild(botaoAcessibilidade);
    document.body.appendChild(painel);


    /* =====================================================
       15.4. CRIA OS RECURSOS DE LEITURA
    ===================================================== */

    guiaLeitura = document.createElement("div");

    guiaLeitura.id = "a11y-guia-leitura";

    guiaLeitura.setAttribute("aria-hidden", "true");

    document.body.appendChild(guiaLeitura);


    reguaLeitura = document.createElement("div");

    reguaLeitura.id = "a11y-regua-leitura";

    reguaLeitura.setAttribute("aria-hidden", "true");

    document.body.appendChild(reguaLeitura);


    /* =====================================================
       15.5. SALVAMENTO DAS CONFIGURAÇÕES
    ===================================================== */

    function salvarConfiguracoes() {

        try {

            localStorage.setItem(
                CHAVE_CONFIGURACOES,
                JSON.stringify(configuracoes)
            );

        } catch (erro) {

            console.warn(
                "Não foi possível salvar as configurações de acessibilidade.",
                erro
            );

        }

    }


    /* =====================================================
       15.6. APLICAÇÃO DAS CONFIGURAÇÕES
    ===================================================== */

    function aplicarConfiguracoes() {

        const corpo = document.body;

        corpo.classList.remove(
            "a11y-font-large",
            "a11y-font-larger",
            "a11y-dyslexia-font",
            "a11y-letter-spacing",
            "a11y-line-spacing",
            "a11y-highlight-links",
            "a11y-highlight-headings",
            "a11y-high-contrast",
            "a11y-dark-mode",
            "a11y-grayscale",
            "a11y-invert",
            "a11y-pause-motion",
            "a11y-big-cursor",
            "a11y-keyboard-focus"
        );

        if (configuracoes.fontScale === 1.12) {
            corpo.classList.add("a11y-font-large");
        }

        if (configuracoes.fontScale === 1.25) {
            corpo.classList.add("a11y-font-larger");
        }

        const classes = {
            dyslexia: "a11y-dyslexia-font",
            letterSpacing: "a11y-letter-spacing",
            lineSpacing: "a11y-line-spacing",
            highlightLinks: "a11y-highlight-links",
            highlightHeadings: "a11y-highlight-headings",
            highContrast: "a11y-high-contrast",
            darkMode: "a11y-dark-mode",
            grayscale: "a11y-grayscale",
            invert: "a11y-invert",
            pauseMotion: "a11y-pause-motion",
            bigCursor: "a11y-big-cursor",
            keyboardFocus: "a11y-keyboard-focus"
        };

        Object.entries(classes).forEach(([configuracao, classe]) => {

            corpo.classList.toggle(
                classe,
                Boolean(configuracoes[configuracao])
            );

        });

        // Evita combinar filtros visuais incompatíveis.
        if (configuracoes.highContrast) {
            corpo.classList.remove("a11y-dark-mode");
        }

        if (configuracoes.grayscale) {
            corpo.classList.remove("a11y-invert");
        }

        if (configuracoes.invert) {
            corpo.classList.remove("a11y-grayscale");
        }

        // Atualiza o estado dos botões.
        painel.querySelectorAll("[data-setting]").forEach(botao => {

            const nome = botao.dataset.setting;

            const ativo = Boolean(configuracoes[nome]);

            botao.setAttribute("aria-pressed", String(ativo));

        });

        // Atualiza o carrossel.
        window.__a11yMotionPaused = Boolean(configuracoes.pauseMotion);

        window.dispatchEvent(
            new CustomEvent("a11y:motionchange", {
                detail: {
                    paused: Boolean(configuracoes.pauseMotion)
                }
            })
        );

        // Atualiza guia e régua.
        atualizarRecursosLeitura();

    }


    /* =====================================================
       15.7. CONTROLE DO GUIA E DA RÉGUA
    ===================================================== */

    function atualizarRecursosLeitura() {

        if (configuracoes.readingGuide) {

            guiaLeitura.style.display = "block";

        } else {

            guiaLeitura.style.display = "none";

        }

        if (configuracoes.readingRuler) {

            reguaLeitura.style.display = "block";

        } else {

            reguaLeitura.style.display = "none";

        }

    }


    document.addEventListener("pointermove", evento => {

        const posicao = `${evento.clientY}px`;

        guiaLeitura.style.top = posicao;
        reguaLeitura.style.top = `${evento.clientY - 21}px`;

    });


    /* =====================================================
       15.8. ABRIR E FECHAR O PAINEL
    ===================================================== */

    function abrirPainel() {

        painel.hidden = false;

        botaoAcessibilidade.setAttribute(
            "aria-expanded",
            "true"
        );

        document.querySelector("#a11y-fechar").focus();

    }


    function fecharPainel() {

        painel.hidden = true;

        botaoAcessibilidade.setAttribute(
            "aria-expanded",
            "false"
        );

        botaoAcessibilidade.focus();

    }


    botaoAcessibilidade.addEventListener("click", () => {

        if (painel.hidden) {
            abrirPainel();
        } else {
            fecharPainel();
        }

    });


    document.querySelector("#a11y-fechar").addEventListener(
        "click",
        fecharPainel
    );


    document.addEventListener("keydown", evento => {

        // Atalho Alt + A.
        if (
            evento.altKey &&
            evento.key.toLowerCase() === "a"
        ) {

            evento.preventDefault();

            if (painel.hidden) {
                abrirPainel();
            } else {
                fecharPainel();
            }

        }

        // Tecla Escape fecha o painel.
        if (
            evento.key === "Escape" &&
            !painel.hidden
        ) {

            fecharPainel();

        }

    });


    document.addEventListener("click", evento => {

        if (
            !painel.hidden &&
            !painel.contains(evento.target) &&
            !botaoAcessibilidade.contains(evento.target)
        ) {

            painel.hidden = true;

            botaoAcessibilidade.setAttribute(
                "aria-expanded",
                "false"
            );

        }

    });


    /* =====================================================
       15.9. AJUSTE DO TAMANHO DA FONTE
    ===================================================== */

    painel.querySelectorAll("[data-font]").forEach(botao => {

        botao.addEventListener("click", () => {

            const acao = botao.dataset.font;

            if (acao === "down") {

                configuracoes.fontScale = 1;

            }

            if (acao === "normal") {

                configuracoes.fontScale = 1;

            }

            if (acao === "up") {

                if (configuracoes.fontScale === 1) {
                    configuracoes.fontScale = 1.12;
                } else {
                    configuracoes.fontScale = 1.25;
                }

            }

            aplicarConfiguracoes();
            salvarConfiguracoes();

        });

    });


    /* =====================================================
       15.10. BOTÕES DE CONFIGURAÇÕES
    ===================================================== */

    painel.querySelectorAll("[data-setting]").forEach(botao => {

        botao.addEventListener("click", () => {

            const nome = botao.dataset.setting;

            if (!(nome in configuracoes)) {
                return;
            }

            configuracoes[nome] = !configuracoes[nome];

            // Guia e régua não ficam ativos simultaneamente.
            if (nome === "readingGuide" && configuracoes.readingGuide) {
                configuracoes.readingRuler = false;
            }

            if (nome === "readingRuler" && configuracoes.readingRuler) {
                configuracoes.readingGuide = false;
            }

            // Alto contraste e modo escuro são modos alternativos.
            if (nome === "highContrast" && configuracoes.highContrast) {
                configuracoes.darkMode = false;
            }

            if (nome === "darkMode" && configuracoes.darkMode) {
                configuracoes.highContrast = false;
            }

            // Escala de cinza e inversão de cores são alternativas.
            if (nome === "grayscale" && configuracoes.grayscale) {
                configuracoes.invert = false;
            }

            if (nome === "invert" && configuracoes.invert) {
                configuracoes.grayscale = false;
            }

            aplicarConfiguracoes();
            salvarConfiguracoes();

        });

    });


    /* =====================================================
       15.11. LEITURA EM VOZ ALTA
    ===================================================== */

    function obterTextoParaLeitura() {

        const textoSelecionado = window.getSelection().toString().trim();

        if (textoSelecionado.length > 0) {
            return textoSelecionado;
        }

        const elementos = [
            document.querySelector("main"),
            document.querySelector("#inicio"),
            document.querySelector("#diferenciais"),
            document.querySelector("#servicos"),
            document.querySelector("#quem-somos"),
            document.querySelector("#catalogo-produtos"),
            document.querySelector("#orientacao"),
            document.querySelector("#contato")
        ].filter(Boolean);

        const texto = elementos
            .map(elemento => elemento.innerText)
            .join(". ");

        return texto
            .replace(/\s+/g, " ")
            .trim();

    }


    function iniciarLeitura() {

        if (!("speechSynthesis" in window)) {

            alert(
                "A leitura em voz alta não está disponível neste navegador."
            );

            return;

        }

        window.speechSynthesis.cancel();

        const texto = obterTextoParaLeitura();

        if (!texto) {

            alert("Não foi encontrado conteúdo para leitura.");

            return;

        }

        const fala = new SpeechSynthesisUtterance(texto);

        fala.lang = "pt-BR";
        fala.rate = 0.95;
        fala.pitch = 1;
        fala.volume = 1;

        fala.onstart = () => {
            leituraAtiva = true;
        };

        fala.onend = () => {
            leituraAtiva = false;
        };

        fala.onerror = () => {
            leituraAtiva = false;
        };

        window.speechSynthesis.speak(fala);

    }


    document.querySelector("#a11y-ler").addEventListener(
        "click",
        iniciarLeitura
    );


    document.querySelector("#a11y-pausar").addEventListener(
        "click",
        () => {

            if (
                "speechSynthesis" in window &&
                window.speechSynthesis.speaking
            ) {

                window.speechSynthesis.pause();

            }

        }
    );


    document.querySelector("#a11y-continuar").addEventListener(
        "click",
        () => {

            if (
                "speechSynthesis" in window &&
                window.speechSynthesis.paused
            ) {

                window.speechSynthesis.resume();

            }

        }
    );


    document.querySelector("#a11y-parar").addEventListener(
        "click",
        () => {

            if ("speechSynthesis" in window) {

                window.speechSynthesis.cancel();

                leituraAtiva = false;

            }

        }
    );


    /* =====================================================
       15.12. INTEGRAÇÃO COM O VLIBRAS
    ===================================================== */

    let vlibrasCarregado = false;

    document.querySelector("#a11y-vlibras").addEventListener(
        "click",
        () => {

            if (vlibrasCarregado) {

                const widget = document.querySelector("[vw]");

                if (widget) {
                    widget.style.display = "";
                }

                return;

            }

            // Estrutura oficial do widget VLibras.
            const containerVLibras = document.createElement("div");

            containerVLibras.setAttribute("vw", "");
            containerVLibras.className = "enabled";

            containerVLibras.innerHTML = `

                <div vw-access-button class="active"></div>

                <div vw-plugin-wrapper>
                    <div class="vw-plugin-top-wrapper"></div>
                </div>

            `;

            document.body.appendChild(containerVLibras);

            const scriptVLibras = document.createElement("script");

            scriptVLibras.src =
                "https://vlibras.gov.br/app/vlibras-plugin.js";

            scriptVLibras.onload = () => {

                if (window.VLibras && window.VLibras.Widget) {

                    new window.VLibras.Widget(
                        "https://vlibras.gov.br/app"
                    );

                    vlibrasCarregado = true;

                }

            };

            scriptVLibras.onerror = () => {

                alert(
                    "Não foi possível carregar o VLibras. Verifique sua conexão com a internet."
                );

            };

            document.body.appendChild(scriptVLibras);

        }
    );


    /* =====================================================
       15.13. RESTAURAR CONFIGURAÇÕES
    ===================================================== */

    document.querySelector("#a11y-restaurar").addEventListener(
        "click",
        () => {

            configuracoes = {
                ...configuracoesPadrao
            };

            if ("speechSynthesis" in window) {
                window.speechSynthesis.cancel();
            }

            aplicarConfiguracoes();

            salvarConfiguracoes();

        }
    );


    /* =====================================================
       15.14. APLICA CONFIGURAÇÕES SALVAS AO CARREGAR
    ===================================================== */

    aplicarConfiguracoes();

})();