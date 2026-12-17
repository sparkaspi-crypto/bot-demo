// Онлайн-администратор | Демо — Telegram-бот для Cloudflare Workers.
// Секрет BOT_TOKEN задаётся в настройках Worker. После деплоя один раз откройте /setup.

const IG = 'https://www.instagram.com/spartak__uho/';

const M = (n, gen, dat) => ({ n, gen, dat });

const NICHES = {
  nails: {
    title: 'Маникюр', emoji: '💅', studio: 'Nail Studio', who: 'мастера Анны',
    master: M('Анна', 'Анны', 'Анне'),
    greet: 'Помогу выбрать услугу и записаться за 30 секунд — в любое время, даже ночью.',
    services: [['Маникюр', 1500, '1 ч'], ['Маникюр + покрытие', 2200, '1,5 ч'], ['Педикюр', 2500, '1,5 ч'], ['Наращивание', 3000, '2,5 ч']],
    extra: { q: 'Какое покрытие хотите?', label: 'Покрытие', opts: ['Однотонное', 'С дизайном', 'Решу на месте'], only: [1, 3] },
    times: ['10:00', '12:00', '14:30', '17:00', '19:30'],
    tip: 'Совет: в день процедуры лучше не наносить крем на руки.',
  },
  barber: {
    title: 'Барбершоп', emoji: '💈', studio: 'Barber Room', who: 'барбершопа',
    master: M('Артём', 'Артёма', 'Артёму'),
    masters: [M('Артём', 'Артёма', 'Артёму'), M('Тимур', 'Тимура', 'Тимуру')],
    greet: 'Запишу на стрижку к свободному мастеру за 30 секунд — без звонков и ожидания ответа.',
    services: [['Мужская стрижка', 1500, '45 мин'], ['Стрижка + борода', 2200, '1 ч'], ['Оформление бороды', 900, '30 мин'], ['Детская стрижка', 1100, '40 мин']],
    extra: { q: 'К какому мастеру записать?', label: 'Мастер', kind: 'master', opts: ['Артём', 'Тимур', 'Любой свободный'] },
    times: ['10:00', '11:00', '12:30', '15:00', '17:30', '19:00'],
    tip: 'Приходите за 5 минут — успеем сварить кофе ☕',
  },
  brows: {
    title: 'Брови и ресницы', emoji: '✨', studio: 'Brow & Lash', who: 'мастера Марии',
    master: M('Мария', 'Марии', 'Марии'),
    greet: 'Помогу выбрать процедуру и свободное время — запись займёт меньше минуты.',
    services: [['Коррекция бровей', 900, '30 мин'], ['Окрашивание бровей', 1200, '40 мин'], ['Ламинирование ресниц', 2200, '1 ч'], ['Наращивание ресниц', 2800, '2 ч']],
    times: ['10:00', '11:30', '13:00', '16:00', '18:30'],
    tip: 'Совет: приходите без макияжа на глазах — так процедура пройдёт быстрее.',
  },
  massage: {
    title: 'Массаж', emoji: '🌿', studio: 'Body Balance', who: 'массажиста Ольги',
    master: M('Ольга', 'Ольги', 'Ольге'),
    greet: 'Запишу на массаж в студии или с выездом к вам — выберите удобное время.',
    services: [['Классический, 60 мин', 2500, '60 мин'], ['Антицеллюлитный', 2800, '60 мин'], ['Массаж спины', 1600, '30 мин'], ['Лимфодренаж', 3000, '60 мин']],
    extra: { q: 'Где удобнее провести массаж?', label: 'Место', opts: ['В студии', 'Выезд на дом'] },
    times: ['09:00', '11:00', '14:00', '17:00', '19:30'],
    tip: 'Совет: лучше не есть плотно за 1,5 часа до массажа.',
  },
  cosmo: {
    title: 'Косметолог', emoji: '🌸', studio: 'Skin Room', who: 'косметолога Алины',
    master: M('Алина', 'Алины', 'Алине'),
    greet: 'Подскажу, какой уход подойдёт, и запишу к косметологу на свободное время.',
    services: [['Чистка лица', 3500, '1,5 ч'], ['Пилинг', 2800, '1 ч'], ['Уход + массаж лица', 3200, '1 ч'], ['Консультация', 1000, '30 мин']],
    times: ['10:00', '12:30', '15:00', '17:30', '19:00'],
    tip: 'Совет: приходите без макияжа — так процедура пройдёт быстрее.',
  },
  tattoo: {
    title: 'Тату', emoji: '🖤', studio: 'Black Ink', who: 'тату-мастера Даниила',
    master: M('Даниил', 'Даниила', 'Даниилу'),
    greet: 'Помогу записаться на консультацию или сеанс. Мастер заранее увидит, что вы хотите.',
    services: [['Консультация и эскиз', 1500, '1 ч'], ['Мини-тату', 4000, '1–2 ч'], ['Тату по эскизу, сеанс', 9000, '4–5 ч'], ['Коррекция', 3000, '2 ч']],
    extra: { q: 'Есть ли у вас эскиз?', label: 'Эскиз', opts: ['Есть свой или референс', 'Нужен эскиз от мастера', 'Выберу из свободных'], only: [1, 2] },
    times: ['11:00', '14:00', '17:00'],
    gift: [5000, 10000, 15000],
    tip: 'Совет: хорошо выспитесь и плотно поешьте перед сеансом.',
  },
  sugaring: {
    title: 'Шугаринг', emoji: '🍯', studio: 'Sugar Time', who: 'мастера Карины',
    master: M('Карина', 'Карины', 'Карине'),
    greet: 'Запишу на шугаринг и напомню, как подготовиться к процедуре.',
    services: [['Ноги полностью', 2400, '1 ч'], ['Глубокое бикини', 2200, '40 мин'], ['Подмышки', 700, '15 мин'], ['Ноги + бикини + подмышки', 4500, '1,5 ч']],
    extra: { q: 'Где удобнее?', label: 'Место', opts: ['В кабинете', 'Выезд на дом'] },
    times: ['09:30', '11:00', '13:30', '16:00', '19:00'],
    tip: 'Совет: длина волосков — от 3 мм, за сутки до процедуры не загорайте.',
  },
  makeup: {
    title: 'Визажист', emoji: '💄', studio: 'Glow Look', who: 'визажиста Вики',
    master: M('Вика', 'Вики', 'Вике'),
    greet: 'Запишу на макияж или образ к празднику — в студии или с выездом к вам.',
    services: [['Вечерний макияж', 3500, '1,5 ч'], ['Укладка', 2500, '1 ч'], ['Макияж + укладка', 5500, '2,5 ч'], ['Свадебный образ', 9000, '3 ч']],
    extra: { q: 'Где будем собираться?', label: 'Место', opts: ['В студии', 'Выезд к вам'] },
    times: ['07:00', '09:00', '11:00', '13:30', '16:00', '18:00'],
    note: 'Перед праздниками свободных окон мало — успейте выбрать время.',
    tip: 'Совет: приходите с чистым лицом и вымытыми волосами.',
  },
};

