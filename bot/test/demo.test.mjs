// Локальная проверка бота: подменяем Telegram API и прогоняем все сценарии.
import worker from '../worker.js';

globalThis.setTimeout = (fn) => { fn(); return 0; };

const calls = [];
let mid = 100;
globalThis.fetch = async (url, opts) => {
  const method = url.split('/').pop();
  const body = JSON.parse(opts.body);
  calls.push({ method, body });
  const result = method === 'getMe' ? { username: 'online_admin_demo_bot' } : { message_id: ++mid };
  return { json: async () => ({ ok: true, result }) };
};

const TOKEN = '123:TEST';
const env = { BOT_TOKEN: TOKEN };
const problems = [];

async function secret() {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('webhook:' + TOKEN));
  return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 40);
}
const SECRET = await secret();

async function post(update) {
  const waits = [];
  const req = new Request('https://bot.example.workers.dev/webhook', {
    method: 'POST', headers: { 'x-telegram-bot-api-secret-token': SECRET, 'content-type': 'application/json' }, body: JSON.stringify(update),
  });
  const res = await worker.fetch(req, env, { waitUntil: (p) => waits.push(p) });
  await Promise.all(waits);
  if (res.status !== 200) problems.push('status ' + res.status);
}

const from = { id: 7, first_name: 'Анна', username: 'anna_test' };
const chat = { id: 7, type: 'private' };
let cqid = 0;
const start = (payload) => post({ message: { message_id: 1, chat, from, text: payload ? `/start ${payload}` : '/start' } });
const click = (data) => post({ callback_query: { id: String(++cqid), from, data, message: { message_id: 50, chat } } });

function check(c) {
  const b = c.body;
  if (b.text !== undefined) {
    if (b.text.length > 4096) problems.push(`${c.method}: text too long`);
    if (/undefined|NaN|\[object/.test(b.text)) problems.push(`${c.method}: bad text: ${b.text.slice(0, 120)}`);
    const stack = [];
    for (const m of b.text.matchAll(/<(\/?)(b|i|blockquote)>/g)) {
      if (!m[1]) stack.push(m[2]); else if (stack.pop() !== m[2]) problems.push(`unbalanced tags in: ${b.text.slice(0, 80)}`);
    }
    if (stack.length) problems.push(`unclosed tags in: ${b.text.slice(0, 80)}`);
    if (/<(?!\/?(b|i|blockquote)>)/.test(b.text)) problems.push(`stray < in: ${b.text.slice(0, 80)}`);
  }
  const kb = b.reply_markup && b.reply_markup.inline_keyboard;
  if (kb) for (const row of kb) for (const k of row) {
    if (k.callback_data !== undefined && Buffer.byteLength(k.callback_data) > 64) problems.push(`callback too long: ${k.callback_data}`);
    if (/undefined|NaN/.test(k.text + (k.callback_data || ''))) problems.push(`bad button: ${JSON.stringify(k)}`);
  }
}

// --- полный обход всех ниш и валют ---
const NICHES = ['nails', 'barber', 'brows', 'massage', 'cosmo', 'tattoo', 'sugaring', 'makeup'];
const CURS = ['ru', 'kz', 'kg', 'uz', 'by'];
for (const n of NICHES) for (const cur of CURS) {
  await start(`${n}_${cur}`);
  await click(`b:${n}:${cur}`);
  await click(`p:${n}:${cur}`);
  for (let s = 0; s < 4; s++) {
    await click(`x:${n}:${cur}:${s}`);
    const extraCall = calls[calls.length - 1];
    const kb = extraCall.body.reply_markup.inline_keyboard.flat();
    const toDay = kb.find((k) => k.callback_data.startsWith('d:') || k.callback_data.startsWith('t:'));
    let dayData = toDay.callback_data;
    if (dayData.startsWith('d:')) { await click(dayData); }
    const daysKb = calls[calls.length - 1].body.reply_markup.inline_keyboard.flat();
    for (const dk of daysKb.filter((k) => k.callback_data.startsWith('t:'))) {
      await click(dk.callback_data);
      const timesKb = calls[calls.length - 1].body.reply_markup.inline_keyboard.flat();
      const free = timesKb.filter((k) => k.callback_data.startsWith('k:'));
      if (free.length < 2) problems.push(`few free slots ${dk.callback_data}`);
      await click(free[0].callback_data);
      const conf = calls[calls.length - 1].body.reply_markup.inline_keyboard.flat().find((k) => k.callback_data.startsWith('ok:'));
      await click(conf.callback_data);
    }
  }
  await click(`g:${n}:${cur}`);
  for (let a = 0; a < 3; a++) { await click(`ga:${n}:${cur}:${a}`); await click(`gok:${n}:${cur}:${a}:0`); await click(`gok:${n}:${cur}:${a}:1`); }
}
await start('');
await start('unknown');
await post({ message: { message_id: 2, chat, from, text: 'привет' } });
for (const d of ['busy', 'rem', 'other', 'n:-:kz', 'nn:-:ru', 'mn:nails:ru', 'gn:tattoo:kz', 'bn:cosmo:uz', 'mf:makeup:by', 'm:zzz:ru', 'x:nails:ru:9', 'k:nails:ru:0:-:9:0', 'gok:nails:ru:7:0', '']) await click(d);

calls.forEach(check);

// секрет и /setup
const bad = await worker.fetch(new Request('https://bot.example.workers.dev/webhook', { method: 'POST', body: '{}' }), env, { waitUntil() {} });
if (bad.status !== 403) problems.push('webhook without secret should be 403');
const setupRes = await worker.fetch(new Request('https://bot.example.workers.dev/setup'), env, {});
const setupJson = await setupRes.json();
const wh = calls.find((c) => c.method === 'setWebhook');
if (!wh || wh.body.url !== 'https://bot.example.workers.dev/webhook' || wh.body.secret_token !== SECRET) problems.push('setWebhook wrong');
const desc = calls.find((c) => c.method === 'setMyDescription');
if (desc.body.description.length > 512) problems.push('description too long ' + desc.body.description.length);
const short = calls.find((c) => c.method === 'setMyShortDescription');
if (short.body.short_description.length > 120) problems.push('short description too long ' + short.body.short_description.length);

console.log('API calls:', calls.length, '| problems:', problems.length);
console.log([...new Set(problems)].slice(0, 30).join('\n'));
console.log('setup ->', JSON.stringify(setupJson));
