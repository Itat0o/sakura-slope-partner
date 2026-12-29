// Run from the repository root with node --test src/tests/flow.cjs.
// The real index, scripts and character data are loaded from disk. No requests,
// actual clipboard, browser profile or saved player data are accessed.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { parseHTML } = require('linkedom');
const read = name => fs.readFileSync(path.resolve(__dirname, '../..', name), 'utf8');
const html = read('index.html');
const roster = JSON.parse(read('data/characters.json'));
const scripts = [...parseHTML(html).document.querySelectorAll('script[src]')].map(el => {
  const filename = el.src.split('?')[0];
  return new vm.Script(read(filename), {filename});
});
const ROOT = 'https://itat0o.github.io/sakura-slope-partner/';
const SOLO = 'sakura.quiz.v2', PAIR = 'sakura.plus.3', DUO = 'sakura.duo.progress', BOOK = 'sakura.book.3';
const turns = Array.from({length: 25}, (_, i) => i % 4);
const code = 'S3' + turns.join('') + '-AC';
const invitation = '#pair=' + code;
const tick = () => new Promise(resolve => setImmediate(resolve));
async function session({store = new Map(), hash = '', deny = '', clipboard = true, networkFail = false} = {}) {
  const {document, window: dom} = parseHTML(html);
  const $ = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const el = selector => {
    const found = $(selector);
    assert.ok(found, 'Missing ' + selector + ' in ' + $('#app').textContent.trim().slice(0, 65));
    return found;
  };
  const text = selector => el(selector).textContent.trim();
  const modal = $('#modal');
  modal.showModal = () => {modal.open = true};
  modal.close = () => {
    if (!modal.open) return;
    modal.open = false;
    modal.dispatchEvent(new dom.Event('close'));
  };
  dom.HTMLTextAreaElement.prototype.select ??= function () {this.selected = true};
  const location = new URL(ROOT + hash);
  const history = {replaceState: (_, __, to) => {location.href = new URL(to, location).href}};
  const guard = n => {
    if (deny === 'all' || deny === n) throw new Error('Storage denied');
  };
  const localStorage = {
    getItem(k) {guard('read'); return store.get(k) ?? null},
    setItem(k, v) {guard('write'); store.set(k, String(v))},
    removeItem(k) {guard('remove'); store.delete(k)}
  };
  const messages = [], listeners = {}, timers = new Map();
  const navigator = clipboard ? {clipboard: {writeText: async t => messages.push(t)}} : {};
  let timerID = 0;
  const ctx = vm.createContext({
    console, document, location, history, localStorage, navigator,
    fetch: async url => {
      if (networkFail) {
        networkFail = false;
        return {ok: false, status: 500};
      }
      assert.equal(url.split('?')[0], 'data/characters.json');
      return {ok: true, json: async () => roster};
    },
    setTimeout(fn, ms) {timers.set(++timerID, {fn, ms}); return timerID},
    clearTimeout(id) {timers.delete(id)},
    requestAnimationFrame(fn) {fn()},
    addEventListener(type, fn) {(listeners[type] ??= []).push(fn)},
    scrollTo() {}
  });
  ctx.window = ctx;
  scripts.forEach(script => script.runInContext(ctx));
  await tick();
  function advance() {
    for (const [id, {fn, ms}] of timers) {
      if (ms < 500) {
        timers.delete(id);
        fn();
      }
    }
  }
  function enter(selector, value) {
    const input = el(selector);
    input.value = value;
    input.dispatchEvent(new dom.Event('input', {bubbles:true}));
  }
  function tap(action, suffix = '', auto = true) {
    const selector = '[data-action="' + action + '"]' + suffix;
    const button = modal.open ? modal.querySelector(selector) : el(selector);
    assert.ok(button, 'Missing ' + selector + ' in dialog ' + text('#modal').slice(0, 65));
    assert.ok(!button.disabled && !button.closest('[hidden]'), 'Unavailable ' + selector);
    button.click();
    if (auto) advance();
  }
  const answer = (i, auto) => tap('answer', '[data-i="' + i + '"]', auto);
  return {
    $, all, el, text, tap, advance, modal, enter, answer, store, messages, navigator, location,
    saved: key => JSON.parse(store.get(key) || 'null'),
    mode: name => tap('mode', '[data-value="' + name + '"]'),
    gender: g => {
      const e = el('input[name=gender][value="' + g + '"]');
      e.checked = true;
      e.dispatchEvent(new dom.Event('change', {bubbles: true}));
    },
    solve: (values = turns, stars = []) => values.forEach((v, i) => {
      if (stars.includes(i)) tap('star');
      answer(v);
    }),
    invite: value => {
      location.hash = value;
      for (const fn of listeners.hashchange || []) fn();
    },
    copy: async action => {
      const n = messages.length;
      tap(action);
      await tick();
      assert.equal(messages.length, n + 1);
      return messages.at(-1);
    }
  };
}

