// Онлайн-администратор | Демо — Telegram-бот для Cloudflare Workers.
// Секрет BOT_TOKEN задаётся в настройках Worker. После деплоя один раз откройте /setup.
//
// Статистика (необязательно, бот работает и без неё):
//   DB          — привязка D1-базы: сюда пишутся посетители и их действия;
//   STATS_TOKEN — секрет: токен второго бота, который присылает статистику и уведомления;
//   OWNER_ID    — переменная: ваш Telegram id (если не задан, владельцем станет первый, кто нажмёт /start во втором боте).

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

function cta(n, cur, after, go) {
  const t = '🙌 <b>Так работает онлайн-администратор</b>\n\n' +
    '• записывает клиентов 24/7 — пока вы работаете или спите\n' +
    '• показывает только свободное время — без накладок\n' +
    '• сам напоминает о визите — меньше пропущенных записей\n' +
    '• принимает заявки на подарочные сертификаты\n\n' +
    'Настрою такого же бота для вас: ваши услуги, цены, мастера и график. Запуск за 1 день, оплата после запуска.\n\n' +
    '— Спартак';
  return html(t, [
    [link('💬 Хочу такого бота', go || IG)],
    [btn('🔄 Попробовать ещё раз', `mn:${n}:${cur}`), after === 'gift' ? btn('📅 Записаться', `bn:${n}:${cur}`) : btn('🎁 Сертификат', `gn:${n}:${cur}`)],
    [btn('↩️ Другая сфера', `nn:-:${cur}`)],
  ]);
}

// ---------- сценарии с несколькими сообщениями ----------

async function booked(app, cq, n, cur, s, e, d, h) {
  const tg = app.tg;
  const chat = cq.message.chat.id;
  const N = NICHES[n];
  const [svc, price] = N.services[s];
  const D = day(cur, d), time = N.times[h], master = masterOf(n, e);
  const no = 1000 + ((cq.message.message_id * 7919) % 9000); // одинаковый при повторном нажатии
  const name = esc(cq.from.first_name || '');
  const ex = extraLine(n, e).replace(/\n$/, '');

  const first = await tg('editMessageText', {
    chat_id: chat, message_id: cq.message.message_id,
    ...html(`✅ <b>Вы записаны!</b>\n\n${esc(svc)} · ${D.long}, ${time}\nМастер: ${master.n} · ${money(price, cur)}\nНомер записи: #${no}\n\nНакануне я напомню о визите. Если планы изменятся — перенести или отменить запись можно прямо здесь, без звонков.`),
  });
  if (!first.ok) {
    if (/not modified/.test(first.description || '')) return; // повторное нажатие — цепочка уже идёт
    await tg('sendMessage', { chat_id: chat, ...html(`✅ <b>Вы записаны!</b>\n\n${esc(svc)} · ${D.long}, ${time}\nМастер: ${master.n} · ${money(price, cur)}\nНомер записи: #${no}`) });
  }
  await track(app, cq.from, 'booked', n, cur, svc);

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
  await tg('sendMessage', { chat_id: chat, ...cta(n, cur, 'book', await goUrl(app, cq.from, n, cur)) });
}

async function giftDone(app, cq, n, cur, a, f) {
  const tg = app.tg;
  const chat = cq.message.chat.id;
  const N = NICHES[n];
  const am = money((N.gift || [3000, 5000, 10000])[a], cur);
  const no = 1000 + ((cq.message.message_id * 7919) % 9000); // одинаковый при повторном нажатии

  const first = await tg('editMessageText', {
    chat_id: chat, message_id: cq.message.message_id,
    ...html(`✅ <b>Заявка на сертификат принята!</b>\n\n${am} · ${f === 0 ? 'электронный' : 'заберёте в студии'}`),
  });
  if (!first.ok) {
    if (/not modified/.test(first.description || '')) return;
    await tg('sendMessage', { chat_id: chat, ...html(`✅ <b>Заявка на сертификат принята!</b>\n\n${am}`) });
  }
  await track(app, cq.from, 'gift', n, cur, am);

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
  await tg('sendMessage', { chat_id: chat, ...cta(n, cur, 'gift', await goUrl(app, cq.from, n, cur)) });
}

