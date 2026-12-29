const assert = require('node:assert/strict');
const Pix = require('../js/pix.js');

// Valor de referência do CRC-16/CCITT-FALSE.
assert.equal(Pix.crc16('123456789'), 0x29b1);

function tlvs(s) {
  const out = {};
  let i = 0;
  while (i < s.length) {
    const id = s.slice(i, i + 2);
    const len = parseInt(s.slice(i + 2, i + 4), 10);
    assert.ok(len >= 0 && i + 4 + len <= s.length, 'TLV quebrado em ' + i);
    out[id] = s.slice(i + 4, i + 4 + len);
    i += 4 + len;
  }
  assert.equal(i, s.length);
  return out;
}

function conferir(codigo) {
  const corpo = codigo.slice(0, -4);
  assert.equal(codigo.slice(-4), Pix.crc16(corpo).toString(16).toUpperCase().padStart(4, '0'));
  assert.ok(corpo.endsWith('6304'));
  return tlvs(codigo);
}

const livre = Pix.gerar({ chave: 'a1b2c3d4-e5f6-4711-8899-aabbccddeeff', nome: 'Belle Ruivo dos Santos', cidade: 'São Paulo' });
let t = conferir(livre);
assert.equal(t['00'], '01');
assert.equal(t['52'], '0000');
assert.equal(t['53'], '986');
assert.equal(t['54'], undefined);
assert.equal(t['58'], 'BR');
assert.equal(t['59'], 'BELLE RUIVO DOS SANTOS');
assert.equal(t['60'], 'SAO PAULO');
assert.equal(t['62'], '0503***');
const conta = tlvs(t['26']);
assert.equal(conta['00'], 'br.gov.bcb.pix');
assert.equal(conta['01'], 'a1b2c3d4-e5f6-4711-8899-aabbccddeeff');

const com = Pix.gerar({ chave: 'casa@exemplo.com', nome: 'Regina', cidade: 'Sao Paulo', valor: 50 });
t = conferir(com);
assert.equal(t['54'], '50.00');

const cent = Pix.gerar({ chave: 'casa@exemplo.com', nome: 'Regina', cidade: 'Sao Paulo', valor: 12.5 });
assert.equal(conferir(cent)['54'], '12.50');

// Nome longo e com acento é cortado e limpo.
const longo = Pix.gerar({ chave: 'x@y.com', nome: 'Maria Conceição Aparecida de Albuquerque', cidade: 'Ribeirão Preto Paulista' });
t = conferir(longo);
assert.ok(t['59'].length <= 25 && /^[A-Z0-9 ]+$/.test(t['59']));
assert.ok(t['60'].length <= 15);

assert.throws(() => Pix.gerar({ chave: '', nome: 'A', cidade: 'B' }));
assert.throws(() => Pix.gerar({ chave: 'x', nome: '', cidade: 'B' }));

console.log('pix: ok');
console.log(livre);
