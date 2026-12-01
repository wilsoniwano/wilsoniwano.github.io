/* Protótipo · Sacola para presente no carrinho (mobile)
 *
 * Fluxo: Instruções → Carrinho → (link "Adicionar sacola para presente") → Modal
 *        → "Adicionar ao carrinho" → Carrinho com a sacola (última tela, nada funciona).
 *        No carrinho inicial, "Continuar" leva para a tela de fim (participante seguiu sem a sacola).
 *
 * Para quem modera: os eventos do teste ficam em window.prototipoEventos (e no console).
 */
(function () {
  'use strict';

  /* ---------------------------------------------------------------- */
  /* Configuração                                                      */
  /* ---------------------------------------------------------------- */

  // Ao escolher um tamanho, a galeria vai para a primeira foto daquele tamanho.
  // Mude para false se quiser a galeria independente da seleção.
  var SINCRONIZAR_GALERIA_COM_TAMANHO = true;

  var GALERIA = [
    { src: 'assets/galeria/6.webp', alt: 'Sacola tamanho G', tamanho: 'G' },
    { src: 'assets/galeria/2.webp', alt: 'Sacola G ao lado de uma caixa de tênis', tamanho: 'G' },
    { src: 'assets/galeria/5.webp', alt: 'Sacola G: 38 cm de altura, 43 cm de largura e 15 cm de profundidade', tamanho: 'G' },
    { src: 'assets/galeria/8.webp', alt: 'Sacola tamanho M', tamanho: 'M' },
    { src: 'assets/galeria/3.webp', alt: 'Sacola M ao lado de uma camiseta dobrada', tamanho: 'M' },
    { src: 'assets/galeria/7.webp', alt: 'Sacola M: 34 cm de altura, 35 cm de largura e 15 cm de profundidade', tamanho: 'M' },
    { src: 'assets/galeria/10.webp', alt: 'Sacola tamanho P', tamanho: 'P' },
    { src: 'assets/galeria/4.webp', alt: 'Sacola P ao lado de um boné', tamanho: 'P' },
    { src: 'assets/galeria/9.webp', alt: 'Sacola P: 27 cm de altura, 29 cm de largura e 12 cm de profundidade', tamanho: 'P' },
    { src: 'assets/galeria/1.webp', alt: 'Sacolas P, M e G lado a lado com boné, camiseta e caixa de tênis', tamanho: null }
  ];

  var TAMANHOS = [
    {
      id: 'G',
      nome: 'Sacola G',
      preco: 'R$ 10,99',
      descricao: 'Perfeita para 1 calçado, 1 bola, 1 mochila ou para vários itens menores. Medidas: 38 (A) × 43 (L) × 15 (P) cm. Material: Papel Offset 240 g.'
    },
    {
      id: 'M',
      nome: 'Sacola M',
      preco: 'R$ 10,99',
      descricao: 'Perfeita para 1 calça, 2 camisetas, 1 camiseta e 1 shorts, 1 moletom. Medidas: 34 (A) × 35 (L) × 15 (P) cm. Material: Papel Offset 240 g.'
    },
    {
      id: 'P',
      nome: 'Sacola P',
      preco: 'R$ 10,99',
      descricao: 'Perfeita para até 3 pares de meia, 1 camiseta, 1 boné ou vários acessórios menores. Medidas: 27 (A) × 29 (L) × 12 (P) cm. Material: Papel Offset 240 g.'
    }
  ];

  /* ---------------------------------------------------------------- */
  /* Registro de eventos (para a moderação)                            */
  /* ---------------------------------------------------------------- */
  var inicio = null;
  var eventos = [];
  window.prototipoEventos = eventos;

  function registrar(nome, dados) {
    var agora = Date.now();
    if (nome === 'inicio') inicio = agora;
    var evento = { evento: nome, segundos: inicio ? Math.round((agora - inicio) / 100) / 10 : 0 };
    if (dados) evento.dados = dados;
    eventos.push(evento);
    console.info('[protótipo]', evento.segundos + 's', nome, dados || '');
  }

  /* ---------------------------------------------------------------- */
  /* Helpers                                                           */
  /* ---------------------------------------------------------------- */
  var $ = function (sel, raiz) { return (raiz || document).querySelector(sel); };

  function mostrarTela(nome) {
    document.querySelectorAll('[data-tela]').forEach(function (tela) {
      tela.hidden = tela.getAttribute('data-tela') !== nome;
    });
    window.scrollTo(0, 0);
  }

  /* ---------------------------------------------------------------- */
  /* Carrinho                                                          */
  /* ---------------------------------------------------------------- */
  function htmlLinkSacola(ativo) {
    var conteudo =
      '<img src="assets/icon-gift.svg" width="18" height="18" alt="" />' +
      '<span>Adicionar sacola para presente</span>';
    return ativo
      ? '<button type="button" class="link-sacola" data-acao="abrir-modal">' + conteudo + '</button>'
      : '<div class="link-sacola link-sacola--inerte">' + conteudo + '</div>';
  }

  function htmlQuantidade() {
    return (
      '<div class="quantidade">' +
        '<span class="quantidade__botao"><img src="assets/icon-lixeira.svg" width="20" height="20" alt="" /></span>' +
        '<span>1</span>' +
        '<span class="quantidade__botao"><img src="assets/icon-mais.svg" width="20" height="20" alt="" /></span>' +
      '</div>'
    );
  }

  var PRODUTOS = {
    tenis: {
      imagem: 'assets/produto-tenis.jpg',
      nome: 'Tênis Nike Air VaporMax 2023 Flyknit Masculino',
      cor: 'Preto/Branco',
      tamanho: '42',
      precos:
        '<p class="item__preco">R$ 1.299,99</p>' +
        '<div class="item__alerta">' +
          '<img src="assets/icon-alerta-pix.svg" width="16" height="16" alt="" />' +
          '<p>Este produto não é elegível para o desconto no Pix. <u>Ver regras</u></p>' +
        '</div>'
    },
    camiseta: {
      imagem: 'assets/produto-camiseta.jpg',
      nome: 'Camiseta Nike Sportswear Club Masculina',
      cor: 'Branco',
      tamanho: 'M',
      precos:
        '<div>' +
          '<p class="item__preco">R$ 179,99 no Pix</p>' +
          '<p class="item__preco-cartao">R$ 199,99 no cartão</p>' +
          '<p class="item__giftback">Ganhe 10% de Giftback <img src="assets/icon-info-giftback.svg" width="14" height="14" alt="" /></p>' +
        '</div>'
    }
  };

  // Valores do resumo: tênis R$ 1.299,99 (sem desconto no Pix) + camiseta R$ 199,99 (R$ 179,99 no Pix),
  // mais R$ 10,99 quando a sacola entra no carrinho.
  var RESUMO = {
    semSacola: { produtos: 'R$ 1.499,98', pix: 'R$ 1.479,98', cartao: 'R$ 1.499,98' },
    comSacola: { produtos: 'R$ 1.510,97', pix: 'R$ 1.490,97', cartao: 'R$ 1.510,97' }
  };

  function htmlItemProduto(produto, linkAtivo) {
    return (
      '<article class="item">' +
        '<div class="item__coluna-imagem">' +
          '<img class="item__imagem" src="' + produto.imagem + '" width="112" height="112" alt="" />' +
          htmlQuantidade() +
        '</div>' +
        '<div class="item__info">' +
          '<p class="item__nome">' + produto.nome + '</p>' +
          '<div class="item__atributos"><p>Cor: ' + produto.cor + '</p><p>Tamanho: ' + produto.tamanho + '</p></div>' +
          produto.precos +
          htmlLinkSacola(linkAtivo) +
        '</div>' +
      '</article>'
    );
  }

  function htmlItemSacola(tamanho) {
    return (
      '<article class="item">' +
        '<div class="item__coluna-imagem">' +
          '<img class="item__imagem" src="assets/produto-sacola.png" width="112" height="112" alt="" />' +
          htmlQuantidade() +
        '</div>' +
        '<div class="item__info">' +
          '<p class="item__nome">Sacola para presente tamanho ' + tamanho + '</p>' +
          '<div class="item__atributos"><p>Cor: Branca</p><p>Tamanho: ' + tamanho + '</p></div>' +
          '<p class="item__preco">R$ 10,99</p>' +
        '</div>' +
      '</article>'
    );
  }

  function htmlCardVitrine() {
    return (
      '<div class="card">' +
        '<div class="card__imagem">' +
          '<img src="assets/produto-tenis.jpg" alt="" />' +
          '<span class="card__favorito"><img src="assets/icon-coracao.svg" width="24" height="24" alt="" /></span>' +
        '</div>' +
        '<div class="card__textos">' +
          '<p class="card__nome">Meia Nike Everyday Cushioned (3 pares)</p>' +
          '<p class="card__categoria">Acessórios</p>' +
        '</div>' +
        '<div class="card__valores">' +
          '<p><strong>R$ 84,99</strong> no Pix</p>' +
          '<p><span class="card__de">R$ 99,99</span> <span class="card__off">15% off</span></p>' +
        '</div>' +
      '</div>'
    );
  }

  /* Banner opcional depois dos itens (Figma 3873:5631); some quando a sacola já foi adicionada. */
  function htmlBannerSacola() {
    return (
      '<button type="button" class="banner-sacola" data-acao="abrir-modal" data-origem="banner">' +
        '<span class="banner-sacola__foto"><img src="assets/banner-sacola.png" alt="" /></span>' +
        '<span class="banner-sacola__textos">' +
          '<span class="banner-sacola__selo">Opcional</span>' +
          '<span class="banner-sacola__titulo">Sacola para presente</span>' +
          '<span class="banner-sacola__acao">Escolher modelo</span>' +
        '</span>' +
        '<img class="banner-sacola__seta" src="assets/icon-chevron-direita.svg" width="24" height="24" alt="" />' +
      '</button>'
    );
  }

  /* sacola: null no carrinho inicial; 'G' | 'M' | 'P' na última tela */
  function renderizarCarrinho(sacola) {
    var interativo = !sacola;
    var botaoContinuar = interativo
      ? '<button type="button" class="botao botao--primario botao--grande" data-acao="continuar">Continuar</button>'
      : '<div class="botao botao--primario botao--grande inerte">Continuar</div>';
    // Na tela final, "voltar" reinicia o fluxo no carrinho inicial.
    var voltar = interativo
      ? '<span class="cabecalho__lado"><img src="assets/icon-voltar.svg" width="24" height="24" alt="" /></span>'
      : '<button type="button" class="cabecalho__lado cabecalho__voltar" data-acao="voltar-carrinho" aria-label="Voltar">' +
          '<img src="assets/icon-voltar.svg" width="24" height="24" alt="" /></button>';
    var resumo = sacola ? RESUMO.comSacola : RESUMO.semSacola;

    $('#tela-carrinho').innerHTML =
      '<header class="cabecalho">' +
        voltar +
        '<span class="cabecalho__logo"><img src="assets/logo.svg" width="49" height="17" alt="Nike" /></span>' +
        '<span class="cabecalho__lado"></span>' +
      '</header>' +
      '<nav class="etapas" aria-label="Etapas da compra">' +
        '<div class="etapa etapa--atual"><span class="etapa__numero">1</span>Carrinho</div>' +
        '<div class="etapa"><span class="etapa__numero">2</span>Identificação</div>' +
        '<div class="etapa"><span class="etapa__numero">3</span>Pagamento</div>' +
        '<img class="etapas__divisor etapas__divisor--1" src="assets/etapas-seta.svg" alt="" />' +
        '<img class="etapas__divisor etapas__divisor--2" src="assets/etapas-separador.svg" alt="" />' +
      '</nav>' +
      '<div class="carrinho">' +
        '<div class="alerta-topo">' +
          '<p><strong>Os produtos no carrinho não estão reservados</strong>. Finalize seu pedido antes que o estoque acabe.</p>' +
          '<img src="assets/icon-fechar-alerta.svg" width="16" height="16" alt="" />' +
        '</div>' +
        '<div class="itens">' +
          htmlItemProduto(PRODUTOS.tenis, interativo) +
          htmlItemProduto(PRODUTOS.camiseta, interativo) +
          (sacola ? htmlItemSacola(sacola) : '') +
        '</div>' +
        (interativo ? htmlBannerSacola() : '') +
        '<section class="secao">' +
          '<h2 class="secao__titulo">Prazo de entrega</h2>' +
          '<div class="campo"><span class="campo__placeholder">00000-000</span><span class="botao botao--pequeno inerte">Calcular</span></div>' +
          '<div class="links-frete"><span>Política de Frete e Entregas</span><span>Não sei o CEP</span></div>' +
        '</section>' +
        '<section class="secao">' +
          '<h2 class="secao__titulo">Cupom de desconto</h2>' +
          '<div class="campo"><span class="campo__placeholder">Digite seu cupom</span><span class="botao botao--pequeno inerte">Aplicar</span></div>' +
          '<div class="vale-troca">' +
            '<img src="assets/icon-vale-troca.svg" width="20" height="20" alt="" />' +
            '<p><strong>Tem um vale-troca ou cartão presente?</strong> Você poderá usá-los na etapa de pagamento.</p>' +
          '</div>' +
        '</section>' +
        '<section class="secao">' +
          '<h2 class="secao__titulo">Resumo</h2>' +
          '<div class="resumo__espaco"></div>' +
          '<div class="resumo__linha"><span>Valor dos produtos</span><span>' + resumo.produtos + '</span></div>' +
          '<div class="resumo__linha"><span>Frete</span><span>A calcular</span></div>' +
          '<div class="resumo__linha resumo__linha--total">' +
            '<span>Total da compra</span>' +
            '<span class="resumo__total-valores">' + resumo.pix + ' no Pix<small>' + resumo.cartao + ' no cartão</small></span>' +
          '</div>' +
        '</section>' +
        botaoContinuar +
        '<section class="vitrine">' +
          '<h2 class="vitrine__titulo">Aproveite também</h2>' +
          '<div class="vitrine__lista">' + htmlCardVitrine() + htmlCardVitrine() + '</div>' +
        '</section>' +
        '<p class="rodape">Relatar problema</p>' +
      '</div>';
  }

  /* ---------------------------------------------------------------- */
  /* Modal                                                             */
  /* ---------------------------------------------------------------- */
  var modal = $('#modal-sacola');
  var trilho = $('#galeria-trilho');
  var indicador = $('#galeria-indicador');
  var listaTamanhos = $('#lista-tamanhos');
  var erroTamanho = $('#erro-tamanho');
  var elementoQueAbriu = null;

  function montarModal() {
    trilho.innerHTML = GALERIA.map(function (foto, i) {
      return '<img src="' + foto.src + '" alt="' + foto.alt + '" draggable="false"' +
        (i > 0 ? ' loading="lazy"' : '') + ' />';
    }).join('');

    listaTamanhos.innerHTML = TAMANHOS.map(function (t) {
      return (
        '<label class="tamanho">' +
          '<input type="radio" name="tamanho-sacola" value="' + t.id + '" />' +
          '<span class="tamanho__radio" aria-hidden="true"></span>' +
          '<span class="tamanho__textos">' +
            '<span class="tamanho__linha"><span class="tamanho__nome">' + t.nome + '</span><span class="tamanho__preco">' + t.preco + '</span></span>' +
            '<span class="tamanho__descricao">' + t.descricao + '</span>' +
          '</span>' +
        '</label>'
      );
    }).join('');
  }

  function tamanhoSelecionado() {
    var marcado = listaTamanhos.querySelector('input:checked');
    return marcado ? marcado.value : null;
  }

  function abrirModal(origem) {
    elementoQueAbriu = origem;
    listaTamanhos.querySelectorAll('input').forEach(function (input) { input.checked = false; });
    mostrarErro(false);
    modal.hidden = false;
    document.body.classList.add('modal-aberto');
    $('.modal__conteudo').scrollTop = 0;
    // O navegador pode restaurar a rolagem do trilho ao reexibir o modal; volta para a 1ª foto depois do layout.
    irParaFoto(0, false);
    requestAnimationFrame(function () { irParaFoto(0, false); ultimaFotoRegistrada = 0; });
    $('.botao-icone', modal).focus();
    registrar('abriu_modal', { origem: (origem && origem.dataset.origem) || 'link-produto' });
  }

  function fecharModal(motivo) {
    modal.hidden = true;
    document.body.classList.remove('modal-aberto');
    if (elementoQueAbriu) elementoQueAbriu.focus();
    if (motivo) registrar('fechou_modal', { como: motivo });
  }

  function mostrarErro(visivel) {
    erroTamanho.hidden = !visivel;
    $('.tamanhos').classList.toggle('tamanhos--erro', visivel);
  }

  function adicionarSacola() {
    var tamanho = tamanhoSelecionado();
    if (!tamanho) {
      mostrarErro(true);
      erroTamanho.scrollIntoView({ block: 'center', behavior: 'smooth' });
      registrar('tentou_adicionar_sem_tamanho');
      return;
    }
    registrar('adicionou_sacola', { tamanho: tamanho });
    fecharModal(null);
    mostrarSnackbar();
    var rolagem = window.scrollY;
    renderizarCarrinho(tamanho);
    window.scrollTo(0, rolagem);
  }

  /* Snackbar --------------------------------------------------------- */
  var DURACAO_SNACKBAR_MS = 5000;
  var snackbar = $('#snackbar');
  var esperaSnackbar = null;

  function mostrarSnackbar() {
    clearTimeout(esperaSnackbar);
    snackbar.classList.remove('snackbar--saindo');
    snackbar.hidden = false;
    esperaSnackbar = setTimeout(function () { esconderSnackbar(); }, DURACAO_SNACKBAR_MS);
  }

  function esconderSnackbar(motivo) {
    if (snackbar.hidden) return;
    clearTimeout(esperaSnackbar);
    if (motivo) registrar('fechou_snackbar');
    snackbar.classList.add('snackbar--saindo');
    esperaSnackbar = setTimeout(function () {
      snackbar.hidden = true;
      snackbar.classList.remove('snackbar--saindo');
    }, 200);
  }

  /* Galeria ---------------------------------------------------------- */
  function fotoAtual() {
    return Math.round(trilho.scrollLeft / trilho.clientWidth) || 0;
  }

  function irParaFoto(indice, suave) {
    var i = Math.max(0, Math.min(GALERIA.length - 1, indice));
    trilho.scrollTo({ left: i * trilho.clientWidth, behavior: suave ? 'smooth' : 'auto' });
    atualizarIndicador();
  }

  function atualizarIndicador() {
    var maximo = trilho.scrollWidth - trilho.clientWidth;
    var progresso = maximo > 0 ? trilho.scrollLeft / maximo : 0;
    var curso = indicador.parentElement.clientWidth - indicador.clientWidth;
    indicador.style.transform = 'translateX(' + progresso * curso + 'px)';
  }

  var ultimaFotoRegistrada = 0;
  var esperaRegistro = null;
  trilho.addEventListener('scroll', function () {
    atualizarIndicador();
    clearTimeout(esperaRegistro);
    esperaRegistro = setTimeout(function () {
      var atual = fotoAtual();
      if (atual !== ultimaFotoRegistrada) {
        ultimaFotoRegistrada = atual;
        registrar('viu_foto', { foto: atual + 1, de: GALERIA.length });
      }
    }, 200);
  }, { passive: true });

  // No celular o swipe é nativo (scroll-snap). Isto só faz o mouse arrastar a galeria também.
  var arraste = null;
  trilho.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'mouse') return;
    arraste = { x: e.clientX, inicio: fotoAtual() };
    trilho.setPointerCapture(e.pointerId);
  });
  trilho.addEventListener('pointerup', function (e) {
    if (!arraste) return;
    var delta = e.clientX - arraste.x;
    if (Math.abs(delta) > 40) irParaFoto(arraste.inicio + (delta < 0 ? 1 : -1), true);
    arraste = null;
  });
  trilho.addEventListener('pointercancel', function () { arraste = null; });

  listaTamanhos.addEventListener('change', function (e) {
    var tamanho = e.target.value;
    mostrarErro(false);
    registrar('escolheu_tamanho', { tamanho: tamanho });
    if (SINCRONIZAR_GALERIA_COM_TAMANHO) {
      var indice = GALERIA.findIndex(function (foto) { return foto.tamanho === tamanho; });
      if (indice >= 0) irParaFoto(indice, true);
    }
  });

  /* ---------------------------------------------------------------- */
  /* Ações                                                             */
  /* ---------------------------------------------------------------- */
  var acoes = {
    comecar: function () {
      renderizarCarrinho(null);
      mostrarTela('carrinho');
      registrar('inicio');
    },
    'abrir-modal': function (alvo) { abrirModal(alvo); },
    'fechar-modal': function (alvo) { fecharModal(alvo.classList.contains('modal__fundo') ? 'fundo' : 'botao_fechar'); },
    'adicionar-sacola': adicionarSacola,
    'fechar-snackbar': function () { esconderSnackbar('botao'); },
    'voltar-carrinho': function () {
      registrar('voltou_da_tela_final');
      clearTimeout(esperaSnackbar);
      snackbar.hidden = true;
      renderizarCarrinho(null);
      window.scrollTo(0, 0);
    },
    continuar: function () {
      registrar('continuou_sem_sacola');
      mostrarTela('fim');
    },
    reiniciar: function () {
      eventos.length = 0;
      inicio = null;
      mostrarTela('instrucoes');
    }
  };

  document.addEventListener('click', function (e) {
    var alvo = e.target.closest('[data-acao]');
    if (!alvo) return;
    var acao = acoes[alvo.getAttribute('data-acao')];
    if (acao) acao(alvo);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !modal.hidden) fecharModal('esc');
  });

  window.addEventListener('resize', function () { if (!modal.hidden) atualizarIndicador(); });

  montarModal();
})();