// ---------- обработка обновлений ----------

// Разбор ссылки ?start=...: «nails_kz», «nails», «kz» или «tattoo-uz».
function parseStart(text) {
  const payload = (text.split(/\s+/)[1] || '').toLowerCase().slice(0, 64);
  const parts = payload.split(/[_-]/).filter(Boolean);
  const n = parts.find((x) => NICHES[x]) || null;
  const c = parts.find((x) => CUR[x]) || 'ru';
  return { payload, n, cur: c };
}

async function onMessage(app, m) {
  const tg = app.tg;
  const chat = m.chat.id;
  if (m.chat.type !== 'private') return;
  const text = (m.text || '').trim();
  const name = (m.from && m.from.first_name) || '';
  if (text.startsWith('/start')) {
    const { payload, n, cur } = parseStart(text);
    const r = n
      ? await tg('sendMessage', { chat_id: chat, ...menu(n, cur, name, true) })
      : await tg('sendMessage', { chat_id: chat, ...picker(cur, true) });
    await track(app, m.from, 'start', n, cur, payload);
    return r;
  }
  return tg('sendMessage', { chat_id: chat, ...html('Я демо-бот и отвечаю на кнопки 🙂\nВыберите сферу, чтобы попробовать запись как клиент:', pickerKb('ru')) });
}

// Какие нажатия записывать в статистику (остальные — просто навигация).
const TRACK = { mf: 'niche', p: 'prices', b: 'book_open', g: 'gift_open' };

async function onCallback(app, cq) {
  const tg = app.tg;
  const p = String(cq.data || '').split(':');
  const a = p[0];
  const toast = (text) => tg('answerCallbackQuery', { callback_query_id: cq.id, text });
  if (a === 'busy') return toast('Это время уже занято — выберите другое 🙂');
  if (a === 'rem') return toast('Это демо: в реальном боте ответ клиента сразу увидит мастер 👍');
  if (a === 'other') return toast('В реальном боте клиент может указать любую сумму');
  await tg('answerCallbackQuery', { callback_query_id: cq.id });
  if (!cq.message) return;

  const chat = cq.message.chat.id;
  const send = (o) => tg('sendMessage', { chat_id: chat, ...o });
  // Старое сообщение (больше 48 ч) или удалённое редактировать нельзя — тогда шлём новое.
  const edit = async (o) => {
    const r = await tg('editMessageText', { chat_id: chat, message_id: cq.message.message_id, ...o });
    if (!r.ok && !/not modified/.test(r.description || '')) return send(o);
    return r;
  };
  const name = cq.from.first_name || '';
  const n = p[1];
  const cur = CUR[p[2]] ? p[2] : 'ru';

  if (a === 'n') return edit(picker(cur, false));
  if (a === 'nn') return send(picker(cur, false));
  if (!NICHES[n]) return edit(picker(cur, false));
  const N = NICHES[n];
  if (TRACK[a]) await track(app, cq.from, TRACK[a], n, cur, '');

  const s = +p[3], d = +p[5], h = +p[6];
  const e = p[4] === '-' || p[4] === undefined ? '-' : +p[4];
  const okS = Number.isInteger(s) && s >= 0 && s < N.services.length;
  const okE = e === '-' || (N.extra && Number.isInteger(e) && e >= 0 && e < N.extra.opts.length);
  const okD = Number.isInteger(d) && d >= 1 && d <= 4;
  const okH = Number.isInteger(h) && h >= 0 && h < N.times.length;
  const gifts = (N.gift || [3000, 5000, 10000]).length;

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
      return booked(app, cq, n, cur, s, e, d, h);
    case 'g': return edit(giftScr(n, cur));
    case 'gn': return send(giftScr(n, cur));
    case 'ga': {
      const ai = +p[3];
      if (!(Number.isInteger(ai) && ai >= 0 && ai < gifts)) break;
      return edit(giftFormat(n, cur, ai));
    }
    case 'gok': {
      const ai = +p[3], f = +p[4];
      if (!(Number.isInteger(ai) && ai >= 0 && ai < gifts) || !(f === 0 || f === 1)) break;
      return giftDone(app, cq, n, cur, ai, f);
    }
  }
  return edit(menu(n, cur, name, false));
}