// Валюта и часовой пояс по ссылке: ?start=nails_kz
const CUR = {
  ru: { k: 1, step: 100, sign: '₽', tz: 3 },
  kz: { k: 6, step: 500, sign: '₸', tz: 5 },
  kg: { k: 0.8, step: 100, sign: 'сом', tz: 6 },
  uz: { k: 120, step: 10000, sign: 'сум', tz: 5 },
  by: { k: 1 / 30, step: 5, sign: 'BYN', tz: 3 },
};

const DESC = 'Демо онлайн-администратора для салонов красоты и частных мастеров.\n\n' +
  'Попробуйте записаться как клиент: бот покажет услуги и свободное время, запишет, напомнит о визите и оформит подарочный сертификат. А в конце вы увидите, какое уведомление получает мастер.\n\n' +
  'Нажмите кнопку внизу 👇';
const SHORT = 'Бот, который сам записывает клиентов в салон 24/7. Демо: попробуйте записаться как клиент.';

const WD = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
const MON_G = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const MON_S = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const btn = (text, data) => ({ text, callback_data: data });
const link = (text, url) => ({ text, url });
const rows = (arr, n) => { const r = []; for (let i = 0; i < arr.length; i += n) r.push(arr.slice(i, i + n)); return r; };
const group = (v) => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');