test('home, double-tap guard, star cap, back, edit, refresh, reset', async () => {
  let s = await session();
  assert.ok(s.text('#total').includes(roster.length + ' 位角色'));
  s.enter('#nickInput', '花花');
  s.gender('male');
  s.tap('start');
  s.tap('star');
  s.answer(0, false);
  s.answer(1, false);
  s.tap('star', '', false);
  s.advance();
  assert.deepEqual(s.saved(SOLO).answers, [0]);
  assert.deepEqual(s.saved(SOLO).starred, [0]);
  s.solve([1, 2], [0, 1]);
  s.tap('star');
  assert.match(s.text('#starHint'), /最多/);
  assert.deepEqual(s.saved(SOLO).starred, [0, 1, 2]);
  s.tap('back');
  assert.equal(s.el('.picked').dataset.i, '2');
  s.tap('star');
  s.answer(3);
  s = await session({store: s.store});
  assert.equal(s.el('#nickInput').value, '花花');
  assert.equal(s.el('input[value=male]').checked, true);
  assert.match(s.text('[data-action=start]'), /第 4 题/);
  assert.deepEqual(s.saved(SOLO).answers, [0, 1, 3]);
  assert.deepEqual(s.saved(SOLO).starred, [0, 1]);
  s.tap('reset');
  assert.deepEqual(s.saved(SOLO).answers, []);
  assert.deepEqual(s.saved(SOLO).starred, []);
  s.tap('back');
  s.el('.welcome');
});

test('same invitation on a fresh page preserves partial answers', async () => {
  const a = await session({hash: invitation});
  assert.equal(a.location.hash, '');
  a.tap('start');
  a.solve([1, 2, 0], [0]);
  const b = await session({hash: invitation, store: a.store});
  assert.deepEqual(b.saved(DUO).answers, [1, 2, 0]);
  assert.deepEqual(b.saved(DUO).starred, [0]);
  assert.match(b.text('[data-action=start]'), /第 4 题/);
});

test('same invitation received in the current tab preserves partial answers', async () => {
  const s = await session({hash: invitation});
  s.tap('start');
  s.solve([1, 2, 0], [0]);
  s.invite(invitation);
  assert.deepEqual(s.saved(DUO).answers, [1, 2, 0]);
  assert.deepEqual(s.saved(DUO).starred, [0]);
});

test('manual invite during player one: cancel keeps answers, replace starts player two', async () => {
  const s = await session();
  s.mode('duo');
  s.tap('start');
  s.solve([3, 2, 1], [2]);
  s.tap('home');
  const draft = s.saved(DUO);
  const join = () => {
    s.tap('join');
    s.enter('#duo-code', code);
    s.tap('accept');
    assert.ok(s.modal.open && s.$('#modal [data-action=replace-pair]'));
    assert.deepEqual(s.saved(DUO), draft);
    assert.equal(s.saved(PAIR).peer, null);
  };
  join();
  s.tap('close');
  assert.match(s.text('[data-action=start]'), /第 4 题/);
  join();
  s.tap('replace-pair');
  assert.equal(s.modal.open, false);
  assert.deepEqual(s.saved(PAIR).peer.a, turns);
  assert.deepEqual(s.saved(DUO), {answers:[], starred:[], step:0});
  s.tap('start');
  assert.match(s.text('.quiz'), /第二位/);
});

