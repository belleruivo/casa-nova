const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const janela = {};
for (const f of ['presentes.js', 'icones.js']) vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8'), { window: janela });
const { PRESENTES, COMODOS } = janela;

const comodos = new Set(COMODOS.map((c) => c.id));
const ids = new Set();
let semUnidades = 0;
for (const p of PRESENTES) {
  assert.match(p.id, /^[a-z0-9-]+$/);
  assert.ok(!ids.has(p.id), 'id repetido ' + p.id);
  ids.add(p.id);
  assert.ok(comodos.has(p.comodo), 'cômodo ' + p.comodo);
  assert.ok(!('faixa' in p), 'sem preço ' + p.id);
  assert.ok([1, 2, 3, 4].includes(p.custo));
  assert.ok(janela.ICONES[p.icone], 'ícone ' + p.icone);
  assert.equal(p.prioridade, undefined);
  assert.ok(Number.isInteger(p.qtd) && p.qtd >= 1 && (p.qtd <= 5 || p.ilimitado));
  assert.ok(p.nome && !/\u2014/.test(p.nome + p.inclui), 'sem travessão');
  semUnidades += p.qtd;
}
// Itens que a Belle já tem não podem estar na lista.
for (const nome of ['sanduicheira', 'rodo ']) {
  assert.ok(!PRESENTES.some((p) => p.nome.toLowerCase().includes(nome)), 'já possui: ' + nome);
}
for (const c of COMODOS) assert.ok(PRESENTES.some((p) => p.comodo === c.id), 'cômodo vazio ' + c.id);

// Arquivos do site não podem ter travessão nem emoji.
const raiz = path.join(__dirname, '..');
for (const f of ['index.html', 'css/estilo.css', 'js/app.js', 'js/config.js', 'js/presentes.js', 'README.md']) {
  const txt = fs.readFileSync(path.join(raiz, f), 'utf8');
  assert.ok(!/\u2014/.test(txt), 'travessão em ' + f);
  assert.ok(!/\p{Extended_Pictographic}/u.test(txt), 'emoji em ' + f);
}

console.log('presentes: ok,', PRESENTES.length, 'itens,', semUnidades, 'unidades');