function money(rub, cur) {
  const c = CUR[cur] || CUR.ru;
  const v = cur === 'ru' ? rub : Math.max(c.step, Math.round((rub * c.k) / c.step) * c.step);
  return group(v) + '\u00a0' + c.sign;
}

function localDate(cur, plusDays) {
  const tz = (CUR[cur] || CUR.ru).tz;
  return new Date(Date.now() + tz * 3600e3 + plusDays * 86400e3);
}

function day(cur, d) {
  const t = localDate(cur, d);
  const wd = WD[t.getUTCDay()], dd = t.getUTCDate(), m = t.getUTCMonth();
  return {
    long: `${wd}, ${dd} ${MON_G[m]}`,
    btn: d === 1 ? `Завтра, ${dd} ${MON_S[m]}` : `${cap(wd)}, ${dd} ${MON_S[m]}`,
  };
}

function untilDate(cur) {
  const t = localDate(cur, 90);
  return `${t.getUTCDate()} ${MON_G[t.getUTCMonth()]} ${t.getUTCFullYear()}`;
}

const busy = (i, d, s) => (i * 5 + d * 3 + s * 2) % 4 === 1;
const hasExtra = (n, s) => { const E = NICHES[n].extra; return !!E && (!E.only || E.only.includes(s)); };
const masterOf = (n, e) => {
  const N = NICHES[n];
  if (N.extra && N.extra.kind === 'master' && e !== '-' && N.masters && N.masters[e]) return N.masters[e];
  return N.master;
};
const clientOf = (from) => esc(from.first_name || 'Клиент') + (from.username ? ` (@${esc(from.username)})` : '');
const html = (text, kb) => ({ text, parse_mode: 'HTML', link_preview_options: { is_disabled: true }, ...(kb ? { reply_markup: { inline_keyboard: kb } } : {}) });

// ---------- экраны ----------

function pickerKb(cur) {
  return rows(Object.keys(NICHES).map((k) => btn(`${NICHES[k].emoji} ${NICHES[k].title}`, `mf:${k}:${cur}`)), 2);
}

function picker(cur, first) {
  const t = first
    ? '👋 <b>Здравствуйте!</b>\n\nЭто демо онлайн-администратора — бота, который сам записывает клиентов к мастеру или в салон 24/7.\n\nПопробуйте записаться так, как это сделает ваш клиент. Выберите сферу 👇'
    : 'Выберите сферу, чтобы попробовать запись как клиент 👇';
  return html(t, pickerKb(cur));
}

function menu(n, cur, name, first) {
  const N = NICHES[n];
  let t = '';
  if (first) t += `<i>Демо · ${N.title}. Сейчас вы — клиент: нажимайте кнопки, а в конце увидите, что получает мастер.</i>\n\n`;
  t += `${N.emoji} <b>${esc(N.studio)}</b> · онлайн-запись\n\n`;
  t += `Здравствуйте${name ? ', ' + esc(name) : ''}! Я онлайн-администратор ${N.who}.\n${N.greet}`;
  return html(t, [
    [btn('📅 Записаться', `b:${n}:${cur}`)],
    [btn('💰 Цены', `p:${n}:${cur}`), btn('🎁 Сертификат', `g:${n}:${cur}`)],
    [btn('↩️ Другая сфера', `n:-:${cur}`)],
  ]);
}

function prices(n, cur) {
  const N = NICHES[n];
  const list = N.services.map(([s, p, dur]) => `${esc(s)} — <b>${money(p, cur)}</b> · ${dur}`).join('\n');
  return html(`💰 <b>Цены · ${esc(N.studio)}</b>\n\n${list}`, [
    [btn('📅 Записаться', `b:${n}:${cur}`)],
    [btn('← Назад', `m:${n}:${cur}`)],
  ]);
}

