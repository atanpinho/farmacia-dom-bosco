/* =========================================
   1. ELEMENTOS DA PÁGINA
========================================= */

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


/* =========================================
   2. VERIFICAÇÃO E INICIALIZAÇÃO
========================================= */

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


    /* =========================================
       3. NORMALIZAÇÃO DA PESQUISA
    ========================================= */

    function normalizarTexto(texto) {

        return texto
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLocaleLowerCase("pt-BR")
            .trim();

    }


    /* =========================================
       4. CONTROLE DAS JANELAS
    ========================================= */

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

        // Aguarda o fechamento do catálogo para abrir o produto.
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


    /* =========================================
       5. CONTROLE DA EXIBIÇÃO
    ========================================= */

    function ocultarResultados() {

        secaoCatalogo.classList.remove("has-results");

        listaProdutos.replaceChildren();

        statusCatalogo.textContent = "";

    }


    function mostrarResultados() {

        secaoCatalogo.classList.add("has-results");

    }


    /* =========================================
       6. NAVEGAÇÃO ALFABÉTICA
    ========================================= */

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

                // Limpa a busca do catálogo.
                if (campoBuscaCatalogo) {
                    campoBuscaCatalogo.value = "";
                }

                // Limpa a busca da página inicial.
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


    /* =========================================
       7. EXIBIÇÃO DOS PRODUTOS
    ========================================= */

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


    /* =========================================
       8. FILTRO DO CATÁLOGO
    ========================================= */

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


    /* =========================================
       9. BUSCA DENTRO DO CATÁLOGO
    ========================================= */

    if (campoBuscaCatalogo) {

        campoBuscaCatalogo.addEventListener("input", () => {

            termoAtual = campoBuscaCatalogo.value.trim();

            // Ao pesquisar, remove o filtro por letra.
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


    /* =========================================
       10. BUSCA NA PÁGINA INICIAL
    ========================================= */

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

            // Prepara a busca dentro do catálogo.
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


    /* =========================================
       11. ESTADO INICIAL
    ========================================= */

    criarNavegacaoAlfabeto();

    ocultarResultados();


    /* =========================================
       12. LIMPEZA AO FECHAR O CATÁLOGO
    ========================================= */

    catalogoModalElemento.addEventListener(
        "hidden.bs.modal",
        () => {

            // Se o catálogo fechou para abrir um produto,
            // preserva a busca e os resultados.
            if (abrindoProduto) {

                abrindoProduto = false;

                return;

            }

            // Se o cliente fechou o catálogo normalmente,
            // limpa a pesquisa e os resultados.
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


/* =========================================
   13. BOTÃO FLUTUANTE VOLTAR AO TOPO
========================================= */

const botaoVoltarTopo = document.querySelector("#botao-voltar-topo");

if (botaoVoltarTopo) {

    function atualizarBotaoTopo() {

        if (window.scrollY > 400) {
            botaoVoltarTopo.classList.add("is-visible");
        } else {
            botaoVoltarTopo.classList.remove("is-visible");
        }

    }

    // Acompanha a rolagem da página.
    window.addEventListener("scroll", atualizarBotaoTopo, {
        passive: true
    });

    // Retorna suavemente ao início.
    botaoVoltarTopo.addEventListener("click", function () {

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    });

    // Verifica a posição inicial da página.
    atualizarBotaoTopo();

}


/* =========================================
   14. CARROSSEL DE PRODUTOS DA PÁGINA INICIAL
========================================= */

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

    // Confere se todos os elementos necessários existem.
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

    // Mostra a imagem escolhida e atualiza os indicadores.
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

    // Avança para a próxima imagem.
    function proximoSlide() {

        mostrarSlide(indiceAtual + 1);

    }

    // Retorna para a imagem anterior.
    function slideAnterior() {

        mostrarSlide(indiceAtual - 1);

    }

    // Interrompe a troca automática.
    function pararCarrossel() {

        if (intervaloCarrossel !== null) {

            clearInterval(intervaloCarrossel);

            intervaloCarrossel = null;

        }

    }

    // Inicia a troca automática.
    function iniciarCarrossel() {

        pararCarrossel();

        if (
            prefereMovimentoReduzido.matches ||
            document.hidden
        ) {
            return;
        }

        intervaloCarrossel = setInterval(
            proximoSlide,
            tempoTroca
        );

    }

    // Botão de imagem anterior.
    botaoAnterior.addEventListener("click", () => {

        slideAnterior();

        iniciarCarrossel();

    });

    // Botão de próxima imagem.
    botaoProximo.addEventListener("click", () => {

        proximoSlide();

        iniciarCarrossel();

    });

    // Indicadores permitem escolher diretamente uma imagem.
    indicadores.forEach((indicador, indice) => {

        indicador.addEventListener("click", () => {

            mostrarSlide(indice);

            iniciarCarrossel();

        });

    });

    // Pausa quando o ponteiro está sobre o carrossel.
    carrossel.addEventListener("mouseenter", pararCarrossel);

    carrossel.addEventListener("mouseleave", iniciarCarrossel);

    // Pausa quando o usuário navega pelos controles com teclado.
    carrossel.addEventListener("focusin", pararCarrossel);

    carrossel.addEventListener("focusout", evento => {

        if (!carrossel.contains(evento.relatedTarget)) {
            iniciarCarrossel();
        }

    });

    // Pausa quando a aba do navegador fica oculta.
    document.addEventListener("visibilitychange", () => {

        if (document.hidden) {
            pararCarrossel();
        } else {
            iniciarCarrossel();
        }

    });

    // Respeita alterações na preferência de movimento do sistema.
    prefereMovimentoReduzido.addEventListener("change", iniciarCarrossel);

    // Inicia o carrossel.
    iniciarCarrossel();

})();