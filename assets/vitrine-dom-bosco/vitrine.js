/* =========================================================
   FARMÁCIA HOMEOPÁTICA DOM BOSCO — VITRINE INDEPENDENTE
   Não altera o catálogo, os modais ou os scripts existentes.
========================================================= */
(() => {
  'use strict';

  if (window.__dbVitrineInicializada) return;
  window.__dbVitrineInicializada = true;

  const scriptAtual = document.currentScript;
  const pastaModulo = scriptAtual ? scriptAtual.src : new URL('./vitrine.js', location.href).href;
  const CATALOGO_URL = new URL('./catalogo-vitrine.json', pastaModulo).href;
  const WHATSAPP = '5561982893760';
  const STORAGE_KEY = 'db-vitrine-ja-exibida';
  const DESTAQUES_POR_MARCA = 6;

  const raiz = document.createElement('div');
  raiz.id = 'db-vitrine-root';
  raiz.innerHTML = `
    <div class="db-vitrine-overlay" id="dbVitrineOverlay" aria-hidden="true">
      <section class="db-vitrine-window" role="dialog" aria-modal="true" aria-labelledby="dbVitrineTitle">
        <header class="db-vitrine-hero">
          <div class="db-vitrine-brand">
            <p class="db-vitrine-eyebrow">Farmácia Homeopática Dom Bosco</p>
            <h2 id="dbVitrineTitle">Natureza, cuidado e tradição.</h2>
            <p>Explore nossa seleção de produtos e consulte nossa equipe para receber orientações.</p>
          </div>
          <button class="db-vitrine-close" type="button" aria-label="Fechar vitrine">×</button>
        </header>
        <div class="db-vitrine-toolbar" id="dbVitrineToolbar" hidden>
          <label class="db-vitrine-search-wrap"><span class="db-vitrine-sr-only">Buscar produto</span><input id="dbVitrineSearch" type="search" placeholder="Buscar produto pelo nome..."></label>
          <label><span class="db-vitrine-sr-only">Filtrar por marca</span><select id="dbVitrineBrand"><option value="">Todas as marcas</option><option value="Almeida Prado">Almeida Prado</option><option value="LinhoLEV">LinhoLEV</option></select></label>
          <label><span class="db-vitrine-sr-only">Filtrar por categoria</span><select id="dbVitrineCategory"><option value="">Todas as categorias</option></select></label>
        </div>
        <main class="db-vitrine-content">
          <section class="db-vitrine-welcome" id="dbVitrineWelcome">
            <div><span class="db-vitrine-kicker">Conheça nossos produtos</span><h3>Uma seleção para você explorar.</h3><p>Veja alguns destaques ou acesse o catálogo completo para pesquisar por marca e categoria.</p></div>
            <button type="button" class="db-vitrine-primary" id="dbVitrineSeeAll">Ver todos os produtos <span aria-hidden="true">→</span></button>
          </section>
          <div class="db-vitrine-intro"><h3 id="dbVitrineSectionTitle">Produtos em destaque</h3><span class="db-vitrine-count" id="dbVitrineCount" aria-live="polite"></span></div>
          <div class="db-vitrine-grid" id="dbVitrineGrid"><p class="db-vitrine-empty">Carregando produtos...</p></div>
          <div class="db-vitrine-backrow" id="dbVitrineBackRow" hidden><button type="button" id="dbVitrineBack">Voltar aos destaques</button></div>
        </main>
        <footer class="db-vitrine-footer"><span>Consulte nossa equipe para informações sobre os produtos.</span><span>Esta vitrine não apresenta preços.</span></footer>
        <div class="db-vitrine-detail-panel" id="dbVitrineDetail" aria-hidden="true">
          <article class="db-vitrine-detailbox" role="dialog" aria-modal="true" aria-labelledby="dbVitrineDetailName">
            <span class="db-vitrine-tag" id="dbVitrineDetailBrand"></span>
            <h3 id="dbVitrineDetailName"></h3>
            <p class="db-vitrine-detail-meta" id="dbVitrineDetailMeta"></p>
            <p>Para confirmar a disponibilidade e obter informações sobre este produto, entre em contato com nossa equipe.</p>
            <div class="db-vitrine-detail-actions"><a id="dbVitrineWhatsApp" target="_blank" rel="noopener noreferrer">Consultar pelo WhatsApp</a><button type="button" id="dbVitrineDetailClose">Voltar ao catálogo</button></div>
          </article>
        </div>
        <div class="db-vitrine-lightbox" id="dbVitrineLightbox" aria-hidden="true">
          <button class="db-vitrine-lightbox-close" id="dbVitrineLightboxClose" type="button" aria-label="Fechar imagem ampliada">×</button>
          <img id="dbVitrineLightboxImage" src="" alt="">
        </div>
      </section>
    </div>
    <button class="db-vitrine-reopen" id="dbVitrineReopen" type="button" aria-label="Abrir vitrine de produtos">
      <span class="db-vitrine-reopen-icon" aria-hidden="true">✿</span>
      <span class="db-vitrine-reopen-copy"><strong>NOSSA VITRINE</strong><small>Descubra nossos produtos</small></span>
      <span class="db-vitrine-reopen-arrow" aria-hidden="true">↗</span>
    </button>`;
  document.body.appendChild(raiz);

  const $ = seletor => raiz.querySelector(seletor.startsWith("#") || seletor.startsWith(".") ? seletor : `#${seletor}`);
  const overlay = $('dbVitrineOverlay');
  const grid = $('dbVitrineGrid');
  let produtos = [];
  let mostrandoTodos = false;
  let ultimoFoco = null;
  let ultimoAcionadorDetalhe = null;
  let ultimaImagemAcionada = null;

  function abrirVitrine() {
    ultimoFoco = document.activeElement;
    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');
    $('dbVitrineReopen').classList.remove('is-visible');
    document.body.classList.add('db-vitrine-aberta');
    if (!$("dbVitrineToolbar").hidden) $("dbVitrineSearch").focus({ preventScroll: true });
  }

  function fecharVitrine() {
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
    $('dbVitrineDetail').classList.remove('is-open');
    $('dbVitrineDetail').setAttribute('aria-hidden', 'true');
    $('dbVitrineReopen').classList.add('is-visible');
    document.body.classList.remove('db-vitrine-aberta');
    try { localStorage.setItem(STORAGE_KEY, '1'); } catch (_) {}
    if (ultimoFoco && typeof ultimoFoco.focus === 'function') ultimoFoco.focus({ preventScroll: true });
  }

  function abrirDetalhe(produto, acionador) {
    ultimoAcionadorDetalhe = acionador || null;
    $('dbVitrineDetailBrand').textContent = [produto.brand, produto.category || produto.line].filter(Boolean).join(' • ');
    $('dbVitrineDetailName').textContent = produto.name;
    $('dbVitrineDetailMeta').textContent = [produto.presentation, produto.product_code ? `Código ${produto.product_code}` : ''].filter(Boolean).join(' • ') || 'Consulte a equipe para confirmar a apresentação disponível.';
    const mensagem = `Olá! Gostaria de obter informações sobre o produto ${produto.name}${produto.brand ? ` (${produto.brand})` : ''}.`;
    $('dbVitrineWhatsApp').href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensagem)}`;
    $('dbVitrineDetail').classList.add('is-open');
    $('dbVitrineDetail').setAttribute('aria-hidden', 'false');
    $('dbVitrineDetailClose').focus();
  }

  function fecharDetalhe() {
    $('dbVitrineDetail').classList.remove('is-open');
    $('dbVitrineDetail').setAttribute('aria-hidden', 'true');
    if (ultimoAcionadorDetalhe && typeof ultimoAcionadorDetalhe.focus === 'function') {
      ultimoAcionadorDetalhe.focus({ preventScroll: true });
    }
  }

  function ampliarImagem(imagem) {
    if (!imagem || !imagem.src) return;
    ultimaImagemAcionada = imagem;
    $('dbVitrineLightboxImage').src = imagem.src;
    $('dbVitrineLightboxImage').alt = imagem.alt || 'Imagem ampliada do produto';
    $('dbVitrineLightbox').classList.add('is-open');
    $('dbVitrineLightbox').setAttribute('aria-hidden', 'false');
    $('dbVitrineLightboxClose').focus({ preventScroll: true });
  }

  function fecharImagemAmpliada() {
    $('dbVitrineLightbox').classList.remove('is-open');
    $('dbVitrineLightbox').setAttribute('aria-hidden', 'true');
    $('dbVitrineLightboxImage').removeAttribute('src');
    if (ultimaImagemAcionada && typeof ultimaImagemAcionada.focus === 'function') {
      ultimaImagemAcionada.focus({ preventScroll: true });
    }
  }

  function criarCartao(produto) {
    const card = document.createElement('article');
    card.className = 'db-vitrine-card';
    let arte = null;
    if (produto.image) {
      arte = document.createElement('div');
      arte.className = 'db-vitrine-art';
      const foto = document.createElement('img');
      foto.src = produto.image;
      foto.alt = `Fotografia de ${produto.name}`;
      foto.loading = 'lazy';
      foto.decoding = 'async';
      foto.tabIndex = 0;
      foto.setAttribute('role', 'button');
      foto.setAttribute('aria-label', `Ampliar imagem de ${produto.name}`);
      foto.addEventListener('error', () => arte.remove(), { once: true });
      arte.append(foto);
    }
    const corpo = document.createElement('div');
    corpo.className = 'db-vitrine-cardbody';
    const marca = document.createElement('span');
    marca.className = 'db-vitrine-tag';
    marca.textContent = [produto.brand, produto.category || produto.line].filter(Boolean).join(' • ');
    const nome = document.createElement('h4');
    nome.textContent = produto.name;
    const apresentacao = document.createElement('p');
    apresentacao.className = 'db-vitrine-meta';
    apresentacao.textContent = produto.presentation || 'Consulte a apresentação disponível';
    const acao = document.createElement('button');
    acao.type = 'button';
    acao.className = 'db-vitrine-card-action';
    acao.textContent = 'Ver informações';
    acao.addEventListener('click', evento => abrirDetalhe(produto, evento.currentTarget));
    corpo.append(marca, nome, apresentacao, acao);
    if (arte) card.append(arte);
    card.append(corpo);
    return card;
  }

  function produtosFiltrados() {
    const termo = $('dbVitrineSearch').value.trim().toLocaleLowerCase('pt-BR');
    const marca = $('dbVitrineBrand').value;
    const categoria = $('dbVitrineCategory').value;
    return produtos.filter(p => {
      const texto = [p.name, p.brand, p.category, p.line, p.presentation, p.product_code].filter(Boolean).join(' ').toLocaleLowerCase('pt-BR');
      return (!marca || p.brand === marca) && (!categoria || (p.category || p.line) === categoria) && (!termo || texto.includes(termo));
    });
  }

  function renderizar() {
    const filtrados = produtosFiltrados();
    const usandoFiltros = Boolean($('dbVitrineSearch').value.trim() || $('dbVitrineBrand').value || $('dbVitrineCategory').value);
    const lista = (!mostrandoTodos && !usandoFiltros)
      ? ['Almeida Prado', 'LinhoLEV'].flatMap(marca => filtrados.filter(p => p.brand === marca).slice(0, DESTAQUES_POR_MARCA))
      : filtrados;
    $('dbVitrineCount').textContent = `${lista.length} de ${filtrados.length} produto(s)`;
    $('dbVitrineSectionTitle').textContent = usandoFiltros || mostrandoTodos ? 'Catálogo de produtos' : 'Produtos em destaque';
    grid.replaceChildren();
    if (!lista.length) {
      const vazio = document.createElement('p');
      vazio.className = 'db-vitrine-empty';
      vazio.textContent = 'Nenhum produto encontrado. Experimente outro termo ou filtro.';
      grid.append(vazio);
    } else {
      const fragmento = document.createDocumentFragment();
      lista.forEach(p => fragmento.append(criarCartao(p)));
      grid.append(fragmento);
    }
    $('dbVitrineWelcome').hidden = mostrandoTodos || usandoFiltros;
    $('dbVitrineToolbar').hidden = !(mostrandoTodos || usandoFiltros);
    $('dbVitrineBackRow').hidden = !(mostrandoTodos || usandoFiltros);
  }

  function preencherCategorias() {
    const select = $('dbVitrineCategory');
    const categorias = [...new Set(produtos.map(p => p.category || p.line).filter(Boolean))].sort((a,b) => a.localeCompare(b, 'pt-BR'));
    categorias.forEach(categoria => {
      const option = document.createElement('option');
      option.value = categoria;
      option.textContent = categoria;
      select.append(option);
    });
  }

  function voltarDestaques() {
    mostrandoTodos = false;
    $('dbVitrineSearch').value = '';
    $('dbVitrineBrand').value = '';
    $('dbVitrineCategory').value = '';
    renderizar();
  }

  grid.addEventListener('click', evento => {
    const imagem = evento.target.closest('.db-vitrine-art img');
    if (imagem) ampliarImagem(imagem);
  });
  grid.addEventListener('keydown', evento => {
    const imagem = evento.target.closest('.db-vitrine-art img');
    if (imagem && (evento.key === 'Enter' || evento.key === ' ')) {
      evento.preventDefault();
      ampliarImagem(imagem);
    }
  });
  $('dbVitrineLightboxClose').addEventListener('click', fecharImagemAmpliada);
  $('dbVitrineLightbox').addEventListener('click', evento => {
    if (evento.target === $('dbVitrineLightbox')) fecharImagemAmpliada();
  });
  $('.db-vitrine-close').addEventListener('click', fecharVitrine);
  $('dbVitrineReopen').addEventListener('click', abrirVitrine);
  $('dbVitrineSeeAll').addEventListener('click', () => { mostrandoTodos = true; renderizar(); $('dbVitrineSearch').focus(); });
  $('dbVitrineBack').addEventListener('click', voltarDestaques);
  $('dbVitrineDetailClose').addEventListener('click', fecharDetalhe);
  ['dbVitrineSearch','dbVitrineBrand','dbVitrineCategory'].forEach(id => $(id).addEventListener(id === 'dbVitrineSearch' ? 'input' : 'change', () => { mostrandoTodos = true; renderizar(); }));
  overlay.addEventListener('click', evento => { if (evento.target === overlay) fecharVitrine(); });
  document.addEventListener('keydown', evento => {
    if (!overlay.classList.contains('is-open')) return;

    if (evento.key === 'Escape') {
      if ($('dbVitrineLightbox').classList.contains('is-open')) fecharImagemAmpliada();
      else if ($('dbVitrineDetail').classList.contains('is-open')) fecharDetalhe();
      else fecharVitrine();
      return;
    }

    if (evento.key !== 'Tab') return;
    const imagemAmpliada = $('dbVitrineLightbox').classList.contains('is-open');
    const detalheAberto = $('dbVitrineDetail').classList.contains('is-open');
    // Com a imagem ampliada, os controles da vitrine continuam disponíveis.
    // Por isso, o foco percorre a janela inteira, e não apenas o botão de fechar.
    const areaFoco = imagemAmpliada
      ? $('.db-vitrine-window')
      : detalheAberto
        ? $('dbVitrineDetail').querySelector('.db-vitrine-detailbox')
        : $('.db-vitrine-window');
    const focaveis = [...areaFoco.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])')]
      .filter(elemento => elemento.getClientRects().length > 0);
    if (!focaveis.length) {
      evento.preventDefault();
      return;
    }
    const primeiro = focaveis[0];
    const ultimo = focaveis[focaveis.length - 1];
    if (evento.shiftKey && document.activeElement === primeiro) {
      evento.preventDefault();
      ultimo.focus();
    } else if (!evento.shiftKey && document.activeElement === ultimo) {
      evento.preventDefault();
      primeiro.focus();
    }
  });

  fetch(CATALOGO_URL)
    .then(resposta => { if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`); return resposta.json(); })
    .then(dados => {
      if (!Array.isArray(dados)) throw new Error('Formato do catálogo inválido.');
      produtos = dados;
      preencherCategorias();
      renderizar();
    })
    .catch(erro => {
      console.error('[Vitrine Dom Bosco]', erro);
      grid.innerHTML = '<p class="db-vitrine-empty">Não foi possível carregar os produtos. Confira os arquivos do módulo e tente novamente.</p>';
      $('dbVitrineCount').textContent = '';
    });

  let jaFechada = false;
  try { jaFechada = localStorage.getItem(STORAGE_KEY) === '1'; } catch (_) {}
  if (jaFechada) $('dbVitrineReopen').classList.add('is-visible');
  else abrirVitrine();
})();