function services(n, cur) {
  const N = NICHES[n];
  const kb = N.services.map(([s, p], i) => [btn(`${s} · ${money(p, cur)}`, `x:${n}:${cur}:${i}`)]);
  kb.push([btn('← Назад', `m:${n}:${cur}`)]);
  return html(`${N.emoji} <b>Выберите услугу</b>`, kb);
}

function extraScr(n, cur, s) {
  const N = NICHES[n], E = N.extra;
  const kb = E.opts.map((o, i) => [btn(o, `d:${n}:${cur}:${s}:${i}`)]);
  kb.push([btn('← Назад', `b:${n}:${cur}`)]);
  return html(`${N.emoji} <b>${esc(N.services[s][0])}</b>\n\n${E.q}`, kb);
}

function days(n, cur, s, e) {
  const N = NICHES[n];
  const kb = rows([1, 2, 3, 4].map((d) => btn(day(cur, d).btn, `t:${n}:${cur}:${s}:${e}:${d}`)), 2);
  kb.push([btn('← Назад', hasExtra(n, s) ? `x:${n}:${cur}:${s}` : `b:${n}:${cur}`)]);
  let t = `📅 <b>Выберите день</b>\n${esc(N.services[s][0])} · ${money(N.services[s][1], cur)}`;
  if (N.note) t += `\n\n<i>${N.note}</i>`;
  return html(t, kb);
}

function times(n, cur, s, e, d) {
  const N = NICHES[n];
  const list = N.times.map((tm, i) => (busy(i, d, s) ? btn(`🔒 ${tm}`, 'busy') : btn(tm, `k:${n}:${cur}:${s}:${e}:${d}:${i}`)));
  const kb = rows(list, 3);
  kb.push([btn('← Другой день', `d:${n}:${cur}:${s}:${e}`)]);
  return html(`🕐 <b>${cap(day(cur, d).long)}</b>\nВыберите свободное время.\n<i>🔒 — уже занято другими клиентами</i>`, kb);
}

function extraLine(n, e) {
  const E = NICHES[n].extra;
  if (!E || e === '-' || E.kind === 'master') return '';
  return `${E.label}: ${esc(E.opts[e])}\n`;
}

function confirmScr(n, cur, s, e, d, h, name) {
  const N = NICHES[n];
  const [svc, price, dur] = N.services[s];
  const t = '📝 <b>Проверьте запись</b>\n\n' +
    `Услуга: ${esc(svc)}\n` + extraLine(n, e) +
    `Мастер: ${masterOf(n, e).n}\n` +
    `Когда: ${day(cur, d).long}, ${N.times[h]}\n` +
    `Длительность: ${dur}\n` +
    `Стоимость: ${money(price, cur)}\n` +
    `Имя: ${esc(name || 'из Telegram')}`;
  return html(t, [
    [btn('✅ Подтвердить запись', `ok:${n}:${cur}:${s}:${e}:${d}:${h}`)],
    [btn('✏️ Изменить', `b:${n}:${cur}`)],
  ]);
}

function giftScr(n, cur) {
  const N = NICHES[n];
  const am = N.gift || [3000, 5000, 10000];
  return html(`🎁 <b>Подарочный сертификат · ${esc(N.studio)}</b>\n\nЛучший подарок к Новому году — его можно отправить прямо в Telegram. На какую сумму оформить?`, [
    am.map((a, i) => btn(money(a, cur), `ga:${n}:${cur}:${i}`)),
    [btn('Другая сумма', 'other')],
    [btn('← Назад', `m:${n}:${cur}`)],
  ]);
}

function giftFormat(n, cur, a) {
  const N = NICHES[n];
  const am = (N.gift || [3000, 5000, 10000])[a];
  return html(`🎁 Сертификат на <b>${money(am, cur)}</b>\n\nКак удобнее получить?`, [
    [btn('📲 Электронный — прямо сюда', `gok:${n}:${cur}:${a}:0`)],
    [btn('🏠 Забрать в студии', `gok:${n}:${cur}:${a}:1`)],
    [btn('← Назад', `g:${n}:${cur}`)],
  ]);
}