test('new link while waiting to hand off cannot silently replace player one', async () => {
  const a = await session();
  a.mode('duo');
  a.tap('start');
  a.solve(turns, [0, 2]);
  const first = a.saved(PAIR).peer;
  const s = await session({store:a.store, hash:'#pair=' + code.slice(0, -1) + 'B'});
  assert.ok(s.modal.open && s.$('#modal [data-action=replace-pair]'));
  assert.deepEqual(s.saved(PAIR).peer, first);
  assert.equal(s.location.hash, '');
  s.tap('close');
  s.tap('handoff');
  assert.equal(await s.copy('code'), code);
});

test('new link while switched back to solo protects both drafts and previous duo history', async () => {
  let s = await session({hash:invitation});
  s.tap('start');
  s.solve(turns, [0, 2]);
  const book = s.saved(BOOK);
  s.tap('home');
  s.invite(invitation);
  s.tap('start');
  s.solve([3, 3, 0, 1], [1]);
  const duo = s.saved(DUO);
  const first = s.saved(PAIR).peer;
  s.tap('home');
  s.mode('solo');
  s.tap('start');
  s.solve([1, 2], [0]);
  const solo = s.saved(SOLO);
  const incoming = '#pair=S3' + '3'.repeat(25) + '-';
  s = await session({store:s.store, hash:incoming});
  assert.ok(s.modal.open && s.$('#modal [data-action=replace-pair]'));
  s.tap('close');
  assert.equal(s.saved(PAIR).mode, 'solo');
  assert.deepEqual(s.saved(SOLO), solo);
  assert.deepEqual(s.saved(PAIR).peer, first);
  assert.deepEqual(s.saved(DUO), duo);
  s.invite(invitation);
  assert.equal(s.modal.open, false);
  assert.match(s.text('[data-action=start]'), /第 5 题/);
  s.invite(incoming);
  assert.ok(s.modal.open);
  assert.deepEqual(s.saved(PAIR).peer, first);
  assert.deepEqual(s.saved(DUO), duo);
  s.tap('replace-pair');
  assert.deepEqual(s.saved(PAIR).peer.a, Array(25).fill(3));
  assert.deepEqual(s.saved(DUO), {answers:[], starred:[], step:0});
  assert.deepEqual(s.saved(SOLO), solo);
  assert.deepEqual(s.saved(BOOK), book);
  s.tap('start');
  s.solve(Array(25).fill(3));
  assert.equal(s.text('.duo-score b'), '100%');
  assert.deepEqual(s.saved(BOOK).history[1], book.history[0]);
});

test('storage removal rejected does not claim data was removed', async () => {
  const s = await session({deny: 'remove'});
  s.enter('#nickInput', '旧称呼');
  s.tap('history');
  s.tap('clear');
  s.tap('clear-yes');
  assert.notEqual(s.saved(SOLO), null);
  assert.match(s.text('#toast'), /未能|无法|失败|拒绝|禁止|不能|未清|设置|不允许/);
});

