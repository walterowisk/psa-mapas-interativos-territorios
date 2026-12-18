/*!
 * PSA · Mapas interativos dos territórios — motor base
 * Projeto Saúde e Alegria · https://saudeealegria.org.br
 *
 * Requer MapLibre GL JS 4.x carregado antes deste arquivo.
 * Cada <div class="psa-mapa"> na página vira um mapa. Configuração por atributos:
 *   data-csv           endereço do CSV principal (ex.: Biblioteca de Mídia do WordPress)
 *   data-csv-reserva   endereço usado se o principal falhar (ex.: cópia no GitHub via jsDelivr)
 *   data-cores         JSON { "Região": "#cor" } — regiões sem cor usam a paleta PSA
 *   data-icone         "cruz" (padrão), "ponto", "antena", "abelha" ou "muda"
 *   data-cor           cor única dos pinos quando o CSV não tem coluna de região
 *   data-agrupar       "sim" agrupa pinos próximos em círculos com o número de pontos
 *   data-valor         nome de uma coluna numérica: cada ponto vira um círculo proporcional a ela,
 *                      a lista mostra o valor e o painel .pm-resumo soma os pontos visíveis
 *   data-situacao      nome de uma coluna de situação: filtros em .pm-situacoes; situações que não
 *                      começam com "Conclu" aparecem com contorno tracejado
 *   data-rotulo-valor  texto do total no painel (ex.: "famílias atendidas")
 *   data-rotulo-pontos texto da contagem de pontos no painel (ex.: "comunidades")
 *   data-situacao-destaque  situação que recebe destaque (ex.: "Novo beneficiário"); sem ele,
 *                      ganham destaque as situações que não começam com "Conclu"
 *   data-rotulo-destaque    texto curto para a situação em destaque na lista (ex.: "novos")
 *   data-areas         endereço de um GeoJSON com as áreas (propriedade "nome" = região):
 *                      desenhadas sob os pinos, destacadas pelo filtro e clicáveis
 *   data-situacao-separador  ex.: ";" — a coluna de situação pode ter vários valores por ponto (filtro por qualquer um)
 *   colunas cujo nome começa com "_" servem a filtros e somas, mas não aparecem no balão
 *   data-lista="locais"      lista os nomes (pontos de mesmo nome viram um item com contagem); clicar filtra o local
 *     data-lista-soma        coluna somada em cada item (ex.: "Colmeias"); data-lista-soma-rotulo  texto da soma (padrão: nome da coluna);  data-local-ignorar  nome genérico fora da lista
 *   data-enquadrar     "pontos": enquadra só os pontos (ignora o tamanho das áreas)
 *   data-lista         "regioes": a lista lateral mostra as regiões com contagens, em vez dos pontos
 *   data-limites       JSON [[oeste,sul],[leste,norte]] — área máxima de navegação (padrão: Brasil)
 * Colunas reconhecidas no CSV: nome, latitude, longitude, regiao, texto, foto, link.
 * Qualquer outra coluna aparece no balão usando o próprio cabeçalho como rótulo
 * (ex.: "Município", "Inaugurada em").
 */