function cta(n, cur, after) {
  const t = '🙌 <b>Так работает онлайн-администратор</b>\n\n' +
    '• записывает клиентов 24/7 — пока вы работаете или спите\n' +
    '• показывает только свободное время — без накладок\n' +
    '• сам напоминает о визите — меньше пропущенных записей\n' +
    '• принимает заявки на подарочные сертификаты\n\n' +
    'Настрою такого же бота для вас: ваши услуги, цены, мастера и график. Запуск за 1 день, оплата после запуска.\n\n' +
    '— Спартак';
  return html(t, [
    [link('💬 Хочу такого бота', IG)],
    [btn('🔄 Попробовать ещё раз', `mn:${n}:${cur}`), after === 'gift' ? btn('📅 Записаться', `bn:${n}:${cur}`) : btn('🎁 Сертификат', `gn:${n}:${cur}`)],
    [btn('↩️ Другая сфера', `nn:-:${cur}`)],
  ]);
}

// ---------- сценарии с несколькими сообщениями ----------

async function booked(tg, cq, n, cur, s, e, d, h) {
  const chat = cq.message.chat.id;
  const N = NICHES[n];
  const [svc, price] = N.services[s];
  const D = day(cur, d), time = N.times[h], master = masterOf(n, e);
  const no = 1000 + Math.floor(Math.random() * 9000);
  const name = esc(cq.from.first_name || '');
  const ex = extraLine(n, e).replace(/\n$/, '');

  await tg('editMessageText', {
    chat_id: chat, message_id: cq.message.message_id,
    ...html(`✅ <b>Вы записаны!</b>\n\n${esc(svc)} · ${D.long}, ${time}\nМастер: ${master.n} · ${money(price, cur)}\nНомер записи: #${no}\n\nНакануне я напомню о визите. Если планы изменятся — перенести или отменить запись можно прямо здесь, без звонков.`),
  });

  await pause(1200);
  await tg('sendChatAction', { chat_id: chat, action: 'typing' });
  await pause(900);
  await tg('sendMessage', {
    chat_id: chat,
    ...html(`🔔 <b>В эту же секунду мастеру приходит уведомление:</b>\n\n<blockquote>📥 Новая запись #${no}\n👤 ${clientOf(cq.from)}\n${N.emoji} ${esc(svc)}${ex ? '\n📌 ' + ex : ''}\n🗓 ${D.long}, ${time}\n💰 ${money(price, cur)}</blockquote>\n\nВремя сразу занято в расписании — другой клиент его уже не выберет.`),
  });

  await pause(1800);
  await tg('sendChatAction', { chat_id: chat, action: 'typing' });
  await pause(900);
  await tg('sendMessage', {
    chat_id: chat,
    ...html(`⏰ <b>А накануне визита клиент получит напоминание:</b>\n\n<blockquote>Здравствуйте${name ? ', ' + name : ''}! Напоминаем: завтра в ${time} вы записаны на «${esc(svc)}» к мастеру ${master.dat}.\n\n${N.tip}</blockquote>`,
      [[btn('✅ Приду', 'rem'), btn('🔁 Перенести', 'rem'), btn('❌ Отменить', 'rem')]]),
  });

  await pause(2200);
  await tg('sendChatAction', { chat_id: chat, action: 'typing' });
  await pause(900);
  await tg('sendMessage', { chat_id: chat, ...cta(n, cur, 'book') });
}