test('solo report, letter, rename, share, alternatives, replay and badges', async () => {
  let s = await session();
  s.gender('male');
  s.enter('#nickInput', '花花');
  s.tap('start');
  s.solve(turns, [0, 2, 24]);
  const name = s.text('.report .identity h1');
  const score = s.text('.report-head strong');
  assert.ok(roster.some(c => c.gender === 'male' && c.name === name));
  assert.doesNotMatch(s.text('.report'), /undefined|NaN|null/);
  assert.equal(s.all('.scale').length, 6);
  assert.equal(s.all('.season-card').length, 4);
  assert.equal(s.all('.clues .gold-pill').length, 3);
  assert.equal(s.all('[data-action=compare]').length, 3);
  assert.equal(s.all('[data-action=report]').length, 5);
  assert.deepEqual(s.saved(SOLO).answers, []);
  assert.deepEqual(s.saved(BOOK).history[0].a, turns);
  s.tap('open-letter');
  assert.match(s.text('.letter-salute'), /花花/);
  s.tap('edit-nick');
  s.enter('#modalNickInput', ' <b>阿花</b> ');
  s.tap('save-nick');
  assert.equal(s.modal.open, false);
  assert.match(s.text('.letter-salute'), /<b>阿花<\/b>/);
  assert.equal(s.$('.letter-salute b'), null);
  assert.ok((await s.copy('copy-letter')).includes(s.text('.letter-salute')));
  s.tap('fold-letter');
  assert.equal(s.$('.letter-paper'), null);
  const result = await s.copy('copy-result');
  assert.ok(result.includes(name) && result.includes(score) && result.endsWith(ROOT));
  assert.ok(!result.includes('阿花'));
  assert.equal(await s.copy('share'), result);
  s.tap('report');
  assert.notEqual(s.text('.identity h1'), name);
  const compareName = s.text('[data-action=compare] b');
  s.tap('compare');
  assert.equal(s.text('.identity h1'), compareName);
  assert.equal(s.saved(BOOK).history.length, 1);
  s = await session({store:s.store});
  s.tap('history');
  assert.equal(s.all('.earned').length, 3);
  assert.ok(s.text('.entry').includes(name));
  s.tap('replay');
  assert.equal(s.text('.report .identity h1'), name);
  assert.equal(s.text('.report-head strong'), score);
  s.tap('open-letter');
  assert.match(s.text('.letter-salute'), /阿花/);
});

test('codex pagination, filters, no results, search, daily and target report', async () => {
  let s = await session();
  s.tap('daily');
  const today = s.text('#modal .identity h1');
  s.tap('close');
  s.tap('daily');
  assert.equal(s.text('#modal .identity h1'), today);
  assert.deepEqual(s.saved(BOOK).awards, ['morning']);
  s.tap('close');
  s.tap('codex');
  assert.equal(s.all('#grid button').length, 30);
  s.tap('more');
  assert.equal(s.all('#grid button').length, 60);
  s.tap('filter', '[data-g=male]');
  assert.equal(parseInt(s.text('#count')), roster.filter(c => c.gender === 'male').length);
  assert.equal(s.all('#grid button').length, 30);
  s.enter('input[type=search]', '一串不存在的名字000');
  assert.equal(s.all('#grid button').length, 0);
  assert.equal(s.el('#more').hidden, true);
  const c = roster.find(c => c.gender === 'male');
  s.enter('input[type=search]', c.name);
  s.tap('profile');
  assert.equal(s.text('#modal .identity h1'), c.name);
  s.tap('list');
  assert.equal(s.el('input[type=search]').value, c.name);
  s.tap('close');
  s.mode('target');
  s.tap('start');
  s.enter('input[type=search]', c.anime);
  s.tap('target', '[data-i="' + roster.indexOf(c) + '"]');
  assert.equal(s.modal.open, false);
  s = await session({store:s.store});
  assert.equal(s.text('[data-action=pick] b'), c.name);
  s.tap('start');
  s.solve();
  assert.equal(s.text('.report .identity h1'), c.name);
  assert.match(s.text('.report-head'), /本命/);
  assert.ok(s.saved(BOOK).awards.includes('wish'));
  assert.equal(s.saved(BOOK).history[0].g, 'male');
  s.tap('history');
  s.tap('replay');
  assert.equal(s.text('.report .identity h1'), c.name);
});

