// Manda por e-mail as reservas das últimas 24 horas. Se não houver nenhuma, não manda nada.
// Roda todo dia pelo GitHub Actions (.github/workflows/resumo-diario.yml).
// Variáveis: SUPABASE_URL, SUPABASE_SECRET_KEY, RESEND_API_KEY, EMAIL_PARA
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const { SUPABASE_URL, SUPABASE_SECRET_KEY, RESEND_API_KEY, EMAIL_PARA } = process.env;
const RESEND_URL = process.env.RESEND_URL || 'https://api.resend.com/emails';
for (const [k, v] of Object.entries({ SUPABASE_URL, SUPABASE_SECRET_KEY, RESEND_API_KEY, EMAIL_PARA })) {
  if (!v) { console.error('Falta a variável ' + k); process.exit(1); }
}

const ctx = { window: {} };
vm.runInNewContext(readFileSync(new URL('../js/presentes.js', import.meta.url), 'utf8'), ctx);
const nomes = Object.fromEntries(ctx.window.PRESENTES.map((p) => [p.id, p.nome]));

const base = SUPABASE_URL.replace(/\/rest\/v1\/?$/, '').replace(/\/$/, '');
const desde = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
const headers = { apikey: SUPABASE_SECRET_KEY };
if (SUPABASE_SECRET_KEY.startsWith('eyJ')) headers.Authorization = 'Bearer ' + SUPABASE_SECRET_KEY;

const r = await fetch(`${base}/rest/v1/reservas?select=presente_id,nome,recado,criado_em&criado_em=gte.${encodeURIComponent(desde)}&order=criado_em.asc`, { headers });
if (!r.ok) { console.error('Supabase respondeu ' + r.status + ': ' + (await r.text())); process.exit(1); }
const linhas = await r.json();
console.log('Reservas nas últimas 24h: ' + linhas.length);
if (!linhas.length) process.exit(0);

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const hora = (iso) => new Date(iso).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
const itens = linhas.map((l) =>
  `<li><strong>${esc(nomes[l.presente_id] || l.presente_id)}</strong><br>${esc(l.nome)} (${hora(l.criado_em)})` +
  (l.recado ? `<br><em>"${esc(l.recado)}"</em>` : '') + '</li>').join('');
const html = `<p>${linhas.length === 1 ? '1 reserva nova' : linhas.length + ' reservas novas'} no chá de casa nova:</p><ul>${itens}</ul>` +
  '<p>Para ver tudo: Supabase, Table Editor, tabela reservas.</p>';

const e = await fetch(RESEND_URL, {
  method: 'POST',
  headers: { Authorization: 'Bearer ' + RESEND_API_KEY, 'Content-Type': 'application/json' },
  body: JSON.stringify({
    from: 'Chá de casa nova <onboarding@resend.dev>',
    to: [EMAIL_PARA],
    subject: linhas.length === 1 ? '1 reserva nova no chá' : linhas.length + ' reservas novas no chá',
    html
  })
});
if (!e.ok) { console.error('Resend respondeu ' + e.status + ': ' + (await e.text())); process.exit(1); }
console.log('E-mail enviado.');