async function giftDone(tg, cq, n, cur, a, f) {
  const chat = cq.message.chat.id;
  const N = NICHES[n];
  const am = money((N.gift || [3000, 5000, 10000])[a], cur);
  const no = 1000 + Math.floor(Math.random() * 9000);

  await tg('editMessageText', {
    chat_id: chat, message_id: cq.message.message_id,
    ...html(`✅ <b>Заявка на сертификат принята!</b>\n\n${am} · ${f === 0 ? 'электронный' : 'заберёте в студии'}`),
  });

  await pause(1000);
  await tg('sendMessage', {
    chat_id: chat,
    ...html(`🎁 <b>ПОДАРОЧНЫЙ СЕРТИФИКАТ</b>\n${N.emoji} <b>${esc(N.studio)}</b>\n\nНоминал: <b>${am}</b>\nНомер: GC-${no}\nДействует до: ${untilDate(cur)}\n\n<i>${f === 0 ? 'Перешлите это сообщение тому, кому дарите, — сертификат сразу у него.' : 'Сертификат будет ждать вас в студии в красивом конверте.'}</i>`),
  });

  await pause(1800);
  await tg('sendChatAction', { chat_id: chat, action: 'typing' });
  await pause(900);
  await tg('sendMessage', {
    chat_id: chat,
    ...html(`🔔 <b>Мастеру в ту же секунду приходит:</b>\n\n<blockquote>🎁 Заявка на сертификат GC-${no}\n👤 ${clientOf(cq.from)}\n💰 ${am} · ${f === 0 ? 'электронный' : 'заберёт в студии'}</blockquote>\n\nОплату можно принимать прямо в боте или при встрече — как вам удобнее.`),
  });

  await pause(2200);
  await tg('sendChatAction', { chat_id: chat, action: 'typing' });
  await pause(900);
  await tg('sendMessage', { chat_id: chat, ...cta(n, cur, 'gift') });
}

// ---------- обработка обновлений ----------

async function onMessage(tg, m) {
  const chat = m.chat.id;
  if (m.chat.type !== 'private') return;
  const text = (m.text || '').trim();
  const name = (m.from && m.from.first_name) || '';
  if (text.startsWith('/start')) {
    const payload = (text.split(/\s+/)[1] || '').toLowerCase();
    const [n, c] = payload.split(/[_-]/);
    const cur = CUR[c] ? c : 'ru';
    if (NICHES[n]) return tg('sendMessage', { chat_id: chat, ...menu(n, cur, name, true) });
    return tg('sendMessage', { chat_id: chat, ...picker(cur, true) });
  }
  return tg('sendMessage', { chat_id: chat, ...html('Я демо-бот и отвечаю на кнопки 🙂\nВыберите сферу, чтобы попробовать запись как клиент:', pickerKb('ru')) });
}

async function onCallback(tg, cq) {
  const p = String(cq.data || '').split(':');
  const a = p[0];
  const toast = (text) => tg('answerCallbackQuery', { callback_query_id: cq.id, text });
  if (a === 'busy') return toast('Это время уже занято — выберите другое 🙂');
  if (a === 'rem') return toast('Это демо: в реальном боте ответ клиента сразу увидит мастер 👍');
  if (a === 'other') return toast('В реальном боте клиент может указать любую сумму');
  await tg('answerCallbackQuery', { callback_query_id: cq.id });
  if (!cq.message) return;

  const chat = cq.message.chat.id;
  const edit = (o) => tg('editMessageText', { chat_id: chat, message_id: cq.message.message_id, ...o });
  const send = (o) => tg('sendMessage', { chat_id: chat, ...o });
  const name = cq.from.first_name || '';
  const n = p[1];
  const cur = CUR[p[2]] ? p[2] : 'ru';

  if (a === 'n') return edit(picker(cur, false));
  if (a === 'nn') return send(picker(cur, false));
  if (!NICHES[n]) return edit(picker(cur, false));
  const N = NICHES[n];

  const s = +p[3], d = +p[5], h = +p[6];
  const e = p[4] === '-' || p[4] === undefined ? '-' : +p[4];
  const okS = Number.isInteger(s) && s >= 0 && s < N.services.length;
  const okE = e === '-' || (N.extra && Number.isInteger(e) && e >= 0 && e < N.extra.opts.length);
  const okD = Number.isInteger(d) && d >= 1 && d <= 4;
  const okH = Number.isInteger(h) && h >= 0 && h < N.times.length;

  switch (a) {
    case 'm': return edit(menu(n, cur, name, false));
    case 'mf': return edit(menu(n, cur, name, true));
    case 'mn': return send(menu(n, cur, name, false));
    case 'p': return edit(prices(n, cur));
    case 'b': return edit(services(n, cur));
    case 'bn': return send(services(n, cur));
    case 'x':
      if (!okS) break;
      return edit(hasExtra(n, s) ? extraScr(n, cur, s) : days(n, cur, s, '-'));
    case 'd':
      if (!okS || !okE) break;
      return edit(days(n, cur, s, e));
    case 't':
      if (!okS || !okE || !okD) break;
      return edit(times(n, cur, s, e, d));
    case 'k':
      if (!okS || !okE || !okD || !okH) break;
      return edit(confirmScr(n, cur, s, e, d, h, name));
    case 'ok':
      if (!okS || !okE || !okD || !okH) break;
      return booked(tg, cq, n, cur, s, e, d, h);
    case 'g': return edit(giftScr(n, cur));
    case 'gn': return send(giftScr(n, cur));
    case 'ga': {
      const ai = +p[3];
      if (!(ai >= 0 && ai < (N.gift || [0, 0, 0]).length)) break;
      return edit(giftFormat(n, cur, ai));
    }
    case 'gok': {
      const ai = +p[3], f = +p[4];
      if (!(ai >= 0 && ai < (N.gift || [0, 0, 0]).length) || !(f === 0 || f === 1)) break;
      return giftDone(tg, cq, n, cur, ai, f);
    }
  }
  return edit(menu(n, cur, name, false));
}