test('pass-and-play, nickname privacy, duo replay and independent solo draft', async () => {
  let s = await session();
  s.enter('#nickInput', '原来的昵称');
  s.tap('start');
  s.solve([2, 0, 3], [2]);
  const soloDraft = s.saved(SOLO);
  s.tap('home');
  s.mode('duo');
  s.tap('start');
  s.solve(turns.slice(0, 5), [0, 2]);
  s.tap('home');
  s.mode('solo');
  assert.deepEqual(s.saved(SOLO), soloDraft);
  s.mode('duo');
  s = await session({store:s.store});
  assert.match(s.text('[data-action=start]'), /第 6 题/);
  s.tap('start');
  s.solve(turns.slice(5));
  assert.equal(s.saved(PAIR).peer.n, '');
  assert.equal(await s.copy('invite'), ROOT + invitation);
  assert.equal(await s.copy('code'), code);
  s = await session({store:s.store});
  s.tap('handoff');
  s.tap('start');
  s.solve(turns, [0, 2]);
  assert.equal(s.text('.duo-score b'), '100%');
  assert.equal(s.all('.scale .their').length, 6);
  assert.equal(s.saved(PAIR).peer, null);
  assert.equal(s.saved(BOOK).history.length, 1);
  assert.ok(!s.store.get(BOOK).includes('原来的昵称'));
  assert.ok(s.saved(BOOK).awards.includes('duo'));
  assert.match(await s.copy('copy-duo'), /100%/);
  s.tap('home');
  s.tap('history');
  s.tap('replay');
  assert.equal(s.text('.duo-score b'), '100%');
  s.tap('home');
  s.mode('solo');
  assert.deepEqual(s.saved(SOLO), soloDraft);
  assert.match(s.text('[data-action=start]'), /第 4 题/);
});

test('manual invitation, invalid codes, different answers, forget and cleanup', async () => {
  const s = await session({hash:'#pair=bogus'});
  assert.match(s.text('#toast'), /邀请码/);
  s.mode('duo');
  s.tap('join');
  for (const bad of [code + 'C', code + 'Z', code + 'DE', code.slice(1)]) {
    s.enter('#duo-code', bad);
    s.tap('accept');
    assert.ok(s.modal.open && s.text('#join-error'));
  }
  s.enter('#duo-code', ' ' + ROOT + invitation + ' ');
  s.tap('accept');
  assert.deepEqual(s.saved(PAIR).peer.a, turns);
  s.tap('handoff');
  s.tap('forget');
  assert.equal(s.saved(PAIR).peer, null);
  s.tap('join');
  s.enter('#duo-code', code);
  s.tap('accept');
  s.tap('start');
  s.solve(turns.map(v => 3 - v));
  assert.ok(parseInt(s.text('.duo-score b')) <= 60);
  assert.doesNotMatch(s.text('.duo-report'), /undefined|NaN|null/);
  s.tap('home');
  s.mode('solo');
  s.enter('#nickInput', '旧昵称');
  s.tap('start');
  s.answer(0);
  s.store.set('unrelated', 'safe');
  s.tap('history');
  s.tap('clear');
  s.tap('close');
  assert.equal(s.saved(BOOK).history.length, 1);
  s.tap('history');
  s.tap('clear');
  s.tap('clear-yes');
  assert.deepEqual([...s.store], [['unrelated', 'safe']]);
  assert.equal(s.el('#nickInput').value, '');
  s.tap('history');
  assert.equal(s.all('.earned,.entry').length, 0);
});

test('denied storage, no clipboard and failed initial data load', async () => {
  const s = await session({deny:'all', clipboard:false, networkFail:true});
  s.tap('retry');
  await tick();
  s.tap('start');
  assert.match(s.text('.quiz small'), /仅在页面/);
  s.solve();
  s.tap('copy-result');
  await tick();
  assert.ok(s.el('#manual').value.includes(ROOT));
  s.tap('close');
  s.tap('history');
  assert.equal(s.all('.entry').length, 1);
  assert.match(s.text('#modal'), /禁止存储|离开后/);
  s.tap('replay');
  s.el('.report');
  assert.equal(s.store.size, 0);
});

