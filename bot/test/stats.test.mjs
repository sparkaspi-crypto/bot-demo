// Проверка статистики: настоящая SQLite вместо Cloudflare D1, подменённый Telegram API.
import { DatabaseSync } from 'node:sqlite';
import worker from '../worker.js';

globalThis.setTimeout = (fn) => { fn(); return 0; };

// --- D1 поверх SQLite (тот же интерфейс: prepare/bind/first/all/run/batch) ---
function d1() {
  const db = new DatabaseSync(':memory:');
  const stmt = (sql, args = []) => ({
    bind: (...a) => stmt(sql, a),
    first: async () => db.prepare(sql).get(...args) ?? null,
    all: async () => ({ results: db.prepare(sql).all(...args) }),
    run: async () => db.prepare(sql).run(...args),
    _exec: () => db.prepare(sql).run(...args),
  });
  return {
    prepare: (sql) => stmt(sql),
    batch: async (list) => { db.exec('BEGIN'); try { for (const s of list) s._exec(); db.exec('COMMIT'); } catch (e) { db.exec('ROLLBACK'); throw e; } return []; },
    raw: db,
  };
}

const DEMO = '111:DEMO', STATS = '222:STATS', OWNER = 999;
const calls = [];
const texts = new Map(); // message_id -> последний текст (для «not modified»)
let mid = 100;
globalThis.fetch = async (url, opts) => {
  const [, bot, method] = url.match(/bot(\d+):[A-Z]+\/(\w+)$/);
  const body = JSON.parse(opts.body);
  calls.push({ bot, method, body });
  if (method === 'editMessageText') {
    if (texts.get(body.message_id) === body.text) return { json: async () => ({ ok: false, description: 'Bad Request: message is not modified' }) };
    texts.set(body.message_id, body.text);
  }
  const result = method === 'getMe' ? { username: bot === '111' ? 'online_admin_demo_bot' : 'online_admin_stats_bot' } : { message_id: ++mid };
  return { json: async () => ({ ok: true, result }) };
};

const env = { BOT_TOKEN: DEMO, STATS_TOKEN: STATS, DB: d1() };
const problems = [];
const expect = (cond, msg) => { if (!cond) problems.push(msg); };

async function secret(token, kind) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(kind + ':' + token));
  return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 40);
}
const S_DEMO = await secret(DEMO, 'webhook'), S_STATS = await secret(STATS, 'stats');

async function post(path, sec, update) {
  const waits = [];
  const res = await worker.fetch(new Request('https://bot.example.workers.dev' + path, {
    method: 'POST', headers: { 'x-telegram-bot-api-secret-token': sec, 'content-type': 'application/json' }, body: JSON.stringify(update),
  }), env, { waitUntil: (p) => waits.push(p) });
  await Promise.all(waits);
  return res;
}
const visitor = { id: 7, first_name: 'Анна', last_name: 'К.', username: 'anna_nails' };
const owner = { id: OWNER, first_name: 'Спартак' };
const pm = (u) => ({ id: u.id, type: 'private' });
const demoMsg = (u, text) => post('/webhook', S_DEMO, { message: { message_id: 1, chat: pm(u), from: u, text } });
let cq = 0;
const demoClick = (u, data, message_id = 50) => post('/webhook', S_DEMO, { callback_query: { id: String(++cq), from: u, data, message: { message_id, chat: pm(u) } } });
const statsMsg = (u, text) => post('/stats-webhook', S_STATS, { message: { message_id: 1, chat: pm(u), from: u, text } });
const toOwner = () => calls.filter((c) => c.bot === '222' && c.method === 'sendMessage' && c.body.chat_id === OWNER);
const lastOwnerText = () => { const l = toOwner(); return l.length ? l[l.length - 1].body.text : ''; };