// ---------- Telegram API и точка входа ----------

function api(token) {
  return async (method, body) => {
    const r = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });
    const j = await r.json().catch(() => ({ ok: false }));
    if (!j.ok && !/not modified/.test(j.description || '')) console.log('tg error', method, JSON.stringify(j).slice(0, 300));
    return j;
  };
}

async function secretOf(token) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('webhook:' + token));
  return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 40);
}

async function setup(origin, token) {
  const tg = api(token);
  const me = await tg('getMe', {});
  const wh = await tg('setWebhook', { url: origin + '/webhook', secret_token: await secretOf(token), allowed_updates: ['message', 'callback_query'], drop_pending_updates: true });
  const cmd = await tg('setMyCommands', { commands: [{ command: 'start', description: 'Начать демо заново' }] });
  const desc = await tg('setMyDescription', { description: DESC });
  const short = await tg('setMyShortDescription', { short_description: SHORT });
  return {
    bot: me.ok ? '@' + me.result.username : 'ошибка: проверьте BOT_TOKEN',
    webhook: wh.ok ? 'подключён' : wh.description || 'ошибка',
    commands: cmd.ok, description: desc.ok, short_description: short.ok,
  };
}

const TEXT = { 'content-type': 'text/plain; charset=utf-8' };

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const token = env.BOT_TOKEN;
    if (!token) return new Response('Демо-бот: не задан секрет BOT_TOKEN', { status: 500, headers: TEXT });

    if (url.pathname === '/setup') {
      const r = await setup(url.origin, token);
      return new Response(JSON.stringify(r, null, 2), { headers: { 'content-type': 'application/json; charset=utf-8' } });
    }

    if (url.pathname === '/webhook' && request.method === 'POST') {
      if (request.headers.get('x-telegram-bot-api-secret-token') !== (await secretOf(token))) return new Response('forbidden', { status: 403 });
      const update = await request.json().catch(() => null);
      if (update) {
        const tg = api(token);
        const job = (async () => {
          try {
            if (update.message) await onMessage(tg, update.message);
            else if (update.callback_query) await onCallback(tg, update.callback_query);
          } catch (err) {
            console.log('handler error', err && err.stack ? err.stack : String(err));
          }
        })();
        if (ctx && ctx.waitUntil) ctx.waitUntil(job); else await job;
      }
      return new Response('ok');
    }

    return new Response('Онлайн-администратор | Демо — работает ✅', { headers: TEXT });
  },
};