// ---------- статистика: запись в D1 и второй бот ----------

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS users (uid INTEGER PRIMARY KEY, username TEXT, name TEXT, first_ts INTEGER, last_ts INTEGER, src TEXT, starts INTEGER DEFAULT 0)`,
  `CREATE TABLE IF NOT EXISTS events (id INTEGER PRIMARY KEY AUTOINCREMENT, ts INTEGER NOT NULL, uid INTEGER NOT NULL, kind TEXT NOT NULL, niche TEXT, cur TEXT, info TEXT)`,
  `CREATE INDEX IF NOT EXISTS events_ts ON events (ts)`,
  `CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT)`,
];
let schemaReady = null;
function ensureSchema(db) {
  if (!schemaReady) schemaReady = db.batch(SCHEMA.map((q) => db.prepare(q))).catch((err) => { schemaReady = null; throw err; });
  return schemaReady;
}

const KIND = {
  start: '▶️ открыл бота', niche: '👆 выбрал сферу', prices: '💰 смотрел цены', book_open: '📅 начал запись',
  booked: '✅ записался', gift_open: '🎁 открыл сертификаты', gift: '🎁 оформил сертификат', want: '🔥 нажал «Хочу такого бота»',
};
const COUNTRY = { ru: 'Россия', kz: 'Казахстан', kg: 'Кыргызстан', uz: 'Узбекистан', by: 'Беларусь' };
const nicheTitle = (n) => (NICHES[n] ? NICHES[n].title : 'сфера не выбрана');
// Имя — ссылка на профиль: так можно написать человеку, даже если у него нет @username.
const who = (u) => (u.uid ? `<a href="tg://user?id=${Number(u.uid)}">${esc((u.name || 'Без имени').slice(0, 60))}</a>` : esc((u.name || 'Без имени').slice(0, 60))) + (u.username ? ` (@${esc(u.username)})` : '');
const mskTime = (ts) => {
  const t = new Date(ts + 3 * 3600e3);
  const p2 = (x) => String(x).padStart(2, '0');
  return `${p2(t.getUTCDate())}.${p2(t.getUTCMonth() + 1)} ${p2(t.getUTCHours())}:${p2(t.getUTCMinutes())}`;
};

async function ownerId(env) {
  if (env.OWNER_ID && /^\d+$/.test(String(env.OWNER_ID).trim())) return Number(String(env.OWNER_ID).trim());
  if (!env.DB) return null;
  await ensureSchema(env.DB);
  const row = await env.DB.prepare(`SELECT v FROM meta WHERE k = 'owner'`).first();
  return row ? Number(row.v) : null;
}

// Записывает событие и при важных событиях присылает уведомление владельцу во второй бот.
async function track(app, from, kind, n, cur, info) {
  const env = app.env;
  if (!env.DB || !from) return;
  try {
    await ensureSchema(env.DB);
    const owner = await ownerId(env);
    if (owner && from.id === owner) return; // свои проверки не считаем
    const now = Date.now();
    const name = [from.first_name, from.last_name].filter(Boolean).join(' ').slice(0, 100);
    const username = from.username ? String(from.username).slice(0, 64) : null;
    let isNew = false, starts = 0;
    if (kind === 'start') {
      const prev = await env.DB.prepare('SELECT starts FROM users WHERE uid = ?').bind(from.id).first();
      isNew = !prev;
      starts = (prev ? prev.starts : 0) + 1;
    }
    await env.DB.batch([
      env.DB.prepare(`INSERT INTO users (uid, username, name, first_ts, last_ts, src, starts) VALUES (?1, ?2, ?3, ?4, ?4, ?5, ?6)
        ON CONFLICT(uid) DO UPDATE SET username = ?2, name = ?3, last_ts = ?4, src = COALESCE(NULLIF(?5, ''), src), starts = starts + ?6`)
        .bind(from.id, username, name, now, kind === 'start' ? (info || '') : '', kind === 'start' ? 1 : 0),
      env.DB.prepare('INSERT INTO events (ts, uid, kind, niche, cur, info) VALUES (?, ?, ?, ?, ?, ?)')
        .bind(now, from.id, kind, n || null, cur || null, info ? String(info).slice(0, 100) : null),
    ]);
    if (['start', 'booked', 'gift', 'want'].includes(kind)) {
      const u = { uid: from.id, name, username };
      let t;
      if (kind === 'start') {
        t = (isNew ? '👀 <b>Новый посетитель демо</b>' : `🔁 <b>Снова открыл демо</b> (${starts}-й раз)`) + `\n${who(u)}`;
        t += info ? `\nСсылка: <code>${esc(info)}</code>` : '\nБез метки — открыл бота напрямую';
        if (n || (cur && cur !== 'ru')) t += `\n${nicheTitle(n)} · ${COUNTRY[cur] || cur}`;
      } else {
        t = `<b>${KIND[kind]}</b>\n${who(u)}\n${nicheTitle(n)} · ${COUNTRY[cur] || cur}`;
        if (kind === 'want') t = `🔥 <b>Горячий интерес!</b>\n${who(u)} нажал(а) «Хочу такого бота» (${nicheTitle(n)} · ${COUNTRY[cur] || cur}) и перешёл(ла) в ваш Instagram — проверьте Директ.`;
        else if (info) t += `\n${kind === 'gift' ? 'Сумма' : 'Услуга'}: ${esc(info)}`;
      }
      await notifyOwner(app, t);
    }
  } catch (err) {
    console.log('track error', err && err.message ? err.message : String(err));
  }
}

async function notifyOwner(app, text) {
  const env = app.env;
  if (!env.STATS_TOKEN) return;
  const owner = await ownerId(env);
  if (!owner) return;
  await api(env.STATS_TOKEN)('sendMessage', { chat_id: owner, ...html(text) });
}

// Ссылка кнопки «Хочу такого бота» через /go — так считаем клики. Подпись не даёт подделать уведомление.
async function goUrl(app, from, n, cur) {
  if (!app.origin || !from || !from.id) return IG;
  const sig = (await secretOf(app.env.BOT_TOKEN, 'go:' + from.id)).slice(0, 12);
  return `${app.origin}/go?u=${from.id}&n=${encodeURIComponent(n)}&c=${encodeURIComponent(cur)}&s=${sig}`;
}

const DAY = 86400e3;
// Начало сегодняшнего дня по Москве.
const todayStart = (now) => { const off = 3 * 3600e3; return Math.floor((now + off) / DAY) * DAY - off; };

async function periodStats(db, since) {
  const row = await db.prepare(`SELECT
      COUNT(DISTINCT CASE WHEN kind = 'start' THEN uid END) AS people,
      SUM(kind = 'start') AS starts,
      COUNT(DISTINCT CASE WHEN kind = 'booked' THEN uid END) AS booked,
      COUNT(DISTINCT CASE WHEN kind = 'gift' THEN uid END) AS gift,
      COUNT(DISTINCT CASE WHEN kind = 'want' THEN uid END) AS want
    FROM events WHERE ts >= ?`).bind(since).first();
  const fresh = await db.prepare('SELECT COUNT(*) AS c FROM users WHERE first_ts >= ?').bind(since).first();
  return { people: row.people || 0, starts: row.starts || 0, booked: row.booked || 0, gift: row.gift || 0, want: row.want || 0, fresh: fresh.c || 0 };
}

const line = (title, s) => `<b>${title}:</b> ${s.people} чел. (новых ${s.fresh}) · запусков ${s.starts} · записались ${s.booked} · сертификат ${s.gift} · «Хочу бота» ${s.want}`;

async function statsText(env, now = Date.now()) {
  const db = env.DB;
  await ensureSchema(db);
  const t0 = todayStart(now);
  const [today, yest, week, month, all] = await Promise.all([
    periodStats(db, t0), periodStats(db, t0 - DAY), periodStats(db, now - 7 * DAY), periodStats(db, now - 30 * DAY), periodStats(db, 0),
  ]);
  const yOnly = await db.prepare(`SELECT COUNT(DISTINCT uid) AS c FROM events WHERE kind = 'start' AND ts >= ? AND ts < ?`).bind(t0 - DAY, t0).first();
  const niches = (await db.prepare(`SELECT niche, COUNT(DISTINCT uid) AS c FROM events WHERE ts >= ? AND niche IS NOT NULL GROUP BY niche ORDER BY c DESC LIMIT 5`).bind(now - 30 * DAY).all()).results || [];
  const curs = (await db.prepare(`SELECT cur, COUNT(DISTINCT uid) AS c FROM events WHERE ts >= ? AND kind = 'start' GROUP BY cur ORDER BY c DESC`).bind(now - 30 * DAY).all()).results || [];
  let t = '📊 <b>Статистика демо-бота</b>\n\n';
  t += line('Сегодня', today) + '\n';
  t += `<b>Вчера:</b> ${yOnly.c || 0} чел.\n`;
  t += line('7 дней', week) + '\n';
  t += line('30 дней', month) + '\n';
  t += line('Всё время', all);
  if (niches.length) t += '\n\n<b>Сферы (30 дней):</b> ' + niches.map((r) => `${nicheTitle(r.niche)} ${r.c}`).join(' · ');
  if (curs.length) t += '\n<b>Страны (30 дней):</b> ' + curs.map((r) => `${COUNTRY[r.cur] || r.cur || '—'} ${r.c}`).join(' · ');
  if (!all.starts) t += '\n\nПока никто не заходил. Как только кто-то откроет демо, я сразу пришлю уведомление.';
  return t;
}

async function lastText(env, limit = 15) {
  const db = env.DB;
  await ensureSchema(db);
  const users = (await db.prepare('SELECT uid, username, name, last_ts, src, starts FROM users ORDER BY last_ts DESC LIMIT ?').bind(limit).all()).results || [];
  if (!users.length) return '👥 Посетителей пока нет.';
  const out = [];
  for (const u of users) {
    const ev = (await db.prepare('SELECT kind FROM events WHERE uid = ? GROUP BY kind').bind(u.uid).all()).results || [];
    const kinds = new Set(ev.map((r) => r.kind));
    const best = ['want', 'booked', 'gift', 'book_open', 'prices', 'niche', 'start'].find((k) => kinds.has(k)) || 'start';
    out.push(`${mskTime(u.last_ts)} · ${who(u)}${u.src ? ` · <code>${esc(u.src)}</code>` : ''}\n   ${KIND[best]}${u.starts > 1 ? ` · заходил ${u.starts} раза` : ''}`);
  }
  return `👥 <b>Последние посетители</b> (время московское)\n\n${out.join('\n')}`;
}

const STATS_KB = [[btn('📊 Статистика', 'st'), btn('👥 Кто заходил', 'last')]];

async function onStatsUpdate(app, update) {
  const env = app.env;
  const tg = api(env.STATS_TOKEN);
  const m = update.message, cq = update.callback_query;
  const from = (m && m.from) || (cq && cq.from);
  const chat = (m && m.chat) || (cq && cq.message && cq.message.chat);
  if (!from || !chat || chat.type !== 'private') return;
  if (!env.DB) return tg('sendMessage', { chat_id: chat.id, text: 'База статистики не подключена: добавьте D1-привязку DB к Worker.' });
  await ensureSchema(env.DB);

  let owner = await ownerId(env);
  if (!owner && m && (m.text || '').startsWith('/start')) {
    await env.DB.prepare(`INSERT OR IGNORE INTO meta (k, v) VALUES ('owner', ?)`).bind(String(from.id)).run();
    owner = await ownerId(env);
  }
  if (from.id !== owner) {
    if (cq) return tg('answerCallbackQuery', { callback_query_id: cq.id });
    return tg('sendMessage', { chat_id: chat.id, text: 'Это закрытый бот статистики.' });
  }

  if (cq) {
    await tg('answerCallbackQuery', { callback_query_id: cq.id });
    const text = cq.data === 'last' ? await lastText(env) : await statsText(env);
    return tg('sendMessage', { chat_id: chat.id, ...html(text, STATS_KB) });
  }
  const text = (m.text || '').trim();
  if (text.startsWith('/last')) return tg('sendMessage', { chat_id: chat.id, ...html(await lastText(env), STATS_KB) });
  if (text.startsWith('/stats') || text.startsWith('/today')) return tg('sendMessage', { chat_id: chat.id, ...html(await statsText(env), STATS_KB) });
  const hello = '👋 <b>Бот статистики демо-бота</b>\n\nЯ слежу за @online_admin_demo_bot и сразу пишу сюда, когда:\n' +
    '• кто-то открыл демо (и по какой ссылке пришёл)\n• кто-то дошёл до записи или оформил сертификат\n• кто-то нажал «Хочу такого бота» — это горячий клиент\n\n' +
    'Каждое утро в 9:00 по Москве пришлю сводку за вчера.\n\nКоманды: /stats — цифры, /last — кто заходил.';
  return tg('sendMessage', { chat_id: chat.id, ...html(hello, STATS_KB) });
}

async function dailyDigest(env) {
  if (!env.DB || !env.STATS_TOKEN) return;
  const owner = await ownerId(env);
  if (!owner) return;
  const now = Date.now();
  const t0 = todayStart(now);
  await ensureSchema(env.DB);
  const y = await periodStats(env.DB, t0 - DAY);
  const yOnly = await env.DB.prepare(`SELECT COUNT(DISTINCT uid) AS c FROM events WHERE kind = 'start' AND ts >= ? AND ts < ?`).bind(t0 - DAY, t0).first();
  let t = `☀️ <b>Сводка за вчера</b>\n\nОткрыли демо: ${yOnly.c || 0} чел.`;
  const rows2 = (await env.DB.prepare(`SELECT u.uid, u.name, u.username, e.kind, e.niche, e.cur FROM events e JOIN users u ON u.uid = e.uid
    WHERE e.ts >= ? AND e.ts < ? AND e.kind IN ('start', 'booked', 'gift', 'want') ORDER BY e.ts`).bind(t0 - DAY, t0).all()).results || [];
  const seen = new Map();
  for (const r of rows2) {
    const k = (r.username || r.name || '?');
    const prev = seen.get(k);
    const rank = { start: 0, gift: 1, booked: 2, want: 3 };
    if (!prev || rank[r.kind] > rank[prev.kind]) seen.set(k, r);
  }
  if (seen.size) t += '\n\n' + [...seen.values()].map((r) => `• ${who(r)} — ${KIND[r.kind]} (${nicheTitle(r.niche)}, ${COUNTRY[r.cur] || r.cur || '—'})`).join('\n');
  else t += '\n\nВчера никто не заходил. Самое время разослать ссылку ещё нескольким мастерам.';
  void y;
  await api(env.STATS_TOKEN)('sendMessage', { chat_id: owner, ...html(t, STATS_KB) });
}

// ---------- Telegram API и точка входа ----------

function api(token) {
  return async (method, body) => {
    try {
      const r = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
      });
      const j = await r.json().catch(() => ({ ok: false }));
      if (!j.ok && !/not modified/.test(j.description || '')) console.log('tg error', method, JSON.stringify(j).slice(0, 300));
      return j;
    } catch (err) {
      console.log('tg fetch failed', method, err && err.message ? err.message : String(err));
      return { ok: false, description: 'fetch failed' };
    }
  };
}

async function secretOf(token, kind = 'webhook') {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(kind + ':' + token));
  return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 40);
}

async function setup(origin, env) {
  const token = env.BOT_TOKEN;
  const tg = api(token);
  const me = await tg('getMe', {});
  const wh = await tg('setWebhook', { url: origin + '/webhook', secret_token: await secretOf(token), allowed_updates: ['message', 'callback_query'] });
  const cmd = await tg('setMyCommands', { commands: [{ command: 'start', description: 'Начать демо заново' }] });
  const desc = await tg('setMyDescription', { description: DESC });
  const short = await tg('setMyShortDescription', { short_description: SHORT });
  const out = {
    bot: me.ok ? '@' + me.result.username : 'ошибка: проверьте BOT_TOKEN',
    webhook: wh.ok ? 'подключён' : wh.description || 'ошибка',
    commands: cmd.ok, description: desc.ok, short_description: short.ok,
    stats_db: env.DB ? 'подключена' : 'не подключена (нужна D1-привязка DB)',
  };
  if (env.DB) { try { await ensureSchema(env.DB); } catch (err) { out.stats_db = 'ошибка: ' + err.message; } }
  if (env.STATS_TOKEN) {
    const st = api(env.STATS_TOKEN);
    const sme = await st('getMe', {});
    const swh = await st('setWebhook', { url: origin + '/stats-webhook', secret_token: await secretOf(env.STATS_TOKEN, 'stats'), allowed_updates: ['message', 'callback_query'] });
    await st('setMyCommands', { commands: [{ command: 'stats', description: 'Статистика посещений' }, { command: 'last', description: 'Кто заходил' }] });
    await st('setMyDescription', { description: 'Закрытый бот: статистика и уведомления о посетителях демо-бота.' });
    out.stats_bot = sme.ok ? '@' + sme.result.username : 'ошибка: проверьте STATS_TOKEN';
    out.stats_webhook = swh.ok ? 'подключён' : swh.description || 'ошибка';
  } else {
    out.stats_bot = 'не подключён (нужен секрет STATS_TOKEN)';
  }
  return out;
}

const TEXT = { 'content-type': 'text/plain; charset=utf-8' };

function runJob(ctx, fn) {
  const job = (async () => {
    try { await fn(); } catch (err) { console.log('handler error', err && err.stack ? err.stack : String(err)); }
  })();
  if (ctx && ctx.waitUntil) ctx.waitUntil(job); else return job;
  return null;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const token = env.BOT_TOKEN;
    if (!token) return new Response('Демо-бот: не задан секрет BOT_TOKEN', { status: 500, headers: TEXT });
    const app = { env, origin: url.origin, tg: api(token) };

    if (url.pathname === '/setup') {
      const r = await setup(url.origin, env);
      return new Response(JSON.stringify(r, null, 2), { headers: { 'content-type': 'application/json; charset=utf-8' } });
    }

    if (url.pathname === '/go') {
      // Кнопка «Хочу такого бота»: считаем клик и ведём в Instagram.
      const uid = Number(url.searchParams.get('u'));
      const n = url.searchParams.get('n');
      const c = url.searchParams.get('c');
      const sig = url.searchParams.get('s') || '';
      if (Number.isInteger(uid) && uid > 0 && sig === (await secretOf(token, 'go:' + uid)).slice(0, 12)) {
        const p = runJob(ctx, async () => {
          const row = env.DB ? await (async () => { await ensureSchema(env.DB); return env.DB.prepare('SELECT username, name FROM users WHERE uid = ?').bind(uid).first(); })() : null;
          const [first_name, ...rest] = String((row && row.name) || '').split(' ');
          await track(app, { id: uid, first_name, last_name: rest.join(' '), username: row ? row.username : undefined }, 'want', NICHES[n] ? n : null, CUR[c] ? c : null, '');
        });
        if (p) await p;
      }
      return Response.redirect(IG, 302);
    }

    if (url.pathname === '/webhook' && request.method === 'POST') {
      if (request.headers.get('x-telegram-bot-api-secret-token') !== (await secretOf(token))) return new Response('forbidden', { status: 403 });
      const update = await request.json().catch(() => null);
      if (update) {
        const p = runJob(ctx, async () => {
          if (update.message) await onMessage(app, update.message);
          else if (update.callback_query) await onCallback(app, update.callback_query);
        });
        if (p) await p;
      }
      return new Response('ok');
    }

    if (url.pathname === '/stats-webhook' && request.method === 'POST') {
      if (!env.STATS_TOKEN || request.headers.get('x-telegram-bot-api-secret-token') !== (await secretOf(env.STATS_TOKEN, 'stats'))) return new Response('forbidden', { status: 403 });
      const update = await request.json().catch(() => null);
      if (update) { const p = runJob(ctx, () => onStatsUpdate(app, update)); if (p) await p; }
      return new Response('ok');
    }

    return new Response('Онлайн-администратор | Демо — работает ✅', { headers: TEXT });
  },

  // Ежедневная сводка: в настройках Worker добавьте Cron Trigger «0 6 * * *» (9:00 по Москве).
  async scheduled(event, env, ctx) {
    const p = runJob(ctx, () => dailyDigest(env));
    if (p) await p;
  },
};