test('normalized work count, full-width queries, translated names and work titles', async () => {
  const s = await session();
  const count = new Set(roster.map(c => c.anime.normalize('NFKC').toLowerCase())).size;
  assert.ok(s.text('#total').includes(count + ' 部作品'));
  s.tap('info');
  assert.ok(s.text('#modal').includes(count + ' 部作品'));
  s.tap('close');
  s.tap('codex');
  for (const [query, expected] of [
    [' ＲＥ：从零开始 ', '爱蜜莉雅'],
    ['一色彩羽', '一色伊吕波'],
    ['到了异世界就拿出真本事', '洛琪希']
  ]) {
    s.enter('input[type=search]', query);
    assert.ok(s.text('#grid').includes(expected));
  }
});

test('share sheet cancellation is private and a failed share falls back to copy', async () => {
  const s = await session();
  s.enter('#nickInput', '不公开的称呼');
  s.tap('start');
  s.solve();
  let sent;
  s.navigator.share = async p => {sent = p; throw {name:'AbortError'}};
  s.tap('share');
  await tick();
  assert.equal(sent.url, ROOT);
  assert.doesNotMatch(sent.text, /不公开的称呼/);
  assert.equal(s.messages.length, 0);
  s.navigator.share = async () => {throw new Error('Unsupported')};
  assert.equal(await s.copy('share'), sent.text + '\n' + ROOT);
});

test('damaged drafts are ignored and new records keep only the latest 15', async () => {
  const old = Array.from({length:15}, (_, i) => ({
    a:turns, s:[0], g:'all', n:'旧称呼' + i, t:Date.now() - i * 1000
  }));
  const store = new Map([
    [SOLO, JSON.stringify({answers:[9], step:1, starred:[-1, 25]})],
    [DUO, JSON.stringify({answers:[], step:20, starred:[]})],
    [PAIR, 'incomplete'],
    [BOOK, JSON.stringify({history:[null, {}, ...old], awards:['unknown'], met:[]})]
  ]);
  const s = await session({store});
  assert.equal(s.$('[data-action=reset]'), null);
  s.mode('duo');
  assert.equal(s.$('[data-action=reset]'), null);
  s.mode('solo');
  s.enter('#nickInput', '新称呼');
  s.tap('start');
  s.solve();
  const book = s.saved(BOOK);
  assert.equal(book.history.length, 15);
  assert.equal(book.history[0].n, '新称呼');
  assert.equal(book.history.at(-1).n, '旧称呼13');
  assert.deepEqual(book.awards, ['first']);
  s.tap('history');
  assert.equal(s.all('.entry').length, 15);
  s.tap('replay', '[data-i="14"]');
  s.tap('open-letter');
  assert.match(s.text('.letter-salute'), /旧称呼13/);
});

test('removing an invitation protects an unfinished second draft', async () => {
  const s=await session({hash:invitation});
  s.tap('start');
  s.solve([2,3,0],[1]);
  s.tap('home');
  s.tap('handoff');
  s.tap('forget');
  s.tap('close');
  assert.deepEqual(s.saved(DUO).answers,[2,3,0]);
  assert.deepEqual(s.saved(PAIR).peer.a,turns);
  s.tap('forget');
  s.tap('forget-confirmed');
  assert.deepEqual(s.saved(DUO).answers,[]);
  assert.equal(s.saved(PAIR).peer,null);
});

test('a nickname is opt-in on each new poster', async () => {
  const s = await session();
  s.enter('#nickInput','晚樱');
  s.tap('start');
  s.solve();
  s.tap('poster');
  assert.equal(s.el('#showPosterName').hasAttribute('checked'),false);
  assert.match(s.text('.poster-name'),/晚樱/);
  s.tap('close');
  assert.match(s.text('#letterSection'),/晚樱/);
});