// 1. До того как владелец открыл бота статистики — уведомлять некого, но запись идёт.
await demoMsg(visitor, '/start nails_kz');
expect(toOwner().length === 0, 'уведомление ушло до появления владельца');
// 2. Владелец нажимает /start во втором боте и становится владельцем.
await statsMsg(owner, '/start');
expect(/Бот статистики/.test(lastOwnerText()), 'нет приветствия владельцу');
// 3. Чужой человек не может смотреть статистику.
await statsMsg({ id: 555, first_name: 'Чужой' }, '/start');
const stranger = calls.filter((c) => c.bot === '222' && c.body.chat_id === 555).pop();
expect(stranger && /закрытый/.test(stranger.body.text), 'чужой получил доступ');
// 4. Повторный визит — уведомление «снова открыл».
await demoMsg(visitor, '/start nails_kz');
expect(/Снова открыл демо/.test(lastOwnerText()) && /2-й раз/.test(lastOwnerText()), 'нет уведомления о повторном визите: ' + lastOwnerText());
// 5. Новый посетитель из Узбекистана по ссылке только со страной.
const uz = { id: 8, first_name: 'Санам' };
await demoMsg(uz, '/start uz');
expect(/Новый посетитель/.test(lastOwnerText()) && /Узбекистан/.test(lastOwnerText()), 'нет уведомления о новом посетителе: ' + lastOwnerText());
const pick = calls.filter((c) => c.bot === '111' && c.body.chat_id === 8).pop();
expect(pick.body.reply_markup.inline_keyboard.flat().every((k) => k.callback_data.endsWith(':uz')), 'ссылка ?start=uz не включила сумы');
// 6. Запись до конца и двойное нажатие «Подтвердить».
await demoClick(visitor, 'mf:nails:kz');
await demoClick(visitor, 'ok:nails:kz:0:-:1:0', 77);
const bookedN = toOwner().filter((c) => /записался/.test(c.body.text)).length;
await demoClick(visitor, 'ok:nails:kz:0:-:1:0', 77); // второе нажатие
expect(toOwner().filter((c) => /записался/.test(c.body.text)).length === bookedN && bookedN === 1, 'двойное нажатие дало две записи');
const ctaMsg = calls.filter((c) => c.bot === '111' && c.method === 'sendMessage' && /Хочу такого бота/.test(JSON.stringify(c.body))).pop();
const goLink = ctaMsg.body.reply_markup.inline_keyboard[0][0].url;
expect(goLink.startsWith('https://bot.example.workers.dev/go?u=7&n=nails&c=kz&s='), 'кнопка не ведёт через /go: ' + goLink);
// 7. Клик «Хочу такого бота» — редирект в Instagram и горячее уведомление.
const waits = [];
const go = await worker.fetch(new Request(goLink), env, { waitUntil: (p) => waits.push(p) });
await Promise.all(waits);
expect(go.status === 302 && go.headers.get('location') === 'https://www.instagram.com/spartak__uho/', 'нет редиректа в Instagram');
expect(/Горячий интерес/.test(lastOwnerText()) && /anna_nails/.test(lastOwnerText()), 'нет горячего уведомления');
const fake = await worker.fetch(new Request('https://bot.example.workers.dev/go?u=7&n=nails&c=kz&s=000000000000'), env, {});
expect(fake.status === 302 && toOwner().filter((c) => /Горячий/.test(c.body.text)).length === 1, 'поддельная ссылка /go дала уведомление');
// 8. Сертификат.
await demoClick(visitor, 'gok:tattoo:uz:0:0', 88);
expect(/оформил сертификат/.test(lastOwnerText()), 'нет уведомления о сертификате');
// 9. Визиты владельца не считаются.
const before = env.DB.raw.prepare('SELECT COUNT(*) c FROM events').get().c;
await demoMsg(owner, '/start tattoo_uz');
expect(env.DB.raw.prepare('SELECT COUNT(*) c FROM events').get().c === before, 'визит владельца попал в статистику');
// 10. Команды статистики.
await statsMsg(owner, '/stats');
const st = lastOwnerText();
expect(/Сегодня:<\/b> 2 чел\. \(новых 2\) · запусков 3 · записались 1 · сертификат 1 · «Хочу бота» 1/.test(st), 'неверная статистика: ' + st);
expect(/Маникюр/.test(st) && /Казахстан/.test(st), 'нет разбивки по сферам/странам');
await statsMsg(owner, '/last');
const lt = lastOwnerText();
expect(/Последние посетители/.test(lt) && /anna_nails/.test(lt) && /Хочу такого бота/.test(lt) && /Санам/.test(lt), 'неверный список посетителей: ' + lt);
await post('/stats-webhook', S_STATS, { callback_query: { id: 'z', from: owner, data: 'st', message: { message_id: 3, chat: pm(owner) } } });
expect(/Статистика демо-бота/.test(lastOwnerText()), 'кнопка «Статистика» не работает');
// 11. Безопасность: без секрета — 403.
const bad = await worker.fetch(new Request('https://bot.example.workers.dev/stats-webhook', { method: 'POST', body: '{}' }), env, {});
expect(bad.status === 403, 'stats-webhook без секрета должен отвечать 403');
// 12. Ежедневная сводка (сдвигаем события на сутки назад).
env.DB.raw.exec(`UPDATE events SET ts = ts - 86400000; UPDATE users SET first_ts = first_ts - 86400000, last_ts = last_ts - 86400000`);
const dw = [];
await worker.scheduled({}, env, { waitUntil: (p) => dw.push(p) });
await Promise.all(dw);
const digest = lastOwnerText();
expect(/Сводка за вчера/.test(digest) && /Открыли демо: 2 чел\./.test(digest) && /Хочу такого бота/.test(digest), 'неверная утренняя сводка: ' + digest);
// 13. /setup подключает оба бота.
const setupRes = await (await worker.fetch(new Request('https://bot.example.workers.dev/setup'), env, {})).json();
const swh = calls.filter((c) => c.bot === '222' && c.method === 'setWebhook').pop();
expect(setupRes.stats_bot === '@online_admin_stats_bot' && swh.body.url.endsWith('/stats-webhook') && swh.body.secret_token === S_STATS, 'setup второго бота: ' + JSON.stringify(setupRes));
// 14. Без базы и второго бота демо работает как раньше.
const plain = { BOT_TOKEN: DEMO };
const r = await worker.fetch(new Request('https://bot.example.workers.dev/webhook', { method: 'POST', headers: { 'x-telegram-bot-api-secret-token': S_DEMO }, body: JSON.stringify({ message: { message_id: 1, chat: pm(visitor), from: visitor, text: '/start' } }) }), plain, {});
expect(r.status === 200, 'без базы бот сломался');
// 15. Telegram недоступен — бот не падает.
const realFetch = globalThis.fetch;
globalThis.fetch = async () => { throw new Error('network down'); };
const r2 = await demoMsg(visitor, '/start');
globalThis.fetch = realFetch;
expect(r2.status === 200, 'падение сети уронило обработчик');

console.log('stats problems:', problems.length);
console.log(problems.join('\n'));
if (process.env.SHOW) for (const c of toOwner()) console.log('-----\n' + c.body.text);
