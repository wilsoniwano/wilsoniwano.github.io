/* Protótipo · Cupom na PDP (responsivo)
 *
 * Fluxo: Instruções → PDP → Carrinho → Fim.
 * Na PDP funcionam: checkbox do cupom, troca de cor (a etiqueta verde é só visual),
 * escolha de tamanho e "Adicionar ao carrinho". O resto é inerte.
 * Para quem modera: os eventos do teste ficam em window.prototipoEventos (e no console).
 */
(function () {
  'use strict';

  /* Registro de eventos (para a moderação) */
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
    enviarAoClarity(nome, dados);
  }

  // Manda o evento para o Clarity (filtro "Smart events" / "Custom tags" nas gravações).
  // No fim da tarefa, marca a sessão com o resultado da compra.
  function enviarAoClarity(nome, dados) {
    if (typeof window.clarity !== 'function') return;
    window.clarity('event', nome);
    if (nome === 'concluiu' && dados) {
      window.clarity('set', 'cupom_aplicado', dados.cupom_aplicado ? 'sim' : 'nao');
      window.clarity('set', 'cor', dados.cor);
      window.clarity('set', 'tamanho', String(dados.tamanho));
    }
  }

  /* Dados do produto (Figma) */
  var CUPOM = 'ULTIMAS30';
  /* 6 cores, só uma com a etiqueta do cupom (elegivel: true). A PDP abre na primeira (sem etiqueta).
     Laranja, amarelo e verde vêm do Figma; azul, preto e verde-limão vêm da busca do nike.com.br. */
  var CORES = [
    { id: 'laranja', nome: 'Laranja', elegivel: false, foto: 'assets/produto-laranja.png', mini: 'assets/produto-laranja.png' },
    { id: 'amarelo', nome: 'Amarelo', elegivel: false, foto: 'assets/produto-amarelo.jpg', mini: 'assets/produto-amarelo-mini.png' },
    { id: 'verde', nome: 'Verde', elegivel: false, foto: 'assets/produto-verde.png', mini: 'assets/produto-verde.png' },
    { id: 'azul', nome: 'Azul', elegivel: true, foto: 'assets/produto-azul.jpg', mini: 'assets/produto-azul.jpg' },
    { id: 'preto', nome: 'Preto', elegivel: false, foto: 'assets/produto-preto.jpg', mini: 'assets/produto-preto.jpg' },
    { id: 'verde-limao', nome: 'Verde-limão', elegivel: false, foto: 'assets/produto-verde-limao.jpg', mini: 'assets/produto-verde-limao.jpg' }
  ];
  /* Ordem e indisponíveis corrigidos (o Figma tem "38, 37" e "43" duplicado): ver README. */
  var TAMANHOS = [
    { n: '37' }, { n: '38' }, { n: '40' }, { n: '41' },
    { n: '42', indisponivel: true }, { n: '43' }, { n: '44', indisponivel: true }, { n: '45' },
    { n: '46' }
  ];
  var PRECO = {
    cheio: 'R$ 1.234,99',
    pix: 'R$ 1.111,49',
    parcelado: 'ou R$ 1.234,99 em até 10x sem juros',
    cupomValor: 'R$ 370,50',
    cupomTotal: 'R$ 864,49',
    cupomPix: 'R$ 778,04',
    cupomParcelado: 'ou R$ 864,49 em até 10x sem juros'
  };

  var estado;
  function estadoInicial() {
    return { cor: 'laranja', cupomMarcado: false, tamanho: null, erroTamanho: false };
  }

  /* Helpers */
  var $ = function (sel, raiz) { return (raiz || document).querySelector(sel); };
  function cor() { return CORES.filter(function (c) { return c.id === estado.cor; })[0]; }
  function cupomAplicado() { return estado.cupomMarcado && cor().elegivel; }

  function mostrarTela(nome) {
    document.querySelectorAll('[data-tela]').forEach(function (tela) {
      tela.hidden = tela.getAttribute('data-tela') !== nome;
    });
    window.scrollTo(0, 0);
  }

  function img(src, w, h, classe) {
    return '<img src="' + src + '" width="' + w + '" height="' + h + '" alt=""' + (classe ? ' class="' + classe + '"' : '') + ' />';
  }

  /* ---------- Cabeçalho (inerte) ---------- */
  function cabecalho() {
    return '' +
      '<header class="cab-m">' +
        '<div class="cab-m__topo">' + img('assets/logo-nike.svg', 38, 15) +
          '<div class="cab-m__botoes"><span class="cab-m__icone">' + img('assets/icon-sacola.svg', 24, 24) + '</span>' +
          '<span class="cab-m__icone">' + img('assets/icon-menu.svg', 24, 24) + '</span></div>' +
        '</div>' +
        '<div class="cab-m__busca"><div class="busca"><span class="busca__icone">' + img('assets/icon-busca.svg', 16, 16) + '</span><span class="busca__texto">Buscar</span></div></div>' +
      '</header>' +
      '<header class="cab-d">' +
        '<div class="cab-d__sub">' +
          '<div class="cab-d__marcas">' + img('assets/logo-jordan.svg', 24, 24) + img('assets/logo-snkrs.svg', 48, 24) + '</div>' +
          '<div class="cab-d__links"><span>Acompanhe seu pedido</span><span>|</span><span>Ajuda</span><span>|</span><span>Junte-se a nós</span><span>|</span><span>Entrar</span></div>' +
        '</div>' +
        '<div class="cab-d__principal">' + img('assets/logo-nike-desktop.svg', 64, 24) +
          '<nav class="cab-d__menu"><span>Lançamento</span><span>Masculino</span><span>Feminino</span><span>Infantil</span><span>Ofertas</span><span>SNKRS</span></nav>' +
          '<div class="cab-d__direita"><div class="busca busca--d"><span class="busca__icone">' + img('assets/icon-busca.svg', 16, 16) + '</span><span class="busca__texto">Buscar</span></div>' +
          '<span class="cab-m__icone">' + img('assets/icon-sacola.svg', 24, 24) + '</span></div>' +
        '</div>' +
      '</header>' +
      '<div class="pitch">' +
        '<span class="pitch__seta">' + img('assets/icon-seta-esquerda.svg', 16, 16) + '</span>' +
        '<div class="pitch__conteudo">' +
          img('assets/logo-snkrs-pitch.svg', 23, 16, 'so-m') + img('assets/logo-snkrs-pitch-desktop.svg', 35, 24, 'so-d') +
          '<p class="pitch__texto">Fique por dentro dos lançamentos <u>SNKRS</u></p>' +
        '</div>' +
        '<span class="pitch__seta">' + img('assets/icon-seta-direita.svg', 16, 16) + '</span>' +
      '</div>';
  }

  /* ---------- Blocos da PDP ---------- */
  function blocoInfo() {
    return '' +
      '<div class="info">' +
        '<p class="info__msg">Últimas unidades</p>' +
        '<h1 class="info__titulo">Tênis Nike Vomero Plus Masculino</h1>' +
        '<p class="info__sub">Corrida</p>' +
        '<div class="info__avaliacoes">' + img('assets/avaliacoes.png', 304, 21) + '</div>' +
      '</div>' +
      '<div class="preco">' +
        '<div class="preco__linha"><span class="preco__pix">' + PRECO.pix + ' no Pix</span>' +
        '<s class="preco__cheio">' + PRECO.cheio + '</s><span class="preco__off">10% off</span></div>' +
        '<p class="preco__parcelas">' + PRECO.parcelado + '</p>' +
      '</div>';
  }

  function blocoCupom() {
    if (!cor().elegivel) return '';
    var marcado = estado.cupomMarcado;
    return '' +
      '<div class="cupom">' +
        '<button type="button" class="cupom__pilula" data-acao="cupom" role="checkbox" aria-checked="' + marcado + '">' +
          img(marcado ? 'assets/checkbox-on.svg' : 'assets/checkbox-off.svg', 24, 24) +
          img('assets/icon-cupom.svg', 20, 20) +
          '<span>' + (marcado ? 'Cupom ' + CUPOM + ' aplicado' : 'Aplicar cupom ' + CUPOM) + '</span>' +
        '</button>' +
        '<p class="cupom__legenda">' + (marcado
          ? '<strong>' + PRECO.cupomPix + ' no Pix</strong> com ' + CUPOM
          : 'Ganhe mais 30% off com o cupom') + '</p>' +
      '</div>';
  }

  function blocoCores() {
    return '<div class="cores">' + CORES.map(function (c) {
      var sel = c.id === estado.cor;
      return '' +
        '<div class="cores__item">' +
          '<button type="button" class="cores__miniatura' + (sel ? ' cores__miniatura--sel' : '') + '" data-acao="cor" data-cor="' + c.id + '" aria-label="Cor ' + c.nome + '" aria-pressed="' + sel + '">' +
            img(c.mini, 96, 96) +
          '</button>' +
          (c.elegivel
            ? '<span class="cores__selo">' + img('assets/selo-cupom.svg', 18, 18) + '</span>'
            : '') +
        '</div>';
    }).join('') + '</div>';
  }

  function blocoTamanhos(titulo) {
    return '' +
      '<div class="tamanhos' + (estado.erroTamanho ? ' tamanhos--erro' : '') + '">' +
        '<div class="tamanhos__cab"><span class="tamanhos__titulo">' + titulo + '</span><u class="tamanhos__tabela">Tabela de medidas</u></div>' +
        (estado.erroTamanho ? '<p class="tamanhos__erro" role="alert">Selecione um tamanho</p>' : '') +
        '<div class="tamanhos__grade">' + TAMANHOS.map(function (t) {
          if (t.indisponivel) return '<span class="tamanho tamanho--indisponivel"><span>' + t.n + '</span></span>';
          var sel = estado.tamanho === t.n;
          return '<button type="button" class="tamanho' + (sel ? ' tamanho--sel' : '') + '" data-acao="tamanho" data-tamanho="' + t.n + '" aria-pressed="' + sel + '">' + t.n + '</button>';
        }).join('') + '</div>' +
      '</div>';
  }

  function blocoBotoes() {
    return '' +
      '<div class="acoes">' +
        '<div class="acoes__botoes">' +
          '<button type="button" class="cta cta--primario" data-acao="adicionar">Adicionar ao carrinho</button>' +
          '<span class="cta cta--secundario">Salvar como favorito ' + img('assets/icon-coracao.svg', 16, 16) + '</span>' +
        '</div>' +
        '<div class="compartilhar"><strong>Compartilhar:</strong>' +
          '<span>' + img('assets/icon-whatsapp.svg', 14, 14) + 'WhatsApp</span>' +
          '<span>' + img('assets/icon-copiar.svg', 14, 14) + 'Copiar Link</span>' +
        '</div>' +
      '</div>';
  }

  function blocoDescricao() {
    var estrela = img('assets/icon-estrela.svg', 16, 16);
    return '' +
      '<div class="descricao">' +
        '<div class="descricao__texto">' +
          '<p><strong>SUSTENTAÇÃO ANTISSUOR PARA ATIVIDADES DE MÉDIO IMPACTO.</strong></p>' +
          '<p>O top de ginástica esportivo Nike Swoosh é criado com tecido elástico e firme para manter você segura e confortável ao saltar, correr ou levantar pesos. O design com costas nadador permite que você se mova naturalmente durante os exercícios.</p>' +
          '<ul><li>Cor: Rosa</li><li>Estilo: BV3630-894</li></ul>' +
        '</div>' +
        '<u class="descricao__link">Ver mais detalhes do produto</u>' +
      '</div>' +
      '<div class="sanfonas">' +
        '<div class="sanfona"><span>Calcular frete e entrega</span>' + img('assets/icon-chevron-baixo.svg', 24, 24) + '</div>' +
        '<div class="sanfona"><span>Avaliações (49)</span><span class="sanfona__estrelas">' + estrela + estrela + estrela + estrela + estrela + '</span>' + img('assets/icon-chevron-baixo.svg', 24, 24) + '</div>' +
      '</div>';
  }

  function galeriaDesktop() {
    var c = cor();
    /* Só uma miniatura na galeria: as 5 do Figma seriam a mesma foto repetida (decisão do Wilson) */
    return '' +
      '<div class="galeria">' +
        '<span class="galeria__mini">' + img(c.foto, 64, 64) + '</span>' +
        '<div class="galeria__principal">' +
          img(c.foto, 460, 460, 'galeria__foto') +
          '<span class="botao-redondo galeria__personalizar"><span class="icone-personalizar">' + img('assets/icon-personalizar-traco.svg', 12, 12) + '</span></span>' +
          '<span class="galeria__setas"><span class="botao-redondo">' + img('assets/icon-galeria-anterior.svg', 24, 24) + '</span>' +
          '<span class="botao-redondo">' + img('assets/icon-galeria-proxima.svg', 24, 24) + '</span></span>' +
        '</div>' +
      '</div>';
  }

  function renderizarPdp() {
    var c = cor();
    // Guarda a rolagem do carrossel de cores do mobile: a PDP é redesenhada a cada clique
    // (na troca de cor, a página "recarrega" e o carrossel já foi limpo)
    var carrossel = $('[data-tela="pdp"] .pdp-m .cores');
    var rolagem = carrossel ? carrossel.scrollLeft : 0;
    var mobile = '' +
      '<div class="pdp-m">' +
        '<section class="pdp-m__info">' + blocoInfo() + blocoCupom() + '</section>' +
        '<section class="pdp-m__fotos">' + img(c.foto, 360, 360, 'pdp-m__foto') + blocoCores() + '</section>' +
        '<section class="pdp-m__compra">' + blocoTamanhos('Tamanho') + blocoBotoes() + '</section>' +
      '</div>';
    var desktop = '' +
      '<div class="pdp-d">' +
        '<div class="migalhas"><span>Feminino</span>' + img('assets/icon-seta-breadcrumb.svg', 16, 16) +
        '<span>Roupas</span>' + img('assets/icon-seta-breadcrumb.svg', 16, 16) + '<span>Tops</span></div>' +
        '<div class="pdp-d__container">' + galeriaDesktop() +
          '<div class="pdp-d__coluna">' +
            '<section class="pdp-d__info">' + blocoInfo() + '</section>' +
            blocoCupom() + blocoCores() + blocoTamanhos('Selecione um tamanho') +
            '<div class="pdp-d__fim">' + blocoBotoes() + blocoDescricao() + '</div>' +
          '</div>' +
        '</div>' +
      '</div>';
    $('[data-tela="pdp"]').innerHTML = cabecalho() + mobile + desktop;
    carrossel = $('[data-tela="pdp"] .pdp-m .cores');
    if (carrossel) carrossel.scrollLeft = rolagem;
  }

  /* ---------- Carrinho (não existe no Figma: montado no padrão do site) ---------- */
  function renderizarCarrinho() {
    var c = cor();
    var aplicado = cupomAplicado();
    var linhas = '' +
      '<div class="resumo__linha"><span>Subtotal</span><span>' + PRECO.cheio + '</span></div>' +
      (aplicado ? '<div class="resumo__linha resumo__linha--cupom"><span>Cupom ' + CUPOM + '</span><span>- ' + PRECO.cupomValor + '</span></div>' : '') +
      '<div class="resumo__linha"><span>Frete</span><span>Grátis</span></div>' +
      '<div class="resumo__linha resumo__linha--total"><span>Total</span><span>' + (aplicado ? PRECO.cupomTotal : PRECO.cheio) + '</span></div>' +
      '<p class="resumo__pix"><strong>' + (aplicado ? PRECO.cupomPix : PRECO.pix) + ' no Pix</strong> ' +
        (aplicado ? PRECO.cupomParcelado : PRECO.parcelado) + '</p>';
    $('[data-tela="carrinho"]').innerHTML = cabecalho() +
      '<div class="carrinho">' +
        '<h1 class="carrinho__titulo">Carrinho</h1>' +
        '<div class="carrinho__item">' +
          '<span class="carrinho__foto">' + img(c.mini, 96, 96) + '</span>' +
          '<div class="carrinho__dados">' +
            '<p class="carrinho__nome">Tênis Nike Vomero Plus Masculino</p>' +
            '<p class="carrinho__detalhe">Cor: ' + c.nome + ' · Tamanho: ' + estado.tamanho + '</p>' +
            '<p class="carrinho__preco">' + (aplicado ? '<s>' + PRECO.cheio + '</s> ' + PRECO.cupomTotal : PRECO.cheio) + '</p>' +
            (aplicado ? '<p class="carrinho__cupom">' + img('assets/icon-cupom.svg', 20, 20) + 'Cupom ' + CUPOM + ' aplicado</p>' : '') +
          '</div>' +
        '</div>' +
        '<div class="resumo">' + linhas + '</div>' +
        '<div class="carrinho__botoes">' +
          '<button type="button" class="cta cta--primario" data-acao="continuar">Continuar</button>' +
          '<button type="button" class="cta cta--secundario" data-acao="voltar-produto">Voltar para o produto</button>' +
        '</div>' +
      '</div>';
  }

  function resumoCompra() {
    return {
      cor: estado.cor,
      cor_elegivel: cor().elegivel,
      tamanho: estado.tamanho,
      cupom_marcado: estado.cupomMarcado,
      cupom_aplicado: cupomAplicado(),
      preco_pix: cupomAplicado() ? PRECO.cupomPix : PRECO.pix
    };
  }

  /* ---------- Recarregamento simulado da PDP (troca de cor) ---------- */
  var TEMPO_RECARREGAR = 700; // ms
  var recarregando = false;

  function recarregarPdp() {
    recarregando = true;
    document.body.classList.add('recarregando');
    window.setTimeout(function () {
      $('[data-tela="pdp"]').innerHTML = '';
      renderizarPdp();
      window.scrollTo(0, 0);
      mostrarCorNoCarrossel();
      document.body.classList.remove('recarregando');
      recarregando = false;
    }, TEMPO_RECARREGAR);
  }

  // Carrossel do mobile: começa do início, rolando só o necessário para a cor escolhida ficar visível
  function mostrarCorNoCarrossel() {
    var carrossel = $('[data-tela="pdp"] .pdp-m .cores');
    var item = carrossel && $('.cores__miniatura--sel', carrossel);
    if (!item || !carrossel.clientWidth) return;
    var fim = item.getBoundingClientRect().right - carrossel.getBoundingClientRect().left;
    if (fim > carrossel.clientWidth) carrossel.scrollLeft = fim - carrossel.clientWidth + 4;
  }

  /* ---------- Ações (data-acao) ---------- */
  var acoes = {
    comecar: function () {
      estado = estadoInicial();
      $('[data-tela="pdp"]').innerHTML = ''; // o carrossel de cores volta ao início
      renderizarPdp();
      mostrarTela('pdp');
      registrar('inicio');
    },
    cupom: function () {
      estado.cupomMarcado = !estado.cupomMarcado;
      renderizarPdp();
      registrar(estado.cupomMarcado ? 'marcou_cupom' : 'desmarcou_cupom', { cor: estado.cor });
    },
    // Trocar a cor simula o carregamento de outra página (como no site): um overlay "Carregando..."
    // cobre a tela, e a PDP volta no topo com o carrossel mostrando a cor escolhida.
    cor: function (alvo) {
      var nova = alvo.getAttribute('data-cor');
      if (nova === estado.cor) return;
      estado.cor = nova;
      registrar('escolheu_cor', { cor: nova, elegivel: cor().elegivel, cupom_marcado: estado.cupomMarcado });
      recarregarPdp();
    },
    tamanho: function (alvo) {
      estado.tamanho = alvo.getAttribute('data-tamanho');
      estado.erroTamanho = false;
      renderizarPdp();
      registrar('escolheu_tamanho', { tamanho: estado.tamanho });
    },
    adicionar: function () {
      if (!estado.tamanho) {
        estado.erroTamanho = true;
        renderizarPdp();
        registrar('tentou_adicionar_sem_tamanho');
        return;
      }
      registrar('adicionou_ao_carrinho', resumoCompra());
      renderizarCarrinho();
      mostrarTela('carrinho');
    },
    'voltar-produto': function () {
      registrar('voltou_ao_produto', resumoCompra());
      renderizarPdp();
      mostrarTela('pdp');
    },
    continuar: function () {
      registrar('concluiu', resumoCompra());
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
    if (!alvo || recarregando) return;
    var acao = acoes[alvo.getAttribute('data-acao')];
    if (acao) acao(alvo);
  });
})();
