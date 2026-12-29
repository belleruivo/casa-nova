/*
  Gera o código Pix "copia e cola" (BR Code estático) a partir da chave, do nome e da cidade.
  Funciona no navegador (window.Pix) e no Node (require), para poder ser testado.
*/
(function (raiz) {
  'use strict';

  function tlv(id, valor) {
    var v = String(valor);
    return id + String(v.length).padStart(2, '0') + v;
  }

  // CRC-16/CCITT-FALSE: polinômio 0x1021, valor inicial 0xFFFF.
  function crc16(texto) {
    var crc = 0xffff;
    for (var i = 0; i < texto.length; i++) {
      crc ^= texto.charCodeAt(i) << 8;
      for (var j = 0; j < 8; j++) {
        crc = crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1;
        crc &= 0xffff;
      }
    }
    return crc;
  }

  // O padrão pede só ASCII: tira acentos e símbolos, deixa em maiúsculas.
  function limpar(texto, max) {
    return String(texto || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^A-Za-z0-9 ]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .toUpperCase()
      .slice(0, max)
      .trim();
  }

  function gerar(dados) {
    var chave = String((dados && dados.chave) || '').trim();
    var nome = limpar(dados && dados.nome, 25);
    var cidade = limpar(dados && dados.cidade, 15);
    var valor = dados && dados.valor;

    if (!chave) throw new Error('Falta a chave Pix.');
    if (chave.length > 77) throw new Error('Chave Pix longa demais.');
    if (!nome) throw new Error('Falta o nome de quem recebe.');
    if (!cidade) throw new Error('Falta a cidade.');

    var conta = tlv('00', 'br.gov.bcb.pix') + tlv('01', chave);
    var payload = tlv('00', '01') + tlv('26', conta) + tlv('52', '0000') + tlv('53', '986');
    if (typeof valor === 'number' && isFinite(valor) && valor > 0 && valor < 1000000) {
      payload += tlv('54', valor.toFixed(2));
    }
    payload += tlv('58', 'BR') + tlv('59', nome) + tlv('60', cidade) + tlv('62', tlv('05', '***'));
    payload += '6304';
    return payload + crc16(payload).toString(16).toUpperCase().padStart(4, '0');
  }

  var api = { gerar: gerar, crc16: crc16, limpar: limpar };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else raiz.Pix = api;
})(typeof window !== 'undefined' ? window : this);
