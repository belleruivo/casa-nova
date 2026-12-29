// Lê js/presentes.js e escreve supabase/seed-presentes.sql.
// Uso: npm run seed
import { readFileSync, writeFileSync } from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const codigo = readFileSync(join(raiz, 'js', 'presentes.js'), 'utf8');
const janela = {};
vm.runInNewContext(codigo, { window: janela });

const lista = janela.PRESENTES;
if (!Array.isArray(lista) || !lista.length) throw new Error('PRESENTES vazio.');

const ids = new Set();
for (const p of lista) {
  if (!/^[a-z0-9-]+$/.test(p.id)) throw new Error('id inválido: ' + p.id);
  if (ids.has(p.id)) throw new Error('id repetido: ' + p.id);
  ids.add(p.id);
  if (!Number.isInteger(p.qtd) || p.qtd < 1) throw new Error('qtd inválida: ' + p.id);
}

const linhas = lista.map((p) => `  ('${p.id}', ${p.qtd})`).join(',\n');
const sql = `-- Gerado por scripts/gerar-seed.mjs. Não edite à mão: rode "npm run seed".
-- Pode rodar de novo quando mudar a lista. As reservas existentes são mantidas.

insert into public.presentes (id, quantidade) values
${linhas}
on conflict (id) do update set quantidade = excluded.quantidade;
`;

writeFileSync(join(raiz, 'supabase', 'seed-presentes.sql'), sql);
console.log('seed-presentes.sql gerado com ' + lista.length + ' presentes.');
