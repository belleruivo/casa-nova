/*
  Reservas de presentes.

  Com o Supabase configurado, tudo é gravado no banco e vale para todo mundo.
  Sem configuração (ou com os valores entre colchetes), entra o modo demonstração:
  as reservas ficam só neste aparelho e algumas já vêm marcadas de exemplo.
*/
(function () {
  'use strict';

  var cfg = (window.CONFIG && window.CONFIG.supabase) || {};
  function preenchido(v) {
    return typeof v === 'string' && v.trim() !== '' && v.trim().charAt(0) !== '[';
  }
  var configurado = preenchido(cfg.url) && preenchido(cfg.chave);

  function falha(codigo) {
    var e = new Error(codigo);
    e.codigo = codigo;
    return e;
  }

  // ---------- Supabase ----------
  var cliente = null;
  function obterCliente() {
    if (cliente) return cliente;
    if (!window.supabase || !window.supabase.createClient) return null;
    // Aceita a URL colada com /rest/v1 ou com barra no final.
    var url = cfg.url.trim().replace(/\/rest\/v1\/?$/, '').replace(/\/+$/, '');
    cliente = window.supabase.createClient(url, cfg.chave.trim(), {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
    });
    return cliente;
  }

  var real = {
    contagens: async function () {
      var c = obterCliente();
      if (!c) throw falha('rede');
      var r = await c.rpc('contagens');
      if (r.error) throw falha('rede');
      var mapa = {};
      (r.data || []).forEach(function (l) {
        mapa[l.presente_id] = l.reservados;
      });
      return mapa;
    },
    reservar: async function (id, nome, recado) {
      var c = obterCliente();
      if (!c) throw falha('rede');
      var r = await c.rpc('reservar', { p_presente: id, p_nome: nome, p_recado: recado || null });
      if (r.error) {
        var m = String(r.error.message || '');
        if (/esgotado/.test(m)) throw falha('esgotado');
        if (/nome_invalido/.test(m)) throw falha('invalido');
        throw falha('rede');
      }
      return r.data;
    },
    cancelar: async function (token) {
      var c = obterCliente();
      if (!c) throw falha('rede');
      var r = await c.rpc('cancelar_reserva', { p_token: token });
      if (r.error) throw falha('rede');
      return r.data === true;
    }
  };

  // ---------- Demonstração ----------
  var CHAVE_DEMO = 'casa-nova:demo';
  var SEMENTE = { 'jogo-panelas': 1, 'jogo-pratos': 1, 'panos-prato': 1, cabides: 2, microondas: 1, toalhas: 1, 'tabua-corte': 1 };
  var demoReservas = [];
  try {
    demoReservas = JSON.parse(localStorage.getItem(CHAVE_DEMO)) || [];
  } catch (e) {
    demoReservas = [];
  }
  function gravarDemo() {
    try {
      localStorage.setItem(CHAVE_DEMO, JSON.stringify(demoReservas));
    } catch (e) {
      /* sem armazenamento: segue só na memória */
    }
  }
  function esperar(ms) {
    return new Promise(function (ok) {
      setTimeout(ok, ms);
    });
  }
  function contar(id) {
    return (
      (SEMENTE[id] || 0) +
      demoReservas.filter(function (r) {
        return r.id === id;
      }).length
    );
  }

  var demo = {
    contagens: async function () {
      var mapa = {};
      Object.keys(SEMENTE).forEach(function (id) {
        mapa[id] = SEMENTE[id];
      });
      demoReservas.forEach(function (r) {
        mapa[r.id] = (mapa[r.id] || 0) + 1;
      });
      return mapa;
    },
    reservar: async function (id, nome) {
      await esperar(350);
      var item = (window.PRESENTES || []).filter(function (p) {
        return p.id === id;
      })[0];
      if (!item) throw falha('rede');
      if (contar(id) >= item.qtd) throw falha('esgotado');
      var token = 'demo-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
      demoReservas.push({ token: token, id: id, nome: nome });
      gravarDemo();
      return token;
    },
    cancelar: async function (token) {
      await esperar(250);
      var antes = demoReservas.length;
      demoReservas = demoReservas.filter(function (r) {
        return r.token !== token;
      });
      gravarDemo();
      return demoReservas.length < antes;
    }
  };

  var impl = configurado ? real : demo;
  window.Api = {
    modo: configurado ? 'supabase' : 'demo',
    contagens: impl.contagens,
    reservar: impl.reservar,
    cancelar: impl.cancelar
  };
})();