(function () {
  'use strict';

  var PALETA = ['#0C5058', '#71323F', '#C8862A', '#5E8C3A', '#471F27', '#2F7F86', '#A0553F', '#7A6A2E'];
  var ESTILO = 'https://tiles.openfreemap.org/styles/liberty';
  var SATELITE = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
  /* Área máxima de navegação: Brasil e parte da América do Sul (oeste, sul, leste, norte).
     O zoom (-) para quando essa área preenche o mapa, em qualquer tamanho de tela. */
  var LIMITES = [[-88, -38], [-28, 12]];
  var ICONES = {
    cruz: '<path d="M14.5 10h5v4.5H24v5h-4.5V24h-5v-4.5H10v-5h4.5z" fill="#FBF7ED"/>',
    ponto: '<circle cx="17" cy="17" r="5.5" fill="#FBF7ED"/>',
    muda: '<path d="M17 25v-9" stroke="#FBF7ED" stroke-width="2.2" stroke-linecap="round" fill="none"/><path d="M17 16.5c0-4 2.6-6.8 7-6.8 0 4.3-2.7 6.8-7 6.8z" fill="#FBF7ED"/><path d="M17 19c0-3.3-2.3-5.6-6-5.6 0 3.6 2.3 5.6 6 5.6z" fill="#FBF7ED"/>',
    abelha: '<path d="M17 9.3l6.3 3.65v7.3L17 23.9l-6.3-3.65v-7.3z" fill="none" stroke="#FBF7ED" stroke-width="2.2" stroke-linejoin="round"/><circle cx="17" cy="16.6" r="2.3" fill="#FBF7ED"/>',
    antena: '<g fill="none" stroke="#FBF7ED" stroke-width="2.2" stroke-linecap="round"><path d="M10.6 14.6a9 9 0 0 1 12.8 0"/><path d="M13.3 17.6a5.2 5.2 0 0 1 7.4 0"/></g><circle cx="17" cy="21" r="2.2" fill="#FBF7ED"/>'
  };

  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  var norm = function (s) { return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim(); };
  var num = function (s) {
    s = String(s == null ? '' : s).trim().replace(/\s/g, '');
    if (s.indexOf(',') > -1 && s.indexOf('.') === -1) s = s.replace(',', '.');
    return parseFloat(s);
  };
  var urlOk = function (u) { return /^(https?:)?\/\//i.test(u) || /^\//.test(u); };

  /* Leitor de CSV: vírgula ou ponto e vírgula, aspas, vírgula decimal, BOM */
  function lerCSV(t) {
    t = String(t).replace(/^﻿/, '').trim();
    if (!t) return [];
    var l1 = t.split(/\r?\n/)[0];
    var sep = (l1.split(';').length > l1.split(',').length) ? ';' : ',';
    var linhas = [], lin = [], campo = '', q = false;
    for (var i = 0; i < t.length; i++) {
      var c = t[i];
      if (q) { if (c === '"') { if (t[i + 1] === '"') { campo += '"'; i++; } else q = false; } else campo += c; }
      else if (c === '"') q = true;
      else if (c === sep) { lin.push(campo); campo = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && t[i + 1] === '\n') i++; lin.push(campo); linhas.push(lin); lin = []; campo = ''; }
      else campo += c;
    }
    lin.push(campo); linhas.push(lin);

    var cabOrig = linhas.shift().map(function (h) { return h.trim(); });
    var cab = cabOrig.map(norm);
    var col = function (nomes) { for (var k = 0; k < nomes.length; k++) { var j = cab.indexOf(nomes[k]); if (j > -1) return j; } return -1; };
    var C = {
      nome: col(['nome', 'nome ubs', 'nome da ubs', 'ubs', 'name']),
      lat: col(['latitude', 'lat']), lng: col(['longitude', 'lng', 'lon', 'long']),
      reg: col(['regiao', 'categoria', 'territorio']),
      txt: col(['texto', 'descricao']), foto: col(['foto', 'imagem']), link: col(['link', 'url'])
    };
    var usadas = Object.keys(C).map(function (k) { return C[k]; });
    var extras = cabOrig.map(function (h, j) { return { rot: h, j: j }; })
      .filter(function (x) { return x.rot && usadas.indexOf(x.j) < 0; });

    var v = function (r, j) { return j > -1 && r[j] != null ? String(r[j]).trim() : ''; };
    return linhas.map(function (r) {
      return {
        nome: v(r, C.nome), lat: num(v(r, C.lat)), lng: num(v(r, C.lng)), reg: v(r, C.reg),
        txt: v(r, C.txt), foto: v(r, C.foto), link: v(r, C.link),
        info: extras.map(function (x) { return { rot: x.rot, val: v(r, x.j) }; }).filter(function (x) { return x.val; })
      };
    }).filter(function (p) {
      return p.nome && isFinite(p.lat) && isFinite(p.lng) && Math.abs(p.lat) <= 90 && Math.abs(p.lng) <= 180;
    });
  }

  /* Tons do PSA no mapa base */
  function pintarBase(map) {
    map.getStyle().layers.forEach(function (L) {
      try {
        if (L.type === 'background') map.setPaintProperty(L.id, 'background-color', '#F4EFE2');
        else if (L.type === 'fill' && /water/.test(L.id)) map.setPaintProperty(L.id, 'fill-color', '#A9CBC8');
        else if (L.type === 'line' && /waterway/.test(L.id)) map.setPaintProperty(L.id, 'line-color', '#8DB9B6');
        else if (L.type === 'fill' && /(wood|forest|park|landcover)/.test(L.id)) map.setPaintProperty(L.id, 'fill-color', '#DCE4C9');
      } catch (e) { /* camada sem essa propriedade */ }
    });
  }

  function buscar(url) {
    return fetch(url, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.text();
    });
  }

  /* CSV principal → reserva → dados embutidos no HTML */
  function obterDados(root) {
    var fontes = [root.getAttribute('data-csv'), root.getAttribute('data-csv-reserva')].filter(Boolean);
    var embutido = (root.querySelector('.pm-dados') || {}).textContent || '';
    var tentar = function (i) {
      if (i >= fontes.length) return Promise.resolve(embutido);
      return buscar(fontes[i]).then(function (t) {
        if (!lerCSV(t).length) throw new Error('CSV sem pontos válidos');
        return t;
      }).catch(function (e) {
        console.warn('[psa-mapa] Não carregou ' + fontes[i] + ':', e.message);
        return tentar(i + 1);
      });
    };
    return tentar(0);
  }

  function iniciar(root) {
    var listEl = root.querySelector('.pm-list'), chipsEl = root.querySelector('.pm-chips');
    var icone = ICONES[root.getAttribute('data-icone')] || ICONES.cruz;
    var limitesMapa = LIMITES;
    try { if (root.getAttribute('data-limites')) limitesMapa = JSON.parse(root.getAttribute('data-limites')); } catch (e) { console.warn('[psa-mapa] data-limites inválido'); }
    var CORES = {};
    try { CORES = JSON.parse(root.getAttribute('data-cores') || '{}'); } catch (e) { console.warn('[psa-mapa] data-cores inválido'); }
    var corUnica = root.getAttribute('data-cor') || PALETA[0];
    var agrupar = root.getAttribute('data-agrupar') === 'sim';
    var busca = root.querySelector('.pm-busca');
    var P = [], marc = [], ativo = null, popup = null, cor = {}, termo = '', naTela = {};
    var colValor = root.getAttribute('data-valor'), colSit = root.getAttribute('data-situacao');
    var bolhas = !!colValor, sitAtiva = null, ordem = 'valor';
    var rotValor = root.getAttribute('data-rotulo-valor') || 'total';
    var rotPontos = root.getAttribute('data-rotulo-pontos') || 'pontos';
    var resumoEl = root.querySelector('.pm-resumo'), sitEl = root.querySelector('.pm-situacoes'), ordemEl = root.querySelector('.pm-ordem');
    var fmt = function (n) { return Number(n).toLocaleString('pt-BR'); };
    var pegar = function (p, col) {
      var c = norm(col || '');
      for (var k = 0; k < p.info.length; k++) if (norm(p.info[k].rot) === c) return p.info[k].val;
      return '';
    };
    var sepSit = root.getAttribute('data-situacao-separador');
    var temSit = function (p, st) { return p.sits.indexOf(st) > -1; };
    var destaque = root.getAttribute('data-situacao-destaque');
    var comDestaque = bolhas || !!destaque;
    var rotDestaque = root.getAttribute('data-rotulo-destaque') || (destaque || '').toLowerCase();
    var marcado = function (st) { return !!st && (destaque ? norm(st) === norm(destaque) : norm(st).indexOf('conclu') !== 0); };
    var concluido = function (p) { return !marcado(p.sit); };
    var urlAreas = root.getAttribute('data-areas'), areas = null, areaBounds = {};
    var soPontos = root.getAttribute('data-enquadrar') === 'pontos';
    var listaRegioes = root.getAttribute('data-lista') === 'regioes', regsOrdem = [];
    var listaLocais = root.getAttribute('data-lista') === 'locais', local = null;
    var localIgnorar = norm(root.getAttribute('data-local-ignorar') || '');
    var colSomaLista = root.getAttribute('data-lista-soma');
    var visivel = function (p) { return (!ativo || p.reg === ativo) && (!sitAtiva || temSit(p, sitAtiva)) && (!local || p.nome === local); };

    var map = new maplibregl.Map({
      container: root.querySelector('.pm-canvas'), style: ESTILO,
      center: [-53.2, -3.6], zoom: 3.6, maxZoom: 16, maxBounds: limitesMapa, renderWorldCopies: false, attributionControl: false,
      cooperativeGestures: true,
      locale: {
        'CooperativeGesturesHandler.WindowsHelpText': 'Use Ctrl + rolagem para dar zoom',
        'CooperativeGesturesHandler.MacHelpText': 'Use ⌘ + rolagem para dar zoom',
        'CooperativeGesturesHandler.MobileHelpText': 'Use dois dedos para mover o mapa'
      }
    });
    /* Acompanha o tamanho da caixa (CSS que carrega depois, abas e sanfonas do Elementor, giro do celular) */
    var enquadrando = false, ultimoTam = '';
    var enquadrar = function (dur) {
      if (!P.length) return;
      map.fitBounds(limitesTudo(), { padding: pad(), duration: dur, essential: true, maxZoom: soPontos ? 9.6 : 16 });
    };
    if ('ResizeObserver' in window) {
      var roMapa = new ResizeObserver(function (en) {
        var r = en[0].contentRect, tam = Math.round(r.width) + 'x' + Math.round(r.height);
        if (tam === ultimoTam) return;
        ultimoTam = tam;
        map.resize(); /* resize() interrompe animações da câmera */
        if (enquadrando) enquadrar(1200);
      });
      roMapa.observe(root.querySelector('.pm-map'));
    }
    map.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-right');
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
    /* Tela cheia amplia o conjunto (painel + mapa); no celular o CSS mostra só o mapa */
    var telaCheia = new maplibregl.FullscreenControl({ container: root });
    map.addControl(telaCheia, 'top-right');
    /* Sites com rolagem suave (Lenis, ex.: plugin MouseWheel Smooth Scroll) capturam a rodinha do mouse
       e, em tela cheia, a lateral não rolava. Só durante a tela cheia, a lateral pede rolagem nativa. */
    var rolagemNativa = function (ligar) {
      [root.querySelector('.pm-side'), listEl].forEach(function (el) {
        if (!el) return;
        if (ligar) el.setAttribute('data-lenis-prevent', ''); else el.removeAttribute('data-lenis-prevent');
      });
    };
    telaCheia.on('fullscreenstart', function () { rolagemNativa(true); });
    telaCheia.on('fullscreenend', function () { rolagemNativa(false); });

    var pad = function () { return window.innerWidth < 860 ? 40 : 70; };
    var limites = function (itens) { var b = new maplibregl.LngLatBounds(); itens.forEach(function (p) { b.extend([p.lng, p.lat]); }); return b; };
    var limitesTudo = function () { var b = limites(P); if (soPontos) return b; Object.keys(areaBounds).forEach(function (k) { b.extend(areaBounds[k]); }); return b; };
    var marcar = function (i) {
      listEl.querySelectorAll('.pm-item').forEach(function (b) { b.classList.toggle('is-on', +b.dataset.i === i); });
      marc.forEach(function (m, j) { m.getElement().classList.toggle('is-on', j === i); });
    };

    var balao = function (p) {
      var h = '<div class="pm-pop" style="--c:' + cor[p.reg] + '">';
      if (p.foto && urlOk(p.foto)) h += '<img src="' + esc(p.foto) + '" alt="" loading="lazy">';
      h += '<h4>' + esc(p.nome) + '</h4>';
      if (p.reg) h += '<span class="reg">' + esc(p.reg) + '</span>';
      if (p.info.some(function (x) { return x.rot.charAt(0) !== '_'; })) {
        h += '<dl>' + p.info.filter(function (x) { return x.rot.charAt(0) !== '_'; }).map(function (x) { return '<dt>' + esc(x.rot) + '</dt><dd>' + esc(x.val) + '</dd>'; }).join('') + '</dl>';
      }
      if (p.txt) h += '<p>' + esc(p.txt) + '</p>';
      if (p.link && urlOk(p.link)) h += '<a href="' + esc(p.link) + '">Saiba mais →</a>';
      return h + '</div>';
    };

    var abrir = function (i) {
      var p = P[i];
      if (!visivel(p)) { ativo = null; sitAtiva = null; local = null; aplicar(true); }
      if (popup) popup.remove();
      popup = new maplibregl.Popup({ offset: bolhas ? Math.round(p.tam / 2) + 4 : [0, -42], maxWidth: '290px', focusAfterOpen: false })
        .setLngLat([p.lng, p.lat]).setHTML(balao(p)).addTo(map);
      popup.on('close', function () { marcar(-1); });
      marcar(i);
      map.flyTo({ center: [p.lng, p.lat], zoom: Math.max(map.getZoom(), agrupar ? 12 : (bolhas ? 11 : 10.5)), speed: 1.1, curve: 1.5, essential: true });
    };

    /* Pontos como GeoJSON (usado no agrupamento) */
    var colecao = function (itens) {
      return { type: 'FeatureCollection', features: itens.map(function (p) {
        return { type: 'Feature', properties: { i: p.i }, geometry: { type: 'Point', coordinates: [p.lng, p.lat] } };
      }) };
    };

    /* Com agrupamento, só os pinos fora de grupos ficam no mapa */
    var sincronizar = function () {
      if (!agrupar || !map.getSource('pm-pontos')) return;
      var agora = {};
      map.querySourceFeatures('pm-pontos').forEach(function (f) { if (!f.properties.cluster) agora[f.properties.i] = true; });
      Object.keys(naTela).forEach(function (k) { if (!agora[k]) { marc[k].remove(); delete naTela[k]; } });
      Object.keys(agora).forEach(function (k) { if (!naTela[k] && marc[k]) { marc[k].addTo(map); naTela[k] = true; } });
    };

    /* Lista: respeita o filtro de região e a busca por nome */
    var renderRegioes = function () {
      var base = P.filter(function (p) { return !sitAtiva || temSit(p, sitAtiva); });
      listEl.innerHTML = regsOrdem.map(function (r, k) {
        var n = base.filter(function (p) { return p.reg === r; }).length;
        var nd = (colSit && comDestaque) ? base.filter(function (p) { return p.reg === r && marcado(p.sit); }).length : 0;
        return '<li' + (n ? '' : ' hidden') + '><button type="button" class="pm-item pm-item-val pm-item-reg' + (ativo === r ? ' is-on' : '') + '" data-r="' + esc(r) + '" aria-pressed="' + (ativo === r) + '" style="--c:' + cor[r] + ';--i:' + k + '">' +
          '<span class="pm-dot"></span><span><b>' + esc(r) + '</b>' + (nd ? '<small>' + fmt(nd) + ' ' + esc(rotDestaque) + '</small>' : '') + '</span>' +
          '<span class="pm-val">' + fmt(n) + '</span></button></li>';
      }).join('');
    };
    /* Lista de locais: pontos com o mesmo nome viram um item (contagem e soma); clicar filtra o local */
    var renderLocais = function () {
      var base = P.filter(function (p) { return (!ativo || p.reg === ativo) && (!sitAtiva || temSit(p, sitAtiva)); });
      var L = {}, nomes = [];
      base.forEach(function (p) {
        if (localIgnorar && norm(p.nome) === localIgnorar) return;
        if (!L[p.nome]) { L[p.nome] = { reg: p.reg, n: 0, soma: 0 }; nomes.push(p.nome); }
        L[p.nome].n++; if (colSomaLista) L[p.nome].soma += num(pegar(p, colSomaLista)) || 0;
      });
      nomes.sort(function (a, b) { return a.localeCompare(b, 'pt-BR'); });
      var rotSoma = root.getAttribute('data-lista-soma-rotulo') || (colSomaLista || '').toLowerCase();
      listEl.innerHTML = nomes.length ? nomes.map(function (nm, k) {
        var x = L[nm], on = local === nm;
        var sub = [colSomaLista ? (x.soma ? fmt(x.soma) + ' ' + rotSoma : 'sem ' + rotSoma) : '', x.reg].filter(Boolean).join(' · ');
        return '<li><button type="button" class="pm-item pm-item-val pm-item-local' + (on ? ' is-on' : '') + '" data-l="' + esc(nm) + '" aria-pressed="' + on + '" style="--c:' + cor[x.reg] + ';--i:' + Math.min(k, 20) + '">' +
          '<span class="pm-dot"></span><span><b>' + esc(nm) + '</b><small>' + esc(sub) + '</small></span>' +
          '<span class="pm-val" title="' + esc(rotPontos) + '">' + fmt(x.n) + '</span></button></li>';
      }).join('') : '<li class="pm-msg pm-vazio">Nenhum resultado.</li>';
    };
    var atualizarLista = function () {
      if (listaLocais) { renderLocais(); return; }
      if (listaRegioes) { renderRegioes(); return; }
      var n = 0;
      listEl.querySelectorAll('.pm-item').forEach(function (b) {
        var p = P[+b.dataset.i];
        var esconder = !visivel(p) || (!!termo && norm(p.nome).indexOf(termo) < 0);
        b.parentNode.hidden = esconder; if (!esconder) n++;
      });
      var vazio = listEl.querySelector('.pm-vazio');
      if (!n && !vazio) listEl.insertAdjacentHTML('beforeend', '<li class="pm-msg pm-vazio">Nenhum resultado.</li>');
      if (n && vazio) vazio.remove();
    };

    /* Números do painel: contam até o valor novo */
    var contar = function (el, para) {
      if (!el) return;
      var de = +el.getAttribute('data-v') || 0, t0 = null;
      el.setAttribute('data-v', para);
      var passo = function (t) {
        if (!t0) t0 = t;
        var k = Math.min(1, (t - t0) / 600), e = 1 - Math.pow(1 - k, 3);
        el.textContent = fmt(Math.round(de + (para - de) * e));
        if (k < 1) requestAnimationFrame(passo);
      };
      requestAnimationFrame(passo);
    };
    var atualizarResumo = function (vis) {
      if (!resumoEl) return;
      var peso = function (p) { return bolhas ? p.valor : 1; };
      var total = vis.reduce(function (a, p) { return a + peso(p); }, 0);
      contar(resumoEl.querySelector('[data-k="total"]'), total);
      contar(resumoEl.querySelector('[data-k="pontos"]'), vis.length);
      var rv = []; vis.forEach(function (p) { if (p.reg && rv.indexOf(p.reg) < 0) rv.push(p.reg); });
      contar(resumoEl.querySelector('[data-k="regioes"]'), rv.length);
      resumoEl.querySelectorAll('[data-k^="soma:"]').forEach(function (el) {
        var c = el.getAttribute('data-k').slice(5);
        contar(el, vis.reduce(function (a, p) { return a + (num(pegar(p, c)) || 0); }, 0));
      });
      resumoEl.querySelectorAll('[data-k^="sit:"]').forEach(function (el) {
        var st = norm(el.getAttribute('data-k').slice(4));
        contar(el, vis.filter(function (p) { return p.sits.some(function (x) { return norm(x) === st; }); }).reduce(function (a, p) { return a + peso(p); }, 0));
      });
      var barra = resumoEl.querySelector('.pm-barra');
      if (!barra) return;
      var sits = []; P.forEach(function (p) { if (p.sit && sits.indexOf(p.sit) < 0) sits.push(p.sit); });
      barra.innerHTML = sits.map(function (st) {
        var v = vis.filter(function (p) { return p.sit === st; }).reduce(function (a, p) { return a + peso(p); }, 0);
        var pct = total ? (v / total * 100) : 0;
        return '<span class="pm-seg' + (marcado(st) ? ' is-andamento' : '') + '" style="width:' + pct.toFixed(2) + '%" title="' + esc(st) + ': ' + fmt(v) + '"></span>';
      }).join('');
      resumoEl.querySelector('.pm-barra-leg').innerHTML = sits.map(function (st) {
        var v = vis.filter(function (p) { return p.sit === st; }).reduce(function (a, p) { return a + peso(p); }, 0);
        return '<span class="' + (marcado(st) ? 'is-andamento' : '') + '"><i></i>' + esc(st) + ': <b>' + fmt(v) + '</b></span>';
      }).join('');
    };

    var aplicar = function (semCamera) {
      if (popup) popup.remove();
      var vis = P.filter(visivel);
      chipsEl.querySelectorAll('.pm-chip').forEach(function (c) { c.setAttribute('aria-pressed', String(c.dataset.r === ativo)); });
      if (sitEl) sitEl.querySelectorAll('.pm-chip').forEach(function (c) { c.setAttribute('aria-pressed', String(c.dataset.s === sitAtiva)); });
      atualizarLista();
      if (agrupar) { if (map.getSource('pm-pontos')) map.getSource('pm-pontos').setData(colecao(vis)); }
      else marc.forEach(function (m, j) { m.getElement().style.display = visivel(P[j]) ? '' : 'none'; });
      atualizarResumo(vis);
      destacarAreas();
      if (vis.length && !semCamera) {
        var b = (!ativo && !sitAtiva && !local) ? limitesTudo() : limites(vis);
        if (ativo && !local && areaBounds[ativo] && !soPontos) b.extend(areaBounds[ativo]);
        map.fitBounds(b, { padding: pad(), maxZoom: local ? 13 : (soPontos ? 9.6 : 10), duration: 1600 });
      }
    };
    /* Áreas: a do filtro ativo ganha destaque; as outras esmaecem */
    var destacarAreas = function () {
      if (!map.getLayer('pm-areas-fill')) return;
      map.setPaintProperty('pm-areas-fill', 'fill-opacity', ativo ? ['case', ['==', ['get', 'nome'], ativo], 0.32, 0.05] : 0.16);
      map.setPaintProperty('pm-areas-linha', 'line-width', ativo ? ['case', ['==', ['get', 'nome'], ativo], 3, 1] : 1.8);
      map.setPaintProperty('pm-areas-linha', 'line-opacity', ativo ? ['case', ['==', ['get', 'nome'], ativo], 1, 0.35] : 0.9);
    };
    var desenharAreas = function (antes) {
      if (!areas) return;
      var corExp = ['match', ['get', 'nome']];
      Object.keys(cor).forEach(function (r) { if (r) corExp.push(r, cor[r]); });
      corExp.push(corUnica);
      if (corExp.length < 4) corExp = corUnica;
      map.addSource('pm-areas', { type: 'geojson', data: areas });
      map.addLayer({ id: 'pm-areas-fill', type: 'fill', source: 'pm-areas', paint: { 'fill-color': corExp, 'fill-opacity': 0.16 } }, antes);
      map.addLayer({ id: 'pm-areas-linha', type: 'line', source: 'pm-areas', layout: { 'line-join': 'round' },
        paint: { 'line-color': corExp, 'line-width': 1.8, 'line-opacity': 0.9 } }, antes);
      map.on('click', 'pm-areas-fill', function (e) {
        if (map.getLayer('pm-grupos') && map.queryRenderedFeatures(e.point, { layers: ['pm-grupos'] }).length) return;
        var nome = e.features[0].properties.nome;
        if (regsOrdem.indexOf(nome) > -1) filtrar(nome);
      });
      map.on('mouseenter', 'pm-areas-fill', function () { map.getCanvas().style.cursor = 'pointer'; });
      map.on('mouseleave', 'pm-areas-fill', function () { map.getCanvas().style.cursor = ''; });
    };
    var filtrar = function (r, semCamera) { ativo = (r && ativo !== r) ? r : null; local = null; aplicar(semCamera); };
    var filtrarLocal = function (nm) { local = (nm && local !== nm) ? nm : null; aplicar(); };
    var filtrarSit = function (st) { sitAtiva = (st && sitAtiva !== st) ? st : null; aplicar(); };

    /* Lateral cheia (painel + filtros): se sobrar pouco espaço para a lista, a lateral inteira rola */
    var ajustarLateral = function () {
      root.classList.remove('pm-rolar-tudo');
      if (window.innerWidth > 860 && listEl.clientHeight < 200) root.classList.add('pm-rolar-tudo');
    };
    window.addEventListener('resize', ajustarLateral);

    /* Ordem da lista: maior valor primeiro ou alfabética */
    var ordenar = function () {
      var itens = Array.prototype.slice.call(listEl.querySelectorAll('.pm-item')).map(function (b) { return b.parentNode; });
      itens.sort(function (a, b) {
        var pa = P[+a.firstChild.dataset.i], pb = P[+b.firstChild.dataset.i];
        if (ordem === 'valor' && pb.valor !== pa.valor) return pb.valor - pa.valor;
        return pa.nome.localeCompare(pb.nome, 'pt-BR');
      });
      itens.forEach(function (li) { listEl.appendChild(li); });
      var vazio = listEl.querySelector('.pm-vazio'); if (vazio) listEl.appendChild(vazio);
      if (ordemEl) ordemEl.querySelectorAll('[data-ordem]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.ordem === ordem)); });
    };

    var montar = function () {
      if (!P.length) { listEl.innerHTML = '<li class="pm-msg">Nenhum ponto encontrado no arquivo de dados.</li>'; return; }
      var regs = [];
      P.forEach(function (p) { if (regs.indexOf(p.reg) < 0) regs.push(p.reg); });
      var fixas = Object.keys(CORES).filter(function (r) { return regs.indexOf(r) > -1; });
      regs = fixas.concat(regs.filter(function (r) { return fixas.indexOf(r) < 0; }));
      regs.forEach(function (r, k) { cor[r] = r ? (CORES[r] || PALETA[k % PALETA.length]) : corUnica; });
      regsOrdem = regs.filter(Boolean);
      P.forEach(function (p, i) {
        p.i = i;
        p.valor = bolhas ? (num(pegar(p, colValor)) || 0) : 0;
        p.sit = colSit ? pegar(p, colSit) : '';
        p.sits = !p.sit ? [] : (sepSit ? p.sit.split(sepSit).map(function (x) { return x.trim(); }).filter(Boolean) : [p.sit]);
      });
      if (bolhas) {
        var vals = P.map(function (p) { return Math.sqrt(p.valor); });
        var vmin = Math.min.apply(null, vals), vmax = Math.max.apply(null, vals);
        P.forEach(function (p) { p.tam = Math.round(16 + (Math.sqrt(p.valor) - vmin) / ((vmax - vmin) || 1) * 40); });
      }

      chipsEl.innerHTML = (regs.length < 2 || !regs[0]) ? '' : regs.map(function (r) {
        var n = P.filter(function (p) { return p.reg === r; }).length;
        return '<button type="button" class="pm-chip" aria-pressed="false" data-r="' + esc(r) + '" style="--c:' + cor[r] + '">' + esc(r) + ' (' + n + ')</button>';
      }).join('');
      if (sitEl && colSit) {
        var sits = []; P.forEach(function (p) { p.sits.forEach(function (st) { if (sits.indexOf(st) < 0) sits.push(st); }); });
        var nSit = function (st) { return P.filter(function (p) { return temSit(p, st); }).length; };
        if (sepSit) sits.sort(function (a, b) { return nSit(b) - nSit(a) || a.localeCompare(b, 'pt-BR'); });
        sitEl.innerHTML = sits.map(function (st) {
          var n = nSit(st);
          return '<button type="button" class="pm-chip pm-chip-sit' + (comDestaque && marcado(st) ? (bolhas ? ' is-andamento' : ' is-destaque') : '') +
            '" aria-pressed="false" data-s="' + esc(st) + '" style="--c:#471F27">' + esc(st) + ' (' + n + ')</button>';
        }).join('');
      }
      if (listaLocais) renderLocais();
      else if (listaRegioes) renderRegioes();
      else listEl.innerHTML = P.map(function (p, i) {
        var sub = bolhas ? [p.reg, p.sit].filter(Boolean).join(' · ')
                         : [p.info.length ? p.info[0].val : '', p.reg].filter(Boolean).join(' · ');
        return '<li><button type="button" class="pm-item' + (bolhas ? ' pm-item-val' : '') + '" data-i="' + i + '" style="--c:' + cor[p.reg] + ';--i:' + Math.min(i, 20) + '">' +
          '<span class="pm-dot' + (concluido(p) ? '' : ' is-andamento') + '"></span><span><b>' + esc(p.nome) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span>' +
          (bolhas ? '<span class="pm-val">' + fmt(p.valor) + '</span>' : '') + '</button></li>';
      }).join('');
      if (bolhas && !listaRegioes && !listaLocais) ordenar();
      ajustarLateral();

      P.forEach(function (p, i) {
        var el = document.createElement('div');
        if (bolhas) {
          el.className = 'pm-bolha-m';
          el.style.setProperty('--c', cor[p.reg]);
          el.style.setProperty('--d', Math.min(i * 40, 1200) + 'ms');
          el.style.width = el.style.height = p.tam + 'px';
          el.style.zIndex = String(200 - p.tam);
          el.setAttribute('role', 'button'); el.setAttribute('tabindex', '0');
          el.setAttribute('aria-label', p.nome + ': ' + fmt(p.valor) + ' ' + rotValor);
          el.innerHTML = '<span class="pm-bolha' + (concluido(p) ? '' : ' is-andamento') + '">' + (p.tam >= 30 ? '<b>' + fmt(p.valor) + '</b>' : '') + '</span>';
          el.addEventListener('click', function (e) { e.stopPropagation(); abrir(i); });
          el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrir(i); } });
          marc.push(new maplibregl.Marker({ element: el, anchor: 'center' }).setLngLat([p.lng, p.lat]).addTo(map));
          return;
        }
        el.className = 'pm-pin' + (colSit && destaque && marcado(p.sit) ? ' is-destaque' : '');
        el.style.setProperty('--c', cor[p.reg]);
        el.style.setProperty('--d', Math.min(i * 70, 1200) + 'ms');
        el.setAttribute('role', 'button'); el.setAttribute('tabindex', '0'); el.setAttribute('aria-label', p.nome);
        el.innerHTML = '<svg class="pm-drop" viewBox="0 0 34 44" width="34" height="44" aria-hidden="true">' +
          '<path d="M17 43C17 43 3 27.5 3 17a14 14 0 0 1 28 0c0 10.5-14 26-14 26z" fill="' + cor[p.reg] + '" stroke="#FBF7ED" stroke-width="2.5"/>' +
          icone + '</svg>';
        el.addEventListener('click', function (e) { e.stopPropagation(); abrir(i); });
        el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrir(i); } });
        var m = new maplibregl.Marker({ element: el, anchor: 'bottom' }).setLngLat([p.lng, p.lat]);
        if (!agrupar) m.addTo(map);
        marc.push(m);
      });

      if (agrupar) {
        map.addSource('pm-pontos', { type: 'geojson', data: colecao(P), cluster: true, clusterRadius: 46, clusterMaxZoom: 10 });
        map.addLayer({ id: 'pm-grupos', type: 'circle', source: 'pm-pontos', filter: ['has', 'point_count'],
          paint: { 'circle-color': corUnica, 'circle-opacity': .92, 'circle-stroke-color': '#FBF7ED', 'circle-stroke-width': 3,
            'circle-radius': ['step', ['get', 'point_count'], 17, 10, 21, 30, 26] } });
        map.addLayer({ id: 'pm-grupos-num', type: 'symbol', source: 'pm-pontos', filter: ['has', 'point_count'],
          layout: { 'text-field': ['get', 'point_count_abbreviated'], 'text-font': ['Noto Sans Bold'], 'text-size': 13, 'text-allow-overlap': true },
          paint: { 'text-color': '#FBF7ED' } });
        map.on('click', 'pm-grupos', function (e) {
          var f = e.features[0];
          map.getSource('pm-pontos').getClusterExpansionZoom(f.properties.cluster_id).then(function (z) {
            map.easeTo({ center: f.geometry.coordinates, zoom: z + 0.3, duration: 700 });
          });
        });
        map.on('mouseenter', 'pm-grupos', function () { map.getCanvas().style.cursor = 'pointer'; });
        map.on('mouseleave', 'pm-grupos', function () { map.getCanvas().style.cursor = ''; });
        map.on('moveend', sincronizar);
        map.on('sourcedata', function (e) { if (e.sourceId === 'pm-pontos' && e.isSourceLoaded) sincronizar(); });
        /* depois da primeira leva, pinos que voltam ao mapa não repetem a queda */
        setTimeout(function () { root.classList.add('pm-sem-queda'); }, 2500);
      }
      if (bolhas) {
        var vs = P.map(function (p) { return p.valor; }).sort(function (a, b) { return a - b; });
        var redondo = function (v) { return v >= 50 ? Math.round(v / 10) * 10 : (v >= 10 ? Math.round(v / 5) * 5 : v); };
        var amostras = [redondo(vs[Math.floor(vs.length * 0.1)]), redondo(vs[Math.floor(vs.length / 2)]), redondo(vs[vs.length - 1])]
          .filter(function (v, k, a) { return v > 0 && a.indexOf(v) === k; });
        var tamDe = function (v) { return Math.round(16 + (Math.sqrt(v) - Math.sqrt(vs[0])) / ((Math.sqrt(vs[vs.length - 1]) - Math.sqrt(vs[0])) || 1) * 40); };
        var leg = document.createElement('div');
        leg.className = 'pm-legenda';
        var h = '<div class="pm-leg-tit">' + esc(rotValor) + '</div><div class="pm-leg-tams">' + amostras.map(function (v) {
          var t = Math.max(10, Math.min(56, tamDe(v)));
          return '<span><i style="width:' + t + 'px;height:' + t + 'px"></i>' + fmt(v) + '</span>';
        }).join('') + '</div>';
        if (colSit) {
          var sitsL = []; P.forEach(function (p) { if (p.sit && sitsL.indexOf(p.sit) < 0) sitsL.push(p.sit); });
          h += '<div class="pm-leg-sits">' + sitsL.map(function (st) {
            return '<span class="' + (marcado(st) ? 'is-andamento' : '') + '"><i></i>' + esc(st) + '</span>';
          }).join('') + '</div>';
        }
        leg.innerHTML = h;
        root.querySelector('.pm-map').appendChild(leg);
      }
      atualizarResumo(P);
      /* enquadramento inicial; se a caixa mudar de tamanho no meio, ele recomeça */
      enquadrando = true;
      enquadrar(2600);
      setTimeout(function () { enquadrando = false; }, 3000);
    };

    chipsEl.addEventListener('click', function (e) { var c = e.target.closest('.pm-chip'); if (c) filtrar(c.dataset.r); });
    listEl.addEventListener('click', function (e) {
      var b = e.target.closest('.pm-item'); if (!b) return;
      if (b.dataset.l !== undefined) filtrarLocal(b.dataset.l); else if (b.dataset.r !== undefined) filtrar(b.dataset.r); else abrir(+b.dataset.i);
    });
    if (busca) busca.addEventListener('input', function () { termo = norm(busca.value); atualizarLista(); });
    var btnTodas = root.querySelector('.pm-todas');
    if (btnTodas) btnTodas.addEventListener('click', function () { ativo = null; sitAtiva = null; local = null; aplicar(); });
    if (sitEl) sitEl.addEventListener('click', function (e) { var c = e.target.closest('.pm-chip'); if (c) filtrarSit(c.dataset.s); });
    if (ordemEl) ordemEl.addEventListener('click', function (e) {
      var b = e.target.closest('[data-ordem]'); if (!b) return;
      ordem = b.dataset.ordem; ordenar();
    });

    /* Botão para recolher / abrir o painel lateral */
    var recolher = document.createElement('button');
    recolher.type = 'button'; recolher.className = 'pm-recolher';
    recolher.setAttribute('aria-expanded', 'true'); recolher.setAttribute('aria-label', 'Recolher painel');
    recolher.innerHTML = '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M9 2 4 7l5 5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    recolher.addEventListener('click', function () {
      var fechado = root.classList.toggle('is-recolhido');
      recolher.setAttribute('aria-expanded', String(!fechado));
      recolher.setAttribute('aria-label', fechado ? 'Abrir painel' : 'Recolher painel');
    });
    root.querySelector('.pm-map').appendChild(recolher);

    var satBtn = root.querySelector('.pm-sat');
    if (satBtn) satBtn.addEventListener('click', function () {
      if (!map.getLayer('pm-satelite')) return;
      var on = satBtn.getAttribute('aria-pressed') !== 'true';
      satBtn.setAttribute('aria-pressed', String(on));
      map.setLayoutProperty('pm-satelite', 'visibility', on ? 'visible' : 'none');
    });

    var dados = obterDados(root);
    var dadosAreas = urlAreas ? fetch(urlAreas).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .catch(function (e) { console.warn('[psa-mapa] Áreas não carregaram:', e.message); return null; }) : Promise.resolve(null);
    map.on('load', function () {
      map.resize();
      var cred = root.querySelector('.maplibregl-ctrl-attrib');
      if (cred) { cred.classList.remove('maplibregl-compact-show'); cred.removeAttribute('open'); }
      pintarBase(map);
      var primeiroRotulo = (map.getStyle().layers.find(function (L) { return L.type === 'symbol'; }) || {}).id;
      map.addSource('pm-satelite', {
        type: 'raster', tiles: [SATELITE], tileSize: 256, maxzoom: 17,
        attribution: 'Imagens © Esri, Maxar, Earthstar Geographics'
      });
      map.addLayer({ id: 'pm-satelite', type: 'raster', source: 'pm-satelite', layout: { visibility: 'none' } }, primeiroRotulo);
      Promise.all([dados, dadosAreas]).then(function (res) {
        P = lerCSV(res[0]); areas = res[1];
        if (areas && areas.features) areas.features.forEach(function (f) {
          var b = new maplibregl.LngLatBounds();
          var junta = function (c) { if (typeof c[0] === 'number') b.extend(c); else c.forEach(junta); };
          junta(f.geometry.coordinates);
          var n = f.properties && f.properties.nome;
          if (n) areaBounds[n] = areaBounds[n] ? areaBounds[n].extend(b) : b;
        });
        montar();
        desenharAreas(primeiroRotulo);
        destacarAreas();
      });
    });
  }

  /* Cria cada mapa só quando ele chega perto da tela (economiza dados e processamento) */
  function iniciarTodos(escopo) {
    if (typeof maplibregl === 'undefined') { console.error('[psa-mapa] MapLibre GL JS não foi carregado.'); return; }
    (escopo || document).querySelectorAll('.psa-mapa:not([data-pm-ok])').forEach(function (root) {
      root.setAttribute('data-pm-ok', '');
      root.setAttribute('data-pm-motor', VERSAO);
      if (!('IntersectionObserver' in window)) return iniciar(root);
      var obs = new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) { obs.disconnect(); iniciar(root); }
      }, { rootMargin: '200px' });
      obs.observe(root);
    });
  }

  var VERSAO = '1.7.0';
  window.PSAMapa = { iniciarTodos: iniciarTodos, lerCSV: lerCSV, versao: VERSAO };

  /* Cada cópia deste arquivo assume só o mapa do próprio widget (o elemento onde o <script> está),
     na hora em que é lida. Assim, vários mapas com versões diferentes convivem na mesma página. */
  var script = document.currentScript;
  var widget = script && script.parentElement;
  if (widget && widget !== document.head && widget !== document.body && widget.querySelector('.psa-mapa:not([data-pm-ok])')) {
    iniciarTodos(widget);
  } else if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { iniciarTodos(document); });
  } else {
    iniciarTodos(document);
  }
})();
