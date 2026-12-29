/* Tela do convidado: lista de presentes, reservas e Pix. */
(function () {
  'use strict';

  const CFG = window.CONFIG;
  const COMODOS = window.COMODOS;
  const PRESENTES = window.PRESENTES;
  const Api = window.Api;

  const K_MEUS = 'casa-nova:meus';
  const K_NOME = 'casa-nova:nome';
  const RANK = { alta: 0, media: 1 };
  const ORDEM = {};
  PRESENTES.forEach((p, i) => { ORDEM[p.id] = i; });

  const $ = (sel, raiz) => (raiz || document).querySelector(sel);

  // Cria elementos sem usar innerHTML: textos entram sempre como texto.
  function h(tag, attrs, ...filhos) {
    const el = document.createElement(tag);
    Object.keys(attrs || {}).forEach((k) => {
      const v = attrs[k];
      if (v == null || v === false) return;
      if (k === 'text') el.textContent = v;
      else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    });
    filhos.forEach((f) => {
      if (f == null || f === false) return;
      el.appendChild(typeof f === 'string' ? document.createTextNode(f) : f);
    });
    return el;
  }

  const pend = (v) => typeof v !== 'string' || v.trim() === '' || v.trim().charAt(0) === '[';
  const marca = (v) => (pend(v) ? h('mark', { class: 'pendente', text: v && v.trim() ? v : '[preencher]' }) : document.createTextNode(v));

  const ler = (k, padrao) => {
    try {
      const v = localStorage.getItem(k);
      return v ? JSON.parse(v) : padrao;
    } catch (e) {
      return padrao;
    }
  };
  const gravar = (k, v) => {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch (e) {
      /* sem armazenamento: segue sem salvar */
    }
  };

  const estado = { comodo: 'todos', busca: '', livres: false, contagens: null, falhou: false };
  const faltandoExtra = new Set();

  function restantes(p) {
    if (!estado.contagens) return p.qtd;
    return Math.max(0, p.qtd - (estado.contagens[p.id] || 0));
  }

  const CONTATOS = (Array.isArray(CFG.whatsapp) ? CFG.whatsapp : [])
    .map((c) => ({ nome: c.nome, digitos: String(c.numero || '').replace(/\D/g, '') }))
    .filter((c) => c.digitos.length >= 12);

  function linkContato(c, texto) {
    return 'https://wa.me/' + c.digitos + (texto ? '?text=' + encodeURIComponent(texto) : '');
  }

  // Link do primeiro contato, usado nas mensagens automáticas.
  function linkWa(texto) {
    return CONTATOS.length ? linkContato(CONTATOS[0], texto) : null;
  }

  function montarContatos() {
    ['#contatos-passo', '#contatos-rodape'].forEach((sel) => {
      const el = $(sel);
      if (!el || !CONTATOS.length) return;
      el.append('Fale com a gente: ');
      CONTATOS.forEach((c, i) => {
        if (i) el.append(' · ');
        el.appendChild(h('a', { href: linkContato(c), target: '_blank', rel: 'noopener' }, c.nome + ' no WhatsApp'));
      });
    });
  }

  // ---------- Faixa de rascunho ----------
  function atualizarBanner() {
    const l = [];
    if (pend(CFG.historia.sobreNos)) l.push('frase sobre vocês');
    if (!CONTATOS.length) l.push('WhatsApp');
    if (pend(CFG.pix.chave) || pend(CFG.pix.recebedor)) l.push('chave Pix');
    if (Api.modo === 'demo') l.push('Supabase (reservas de verdade)');
    faltandoExtra.forEach((x) => l.push(x));
    const el = $('#rascunho');
    const rascunho = /^(localhost|127\.0\.0\.1|)$/.test(location.hostname) || /[?&]rascunho\b/.test(location.search);
    el.hidden = !rascunho || l.length === 0;
    el.textContent = l.length ? 'Rascunho do site. Ainda falta preencher: ' + l.join(', ') + '. Veja o arquivo js/config.js.' : '';
  }

  // ---------- Topo, fotos ----------
  function montarTopo() {
    const a = CFG.nomes[0];
    const b = CFG.nomes[1];
    document.title = 'Chá de casa nova da ' + a + ' e da ' + b;
    $('#monograma').textContent = a.charAt(0) + ' + ' + b.charAt(0);
    $('#nomes').textContent = a + ' e ' + b;
    $('#nomes-rodape').textContent = a + ' & ' + b;

    const q = $('#quando');
    const partes = [CFG.evento.data, CFG.evento.horario, CFG.evento.local].filter((x) => typeof x === 'string' && x.trim());
    q.textContent = partes.join(' · ');
    q.hidden = partes.length === 0;
    const sn = $('#sobre-nos');
    if (!pend(CFG.historia.sobreNos)) {
      sn.textContent = CFG.historia.sobreNos;
      sn.hidden = false;
    }
  }

  function polaroid(foto, giro, vazio) {
    const area = h('div', { class: 'foto', 'data-vazia': vazio });
    const img = h('img', { src: foto.src, alt: foto.alt || '', loading: 'lazy', decoding: 'async' });
    img.addEventListener('error', () => {
      img.remove();
      area.classList.add('vazia');
      faltandoExtra.add('fotos');
      atualizarBanner();
    });
    area.appendChild(img);
    return h('figure', { class: 'polaroid', style: '--giro:' + giro + 'deg' }, area, h('figcaption', { text: foto.legenda || '' }));
  }

  function montarFotos() {
    $('#slot-capa').appendChild(polaroid(CFG.fotos.capa, -2, 'foto de vocês duas aqui'));
    const giros = [-2, 2.5, -1.5];
    CFG.fotos.historia.forEach((f, i) => {
      $('#slots-historia').appendChild(polaroid(f, giros[i % giros.length], 'foto ' + (i + 1)));
    });
  }

  // ---------- Filtros ----------
  function chip(grupo, valor, texto, classe) {
    return h('button', {
      type: 'button',
      class: 'etq' + (classe ? ' ' + classe : ''),
      'data-grupo': grupo,
      'data-valor': String(valor),
      'aria-pressed': 'false',
      onclick: () => {
        estado.comodo = valor;
        sincronizarFiltros();
        renderLista();
      }
    }, texto);
  }

  function sincronizarFiltros() {
    document.querySelectorAll('.etq[data-grupo="comodo"]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.valor === String(estado.comodo)));
    });
  }

  function montarFiltros() {
    const c = $('#f-comodo');
    c.appendChild(chip('comodo', 'todos', 'Tudo'));
    COMODOS.forEach((x) => c.appendChild(chip('comodo', x.id, x.nome)));
    $('#f-busca').addEventListener('input', (e) => { estado.busca = normalizar(e.target.value); renderLista(); });
    $('#f-livres').addEventListener('change', (e) => { estado.livres = e.target.checked; renderLista(); });
    sincronizarFiltros();
  }

  const normalizar = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

  // ---------- Lista ----------
  const ICONES = {
    cozinha: ['M10 22h28v12a6 6 0 0 1-6 6H16a6 6 0 0 1-6-6z', 'M6 27h4M38 27h4', 'M14 22v-3h20v3', 'M24 19v-4'],
    limpeza: ['M12 17h24l-3 23H15z', 'M14 17c0-9 20-9 20 0'],
    sala: ['M6 26a4 4 0 0 1 8 0v4h20v-4a4 4 0 0 1 8 0v10H6z', 'M14 26v-8a4 4 0 0 1 4-4h12a4 4 0 0 1 4 4v8', 'M10 36v3M38 36v3'],
    quarto: ['M6 38V12', 'M6 28h36v10', 'M42 28v-5a5 5 0 0 0-5-5H20v10'],
    banheiro: ['M24 8c8 10 12 16 12 22a12 12 0 0 1-24 0c0-6 4-12 12-22z']
  };
  function icone(comodo) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 48 48');
    svg.setAttribute('aria-hidden', 'true');
    (ICONES[comodo] || ICONES.cozinha).forEach((d) => {
      const p = document.createElementNS(ns, 'path');
      p.setAttribute('d', d);
      svg.appendChild(p);
    });
    return svg;
  }
  // Foto opcional em fotos/itens/<id>.jpg. Sem foto, fica o desenho do cômodo.
  function miniatura(p) {
    const caixa = h('div', { class: 'thumb' }, icone(p.comodo));
    const img = h('img', { src: 'fotos/itens/' + p.id + '.jpg', alt: '', loading: 'lazy', decoding: 'async' });
    img.addEventListener('error', () => img.remove());
    caixa.appendChild(img);
    return caixa;
  }

  function cartao(p) {
    const sobra = restantes(p);
    const esgotado = sobra === 0;
    const corpo = h('div', { class: 'corpo' },
      h('h4', { text: p.nome }),
      p.inclui ? h('p', { class: 'inclui', text: p.inclui }) : null,
      p.qtd > 1 && !p.ilimitado && estado.contagens && !esgotado ? h('p', { class: 'faltam', text: 'Ainda faltam ' + sobra + ' de ' + p.qtd }) : null
    );
    const art = h('article', { class: 'presente', 'data-estado': esgotado ? 'esgotado' : 'livre' }, miniatura(p), corpo);
    if (esgotado) {
      art.appendChild(h('span', { class: 'carimbo', text: 'Reservado' }));
    } else {
      art.appendChild(h('button', { type: 'button', class: 'btn btn-card', 'aria-label': 'Vou dar: ' + p.nome, onclick: () => abrirReserva(p) }, 'Vou dar este'));
      if (p.grande) {
        art.appendChild(h('p', { class: 'ajuda' }, 'Ou ', h('a', { href: '#pix' }, 'ajude com um valor no Pix'), '.'));
      }
    }
    return art;
  }

  function renderLista() {
    const raiz = $('#lista');
    raiz.textContent = '';
    let visiveis = 0;
    COMODOS.forEach((c) => {
      if (estado.comodo !== 'todos' && estado.comodo !== c.id) return;
      const itens = PRESENTES
        .filter((p) => p.comodo === c.id)
        .filter((p) => !estado.livres || restantes(p) > 0)
        .filter((p) => !estado.busca || normalizar(p.nome + ' ' + p.inclui).includes(estado.busca))
        .sort((a, b) => (restantes(a) === 0) - (restantes(b) === 0) || RANK[a.prioridade] - RANK[b.prioridade] || ORDEM[a.id] - ORDEM[b.id]);
      if (!itens.length) return;
      visiveis += itens.length;
      raiz.appendChild(h('section', { class: 'comodo', 'aria-labelledby': 'c-' + c.id },
        h('h3', { id: 'c-' + c.id }, c.nome, h('small', { text: itens.length + (itens.length === 1 ? ' presente' : ' presentes') })),
        h('div', { class: 'grade' }, ...itens.map(cartao))
      ));
    });
    $('#vazio').hidden = visiveis > 0;
  }

  function renderProgresso() {
    const el = $('#progresso');
    if (!estado.contagens) {
      el.hidden = true;
      return;
    }
    let total = 0;
    let feitos = 0;
    PRESENTES.forEach((p) => {
      const unidades = p.ilimitado ? 1 : p.qtd;
      total += unidades;
      feitos += Math.min(unidades, estado.contagens[p.id] || 0);
    });
    const pct = Math.round((feitos / total) * 100);
    el.hidden = false;
    $('#progresso-texto').textContent = feitos + ' de ' + total + ' presentes já têm dono';
    const barra = $('#progresso-barra');
    barra.setAttribute('aria-valuenow', String(pct));
    barra.firstElementChild.style.width = pct + '%';
  }

  function renderAviso() {
    const el = $('#aviso-reservas');
    el.textContent = '';
    if (estado.falhou) {
      el.appendChild(document.createTextNode('Não consegui carregar as reservas agora, então alguns presentes podem já ter dono. '));
      const wa = linkWa('Oi! Quero reservar um presente do chá de casa nova.');
      el.appendChild(wa ? h('a', { href: wa, target: '_blank', rel: 'noopener' }, 'Reserve pelo WhatsApp.') : document.createTextNode('Tente de novo em instantes.'));
      el.hidden = false;
    } else if (Api.modo === 'demo') {
      el.textContent = 'Modo de demonstração: as reservas ficam só neste aparelho e ainda não são salvas de verdade.';
      el.hidden = false;
    } else {
      el.hidden = true;
    }
  }

  let carregando = false;
  async function carregarContagens() {
    if (carregando) return;
    carregando = true;
    const antes = JSON.stringify([estado.contagens, estado.falhou]);
    try {
      estado.contagens = await Api.contagens();
      estado.falhou = false;
    } catch (e) {
      estado.falhou = true;
    } finally {
      carregando = false;
    }
    if (antes === JSON.stringify([estado.contagens, estado.falhou])) return;
    renderAviso();
    renderProgresso();
    renderLista();
  }

  // ---------- Diálogos ----------
  const dlg = $('#dlg');
  dlg.addEventListener('click', (e) => {
    if (e.target === dlg) dlg.close();
  });
  function abrir(conteudo) {
    dlg.textContent = '';
    dlg.appendChild(conteudo);
    if (!dlg.open) dlg.showModal();
  }

  function viewReserva(p) {
    const erro = h('p', { class: 'erro', role: 'alert', hidden: true });
    const campoNome = h('input', { id: 'campo-nome', class: 'campo', type: 'text', required: true, minlength: '2', maxlength: '80', autocomplete: 'name', value: ler(K_NOME, '') });
    const campoRecado = h('textarea', { id: 'campo-recado', class: 'campo', rows: '3', maxlength: '300' });
    const armadilha = h('input', { class: 'armadilha', type: 'text', name: 'site', tabindex: '-1', autocomplete: 'off', 'aria-hidden': 'true' });
    const botao = h('button', { type: 'submit', class: 'btn' }, 'Confirmar reserva');

    function mostrarErro(...partes) {
      erro.replaceChildren(...partes);
      erro.hidden = false;
    }
    function erroRede() {
      const wa = linkWa('Oi! Quero reservar o presente "' + p.nome + '" do chá de casa nova.');
      mostrarErro('Não consegui salvar agora. Tente de novo em instantes', wa ? h('span', {}, ' ou ', h('a', { href: wa, target: '_blank', rel: 'noopener' }, 'reserve pelo WhatsApp'), '.') : '.');
    }

    const form = h('form', {
      class: 'form',
      novalidate: true,
      onsubmit: async (e) => {
        e.preventDefault();
        if (armadilha.value) return;
        const nome = campoNome.value.trim();
        if (nome.length < 2) {
          mostrarErro('Escreva seu nome para reservar.');
          campoNome.focus();
          return;
        }
        erro.hidden = true;
        botao.disabled = true;
        botao.textContent = 'Reservando...';
        try {
          const token = await Api.reservar(p.id, nome, campoRecado.value.trim());
          gravar(K_NOME, nome);
          const meus = ler(K_MEUS, []);
          meus.push({ token: token, id: p.id, nome: p.nome });
          gravar(K_MEUS, meus);
          atualizarFlutuante();
          await carregarContagens();
          abrir(viewConfirmacao(p, nome));
        } catch (err) {
          botao.disabled = false;
          botao.textContent = 'Confirmar reserva';
          if (err && err.codigo === 'esgotado') {
            mostrarErro('Alguém acabou de reservar este presente. Escolha outro, por favor.');
            carregarContagens();
          } else if (err && err.codigo === 'invalido') {
            mostrarErro('Confira o seu nome e tente de novo.');
          } else {
            erroRede();
          }
        }
      }
    },
      h('label', { for: 'campo-nome' }, 'Seu nome'),
      campoNome,
      h('label', { for: 'campo-recado' }, 'Recado para a gente ', h('span', { class: 'dica', text: '(opcional)' })),
      campoRecado,
      armadilha,
      erro,
      h('div', { class: 'dlg-acoes' }, botao, h('button', { type: 'button', class: 'btn btn-sec', onclick: () => dlg.close() }, 'Voltar'))
    );

    return h('div', { class: 'dlg' },
      h('h2', { text: 'Vou dar: ' + p.nome }),
      p.inclui ? h('p', { class: 'inclui', text: p.inclui }) : null,
      h('p', { class: 'sub', text: 'Só quem organiza o chá vê o seu nome.' }),
      form
    );
  }

  function viewConfirmacao(p, nome) {
    const primeiro = nome.split(/\s+/)[0];
    const msg = 'Oi! Reservei o presente "' + p.nome + '" no site do chá de casa nova. Meu nome é ' + nome + '.';
    return h('div', { class: 'dlg' },
      h('h2', { text: 'Reservado, ' + primeiro + '!' }),
      h('p', { class: 'sub' }, 'O presente ', h('strong', { text: p.nome }), ' agora está marcado para você. Isso significa muito para a gente.'),
      h('p', { class: 'sub' }, 'Se mudar de ideia, toque em “Meus presentes”, no canto da tela, para cancelar.'),
      h('div', { class: 'dlg-acoes' },
        ...CONTATOS.map((c) => h('a', { class: 'btn', href: linkContato(c, msg), target: '_blank', rel: 'noopener' }, 'Combinar com a ' + c.nome)),
        h('button', { type: 'button', class: CONTATOS.length ? 'btn btn-sec' : 'btn', onclick: () => dlg.close() }, 'Escolher outro presente')
      )
    );
  }

  function abrirReserva(p) {
    abrir(viewReserva(p));
  }

  function viewMeus() {
    const meus = ler(K_MEUS, []);
    const lista = h('ul', { class: 'meus-lista' });
    const erro = h('p', { class: 'erro', role: 'alert', hidden: true });
    meus.forEach((m) => {
      const botao = h('button', { type: 'button', class: 'btn btn-sec btn-peq' }, 'Cancelar reserva');
      let confirmando = false;
      botao.addEventListener('click', async () => {
        if (!confirmando) {
          confirmando = true;
          botao.textContent = 'Tem certeza? Cancelar';
          botao.className = 'btn btn-perigo btn-peq';
          return;
        }
        botao.disabled = true;
        botao.textContent = 'Cancelando...';
        try {
          await Api.cancelar(m.token);
          gravar(K_MEUS, ler(K_MEUS, []).filter((x) => x.token !== m.token));
          atualizarFlutuante();
          await carregarContagens();
          if (ler(K_MEUS, []).length) abrir(viewMeus());
          else dlg.close();
        } catch (e) {
          botao.disabled = false;
          confirmando = false;
          botao.textContent = 'Cancelar reserva';
          botao.className = 'btn btn-sec btn-peq';
          erro.textContent = 'Não consegui cancelar agora. Tente de novo em instantes ou chame a gente.';
          erro.hidden = false;
        }
      });
      lista.appendChild(h('li', {}, h('strong', { text: m.nome }), botao));
    });
    return h('div', { class: 'dlg' },
      h('h2', { text: 'Meus presentes' }),
      h('p', { class: 'sub', text: 'Presentes que você reservou neste aparelho.' }),
      lista,
      erro,
      h('div', { class: 'dlg-acoes' }, h('button', { type: 'button', class: 'btn', onclick: () => dlg.close() }, 'Fechar'))
    );
  }

  function atualizarFlutuante() {
    const n = ler(K_MEUS, []).length;
    const b = $('#btn-meus');
    b.hidden = n === 0;
    b.textContent = 'Meus presentes (' + n + ')';
  }

  // ---------- Pix ----------
  const estadoPix = { valor: null };
  const VALORES_PIX = [];
  const brl = (n) => 'R$ ' + n.toFixed(2).replace('.', ',');

  function lerValor(txt) {
    let s = String(txt).replace(/[^\d.,]/g, '');
    if (!s) return null;
    s = s.indexOf(',') >= 0 ? s.replace(/\./g, '').replace(',', '.') : s;
    const n = parseFloat(s);
    return isFinite(n) && n >= 1 && n <= 99999 ? Math.round(n * 100) / 100 : null;
  }

  function qrSvg(texto) {
    const q = window.qrcode(0, 'M');
    q.addData(texto);
    q.make();
    const n = q.getModuleCount();
    const borda = 2;
    let d = '';
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (q.isDark(r, c)) d += 'M' + (c + borda) + ',' + (r + borda) + 'h1v1h-1z';
      }
    }
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + (n + borda * 2) + ' ' + (n + borda * 2));
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'QR code do Pix');
    svg.setAttribute('shape-rendering', 'crispEdges');
    const path = document.createElementNS(ns, 'path');
    path.setAttribute('d', d);
    path.setAttribute('fill', '#3B1E2B');
    svg.appendChild(path);
    return svg;
  }

  async function copiar(texto, botao, rotulo, campo) {
    try {
      await navigator.clipboard.writeText(texto);
      botao.textContent = 'Copiado!';
    } catch (e) {
      $('#pix-detalhes').open = true;
      if (campo) {
        campo.focus();
        if (campo.select) campo.select();
      }
      botao.textContent = 'Copie o texto abaixo';
    }
    setTimeout(() => { botao.textContent = rotulo; }, 2600);
  }

  function atualizarPix() {
    const pronto = !pend(CFG.pix.chave) && !pend(CFG.pix.recebedor) && window.Pix;
    const qr = $('#pix-qr');
    const botoes = [$('#pix-copiar'), $('#pix-copiar-chave')];
    qr.textContent = '';
    $('#pix-valor-txt').textContent = '';
    if (!pronto) {
      qr.className = 'qr vazio';
      qr.textContent = 'O QR code do Pix aparece aqui';
      botoes.forEach((b) => { b.disabled = true; });
      return;
    }
    botoes.forEach((b) => { b.disabled = false; });
    const codigo = window.Pix.gerar({ chave: CFG.pix.chave, nome: CFG.pix.recebedor, cidade: CFG.pix.cidade, valor: estadoPix.valor });
    $('#pix-codigo').value = codigo;
    if (typeof window.qrcode === 'function') {
      qr.className = 'qr';
      qr.appendChild(qrSvg(codigo));
    } else {
      qr.className = 'qr vazio';
      qr.textContent = 'Use o código copia e cola';
    }
    $('#pix-valor-txt').textContent = estadoPix.valor ? 'Valor: ' + brl(estadoPix.valor) : 'Valor livre: você digita no app do banco';
  }

  function montarPix() {
    $('#pix-recebedor').appendChild(marca(CFG.pix.recebedor));
    $('#pix-chave').appendChild(marca(CFG.pix.chave));

    const grupo = $('#pix-valores');
    const livre = h('button', { type: 'button', class: 'etq', 'aria-pressed': 'true' }, 'Valor livre');
    const botoes = [livre];
    function marcar(ativo) {
      botoes.forEach((b) => b.setAttribute('aria-pressed', String(b === ativo)));
    }
    livre.addEventListener('click', () => {
      estadoPix.valor = null;
      $('#pix-outro').value = '';
      marcar(livre);
      atualizarPix();
    });
    if (VALORES_PIX.length) grupo.appendChild(livre); else grupo.hidden = true;
    VALORES_PIX.forEach((v) => {
      const b = h('button', { type: 'button', class: 'etq', 'aria-pressed': 'false' }, 'R$ ' + v);
      b.addEventListener('click', () => {
        estadoPix.valor = v;
        $('#pix-outro').value = '';
        marcar(b);
        atualizarPix();
      });
      botoes.push(b);
      grupo.appendChild(b);
    });
    $('#pix-outro').addEventListener('input', (e) => {
      estadoPix.valor = lerValor(e.target.value);
      marcar(estadoPix.valor ? null : livre);
      atualizarPix();
    });

    $('#pix-copiar').addEventListener('click', (e) => copiar($('#pix-codigo').value, e.currentTarget, 'Copiar código Pix', $('#pix-codigo')));
    $('#pix-copiar-chave').addEventListener('click', (e) => copiar(CFG.pix.chave, e.currentTarget, 'Copiar chave Pix', null));

    const wa = linkWa('Oi! Acabei de enviar um Pix para o chá de casa nova.');
    if (wa) {
      $('#pix-avisar').append('Depois de enviar, se quiser, ', h('a', { href: wa, target: '_blank', rel: 'noopener' }, 'conte pra gente'), '.');
    }
    atualizarPix();
  }

  // ---------- Início ----------
  function iniciar() {
    montarTopo();
    montarFotos();
    montarFiltros();
    renderLista();
    montarPix();
    atualizarFlutuante();
    atualizarBanner();
    renderAviso();
    $('#btn-meus').addEventListener('click', () => abrir(viewMeus()));
    montarContatos();
    carregarContagens();
    document.addEventListener('visibilitychange', () => { if (!document.hidden) carregarContagens(); });
    setInterval(() => { if (!document.hidden) carregarContagens(); }, 30000);
  }

  iniciar();
})();
