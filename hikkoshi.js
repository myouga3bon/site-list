/* アプリの引っ越し（前の住所 → 稲里アプリ）。全アプリ共通で、このファイル1つだけ。
   前の住所：引っ越しボタンを出し、この端末に残っている記録（localStorage）を丸ごと、生徒コードごとに預ける。届いた数を照合してから完了にする。
   新しい住所：アプリを開く前の専用ページ（/_mi）で受け取り、書けたことを1つずつ確かめる。
   ON が false の間は、ページのいちばん上（題名やロゴなど、ボタンではない所）を5回続けてタップした端末か、?hikkoshi=1 で開いたときだけ出る（お試し）。
   一覧（/site-list/）：初めて開いたときに1回だけ、前の住所を順に回って記録が残っているかを見る。残っていれば注意を出し、押すと、残っている所を順に回って全部うつす（courier と ichiran）。
   別の住所の記録は埋めこみでは読めないので、画面ごと移ってもどる。MITE が false の間は、一覧を ?utsusu=1 で開いた端末だけ（?utsusu=0 でやめる）。 */
(() => {
  if (window.__hikkoshi) return; window.__hikkoshi = 1;
  const ON = false, MITE = false;
  const NEW = window.__HIKKOSHI_API || 'https://inasato-apps.pages.dev', C = '#c94f7f', here = location;
  // 前の住所 → 新しいフォルダ名（'' は住所のとおり）
  const HOSTS = { 'myouga3bon.github.io': '', 'meishi-quiz.pages.dev': 'meishi-quiz', 'inasato-target1900.pages.dev': 'target1900-quiz', 'inasato-leap.pages.dev': 'leap-quiz', 'kobun-drill.pages.dev': 'kobun-drill', 'irohani-kotan.pages.dev': 'irohani-kotan', 'inasato-goi-tore.pages.dev': 'inasato-goi-tore' };
  // 前の住所で、記録を見る・送るページ（HOSTS と同じ順）
  const AT = Object.keys(HOSTS).map((h, i) => `https://${h}/${i ? '' : 'site-list/okuru.html'}`), LIST = '/site-list/';
  // 送らないもの：引っ越し自身の印／教室タブレットの切り替え／端末の番号／検定の「とちゅう」の印（移すと中断あつかいで級が下がる）／私用のもの
  const SKIP = /^(hikkoshi|@|nosake-|inalog\.dev$|goi_kprog_v1$|meishiKenteiProg$)/;
  // 設定など、混ぜずにどちらか一方を使うもの
  const WHOLE = /(CustomRange|KenteiCount|goi_kcount_v1|radian-drill-v1)$/, WHOLE_IN = ['cfg', 'plan'];
  // 記録の名前の頭 → 画面に出す名前、その記録を使うアプリのフォルダ名
  const LABELS = [['josaiMath', '城西薬 数学', 'josai-yaku-sugaku'], ['josaiEng', '城西薬 英語', 'josai-yaku-sugaku'], ['leap', 'LEAP', 'leap-quiz'], ['target1900', 'ターゲット1900', 'target1900-quiz'], ['meishi', 'わかる英単語５級テスト', 'meishi-quiz'], ['kobunDrill', '古文単語ドリル', 'kobun-drill'], ['irohaniKotan', 'いろはに古単', 'irohani-kotan'], ['goi_', '言葉のちからアップ', 'inasato-goi-tore'], ['rekishiKuran', '歴史マスプリテスト', 'rekishi-kuran-test'], ['rekishiMaster6', '歴史マスプリテスト', 'rekishi-kuran-test'], ['chiriMasupuri', '地理マスプリテスト', 'chiri-masupuri'], ['kouminMasupuri', '公民マスプリテスト', 'koumin-masupuri'], ['kanjiTeisei', '漢字訂正テスト', 'kanji-teisei'], ['slashstock_gakkuma', 'フリックリーディング', 'slash-reading-gakkuma'], ['slashstock_claude', 'フリックリーディング', 'slash-reading-kuro'], ['slashstock', 'フリックリーディング', 'slash-reading'], ['iuhwMath', '国際医療福祉大 数学', 'iuhw-sugaku'], ['yokohamaMath', '横浜薬科大 数学', 'yokohama-yaku-sugaku'], ['nk', '長野県 カコモン', 'nagano-kakomon'], ['chibaDrill', '千葉 点数アップドリル', 'chiba-drill2'], ['mps-', 'ストリーム', 'masupuri-stream chiri-nagare rekishi-nagare koumin-nagare rika-nagare'], ['nagare-rate', 'ストリーム', 'masupuri-stream chiri-nagare rekishi-nagare koumin-nagare rika-nagare'], ['nagare', 'ストリーム', 'masupuri-stream rekishi-nagare'], ['chiri-nagare', 'ストリーム', 'masupuri-stream chiri-nagare'], ['koumin-blank', 'ストリーム', 'masupuri-stream koumin-nagare'], ['rika-nagare', 'ストリーム', 'masupuri-stream rika-nagare'], ['radian', '弧度法ドリル', 'radian-drill'], ['sh', '俊英 過去問', 'shunei-kakomon-honpen shunei-kakomon-kaisetsu'], ['bg_', '文化学園 過去問', 'bunka-kakomon-honpen bunka-kakomon-kaisetsu'], ['tk_', '文化学園 過去問', 'bunka-kakomon-honpen bunka-kakomon-kaisetsu']];
  const L = { get: k => { try { return localStorage.getItem(k) } catch (e) { return null } }, set: (k, v) => { try { localStorage.setItem(k, v); return localStorage.getItem(k) === v } catch (e) { return false } }, del: k => { try { localStorage.removeItem(k) } catch (e) {} }, keys: () => { try { return Object.keys(localStorage) } catch (e) { return [] } } };
  const S = { get: k => { try { return sessionStorage.getItem(k) } catch (e) { return null } }, set: (k, v) => { try { sessionStorage.setItem(k, v) } catch (e) {} } };
  const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), android = /Android/.test(ua);
  const alone = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches, q = new URLSearchParams(here.search);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const empty = v => v == null || /^\s*(|\{\}|\[\]|null|""|0|false)\s*$/.test(v);
  const label = k => LABELS.find(l => k.startsWith(l[0])), names = ks => [...new Set(ks.map(k => label(k)[1]))];
  const own = (ks, app) => ks.filter(k => (label(k) || [0, 0, ''])[2].split(' ').includes(app));      // いま開いているアプリの記録だけ（ほかのアプリの名前は画面に出さない）

  /* ---------- 2つの記録を合わせる（どちらの記録も消さない） ---------- */
  function merge(key, a, b, first) {      // a＝届いた記録、b＝この端末の記録
    if (b == null || a === b) return a; if (empty(b)) return a; if (empty(a)) return b;
    if (WHOLE.test(key)) return first ? a : b;
    let x, y; try { x = JSON.parse(a); y = JSON.parse(b) } catch (e) { return first ? a : b }
    return JSON.stringify(mix(x, y, first, ''));
  }
  function mix(x, y, first, name) {
    if (y === undefined || y === null) return x; if (x === undefined || x === null) return y;
    if (typeof x !== typeof y || Array.isArray(x) !== Array.isArray(y)) return first ? x : y;
    if (typeof x === 'number') return Math.max(x, y);
    if (typeof x === 'boolean') return x || y;
    if (typeof x === 'string') return first ? x : y;
    if (Array.isArray(x)) {
      const num = z => z.every(n => typeof n === 'number');
      if (name === 'c' && num(x) && num(y)) return Array.from({ length: Math.max(x.length, y.length) }, (_, i) => Math.max(x[i] || 0, y[i] || 0));      // 章ごとの回数
      const have = new Map(); for (const v of x) { const j = JSON.stringify(v); have.set(j, (have.get(j) || 0) + 1) }
      const out = [...x]; for (const v of y) { const j = JSON.stringify(v), n = have.get(j) || 0; if (n) have.set(j, n - 1); else out.push(v) }
      const id = v => v && typeof v === 'object' ? [v.id, v.t, v.ts, v.time].find(n => typeof n === 'number') : undefined;
      return out.length && out.every(v => id(v) !== undefined) ? out.sort((p, r) => id(p) - id(r)) : out;
    }
    const o = {}; for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) o[k] = WHOLE_IN.includes(k) && k in x && k in y ? (first ? x[k] : y[k]) : mix(x[k], y[k], first, k); return o;
  }

  /* ---------- 画面 ---------- */
  let root = null, ins = null; const imported = () => { const v = L.get('hikkoshi_in'); if (!v) return []; try { const a = JSON.parse(v); return Array.isArray(a) ? a : ['old'] } catch (e) { return [] } };
  addEventListener('beforeinstallprompt', e => { if (!(q.get('hikkoshi') === '1' && here.origin === NEW)) return; e.preventDefault(); ins = e; const b = root && root.getElementById('add'); if (b) b.hidden = false });
  const show = (html, cover) => {
    if (!root) { const h = document.createElement('div'); h.id = 'hikkoshi'; document.body.append(h); root = h.attachShadow({ mode: 'open' }) }
    root.innerHTML = `<style>*{box-sizing:border-box;margin:0}[hidden]{display:none!important}.bg{position:fixed;inset:0;z-index:2147483000;background:${cover ? '#fff4f8' : '#4a1a2b99'};display:grid;place-items:center;padding:16px;overflow:auto}
.box{background:#fff;color:#3a2a2f;border-radius:20px;padding:22px 18px;width:min(400px,100%);display:grid;gap:14px;text-align:center;font:500 16px/1.7 "Hiragino Maru Gothic ProN","BIZ UDPGothic","Noto Sans JP",sans-serif}
h2{font-size:21px;line-height:1.4}b{color:${C}}input{font:700 30px/1.2 sans-serif;letter-spacing:.25em;text-align:center;width:100%;padding:12px;border:2px solid #b9ddf3;border-radius:14px;background:#eaf5fd;color:inherit}
button,.a{font-family:inherit;font-weight:700;font-size:17px;line-height:1.4;border:0;border-radius:14px;padding:14px;width:100%;background:${C};color:#fff;cursor:pointer;text-decoration:none;display:block}button.s,.a.s{background:none;color:${C};font-size:15px;padding:8px}button:disabled{opacity:.6}
:focus-visible{outline:3px solid #f28c28;outline-offset:2px}.e{color:#a3231a;font-weight:700}.fab{position:fixed;z-index:2147482000;right:12px;bottom:calc(14px + env(safe-area-inset-bottom));width:auto;border-radius:99px;padding:13px 20px;box-shadow:0 4px 14px #4a1a2b55}
ol,ul{text-align:left;padding:0;list-style:none;display:grid;gap:8px}li{background:#fff4f8;border-radius:12px;padding:8px 12px;font-size:15px}ul{max-height:30vh;overflow:auto}ul li::before{content:"✓ ";color:${C};font-weight:700}svg{width:24px;height:24px;vertical-align:-5px}</style>${html}`;
    return id => root.getElementById(id);
  };
  const box = (t, inner, tag = 'div', at = '') => `<div class="bg"><${tag} class="box" role="dialog" aria-modal="true" aria-labelledby="t" ${at}><h2 id="t">${t}</h2>${inner}</${tag}></div>`;
  const list = a => a.length ? `<ul>${a.map(n => `<li>${esc(n)}</li>`).join('')}</ul>` : '';
  const hide = () => { if (root) root.innerHTML = '' };

  /* ---------- 前の住所 ---------- */
  const mine = () => L.keys().filter(k => !SKIP.test(k) && L.get(k) != null);
  async function sendAll(who) {      // who＝{ code } か { tok }
    const up = [...crypto.getRandomValues(new Uint8Array(11))].map(b => b.toString(16).padStart(2, '0')).join('');
    const post = async o => { const r = await fetch(NEW + '/_mv', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ ...who, up, ...o }) }), j = await r.json(); if (!j.ok) throw { say: j.e || 'もう一度ためしてね' }; return j };
    let n = 0, len = 0, items = [], size = 0; const ok = v => v.toWellFormed ? v.toWellFormed() : v;
    for (const k of mine()) { const v = ok(L.get(k)); for (let i = 0, p = 0; i === 0 || i < v.length; p++) { let e = Math.min(i + 200000, v.length); if (e < v.length && /[\ud800-\udbff]/.test(v[e - 1])) e--; const s = v.slice(i, e); items.push([k, p, s]); n++; len += [...s].length; size += s.length + k.length; i = e || 1; if (size > 200000) { await post({ items }); items = []; size = 0 } } }
    await post({ items }); await post({ done: 1, n, len });      // 数と長さが全部合ったときだけ、完了になる
  }
  // 一覧から順に回ってくる所。#okuru=見るだけなら mi、送るなら通行証 &h=まだ回っていない住所の番号 &r=記録があった住所の番号
  async function courier(m) {
    const me = AT.findIndex(u => new URL(u).origin === here.origin), left = [...(m.get('h') || '')].filter(i => AT[i] && +i !== me), tok = m.get('okuru'), look = tok === 'mi';
    history.replaceState(null, '', here.pathname + here.search);
    const next = r => {
      if (left.length) return here.replace(AT[left[0]] + '#' + new URLSearchParams({ okuru: tok, h: left.join(''), r }));
      here.replace(look ? `${NEW}${LIST}#aru=${r}` : `${NEW}/_mi?next=${encodeURIComponent(LIST + '#utsusi=ok')}`);
    };
    const r = (m.get('r') || '').replace(/\D/g, ''), has = !L.get('hikkoshi_okuri') && mine().some(k => label(k) && !empty(L.get(k)));
    show(box(look ? '前の記録を確かめています' : '移行しています', '<p>そのまま待ってね</p>'), true);
    if (look) return next(r + (has ? me : ''));
    // hikkoshi_okuri＝ここの記録はもう送った。新しい住所の印が消えても、もう一度うながさない
    const send = async () => {
      show(box('移行しています', '<p>そのまま待ってね</p>'), true);
      try { await sendAll({ tok }); L.set('hikkoshi_okuri', '1'); next('') } catch (e) { ask('移行できませんでした', e && e.say || '通信できませんでした', 'もう一度') }
    };
    const ask = (t, p, b) => { const $ = show(box(t, `${p ? `<p class="e" role="alert">${esc(p)}</p>` : ''}<button id="r">${b}</button><button class="s" id="x">もどる</button>`), true); $('r').onclick = send; $('x').onclick = () => here.replace(NEW + LIST) };
    let from = ''; try { from = new URL(document.referrer).origin } catch (e) {}
    from === NEW || AT.some(u => new URL(u).origin === from) ? send() : ask('この端末の記録を移行しますか？', '', '移行する');      // よそのページから開かれたときは、だまって送らない
  }
  function oldSite(folder) {
    const app = folder || here.pathname.split('/')[1]; if (/^(|nosake-calendar|kuchikomi-guide|kuchikomi-maker|mendan-sheet|shiritsu-nyushi|inasato-log)$/.test(app)) return;
    const go = NEW + (folder ? '/' + folder + here.pathname : here.pathname).replace(/\/index\.html$/, '/') + '?hikkoshi=1';
    const fab = () => { const $ = show('<button class="fab" id="f">📦 アプリの引っ越し</button>'); $('f').onclick = ask };
    const moved = () => {
      const url = ios && alone ? go.replace('https://', 'x-safari-https://') : go;
      const $ = show(box('引っ越しました', `<p>これからは、新しいアプリを<br>使ってください。</p><a class="a" id="o" href="${esc(url)}">新しいアプリをひらく</a>${url !== go ? `<a class="a s" href="${esc(go)}">ひらかないときはこちら</a>` : ''}${alone ? '<p>前のアイコンは、長押しして<b>消してね</b>。</p>' : ''}<button class="s" id="back">前のアプリにもどる</button>`), true);
      $('back').onclick = () => { L.del('hikkoshi_done'); fab() };
    };
    const ask = () => {
      const ks = own(mine().filter(k => !empty(L.get(k))), app), $ = show(box('アプリの引っ越し', `${ks.length ? `<p>この記録も、いっしょに引っ越します。</p>${list(names(ks))}` : ''}<label for="c">生徒コード</label><input id="c" inputmode="numeric" maxlength="5" autocomplete="off" required><p class="e" id="e" role="alert" hidden></p><button id="g">引っ越す</button><button type="button" class="s" id="x">あとで</button>`, 'form'));
      $('c').focus(); $('x').onclick = fab;
      root.querySelector('form').onsubmit = async ev => {
        ev.preventDefault(); const er = m => { $('e').textContent = m; $('e').hidden = false; $('g').disabled = false; $('g').textContent = '引っ越す' };
        const code = $('c').value.normalize('NFKC').replace(/\s/g, ''); if (!/^\d{5}$/.test(code)) return er('5けたの数字を入れてね');
        $('g').disabled = true; $('g').textContent = '引っ越し中…';
        try {
          await sendAll({ code });
          L.set('hikkoshi_done', '1'); moved();
        } catch (e) { er(e && e.say || '通信できませんでした。もう一度ためしてね') }
      };
    };
    const start = () => L.get('hikkoshi_done') ? moved() : fab();
    if (q.get('hikkoshi') === '1') S.set('hikkoshi_try', '1');
    if (ON || S.get('hikkoshi_try') || L.get('hikkoshi_try')) return start();
    let n = 0, t = 0, x = 0, y = 0;
    document.addEventListener('click', e => {
      if (e.pageY > 260 || e.target.closest?.('a,button,input,select,textarea,label,summary,[onclick],[role=button]')) { n = 0; return }
      const w = Date.now(); n = w - t < 900 && Math.hypot(e.clientX - x, e.clientY - y) < 40 ? n + 1 : 1; t = w; x = e.clientX; y = e.clientY;
      if (n >= 5) { n = 0; L.set('hikkoshi_try', '1'); start() }
    }, true);
  }

  const fresh = () => { try { const a = JSON.parse(L.get('hikkoshi_new') || '[]'); return Array.isArray(a) ? a : [] } catch (e) { return [] } };      // とどいたことを、まだ知らせていない記録

  /* ---------- 新しい住所：受け取り専用ページ（/_mi） ---------- */
  async function receive(next) {
    const leave = () => { S.set('hikkoshi_chk', '1'); here.replace(next) };
    try {
      const r = await fetch('/_mv', { cache: 'no-store' }); if (!r.ok) return here.replace(next);
      const ups = (await r.json()).ups || [], done = imported(), todo = ups.filter(u => !done.includes(u)); if (!todo.length) return leave();
      const got = [], first = !done.length;
      for (const up of todo) {
        const all = new Map(); let after = 0;
        do { const p = await fetch(`/_mv?up=${up}&after=${after}`, { cache: 'no-store' }); if (!p.ok) throw 0; const j = await p.json(); for (const [k, i, v] of j.rows) { if (!all.has(k)) all.set(k, []); all.get(k)[i] = v } after = j.next } while (after);
        for (const [k, parts] of all) { if (SKIP.test(k)) continue; const v = merge(k, parts.join(''), L.get(k), first); if (!L.set(k, v)) throw { full: 1 }; if (!empty(v)) got.push(k) }
        done.push(up); if (!L.set('hikkoshi_in', JSON.stringify(done))) throw { full: 1 };
      }
      L.set('hikkoshi_new', JSON.stringify([...new Set([...fresh(), ...got])])); leave();
    } catch (e) {
      const $ = show(box('記録を受け取れませんでした', `<p>${e && e.full ? '端末の空きが足りません。<br>先生に見せてください。' : '電波のよい所で、<br>もう一度ためしてください。'}</p><button id="r">もう一度</button><button class="s" id="x">あとで</button>`), true);
      $('r').onclick = () => here.reload(); $('x').onclick = leave;
    }
  }
  /* ---------- 新しい住所：アプリの画面 ---------- */
  async function newSite() {
    const back = here.pathname + here.search + here.hash, want = q.get('hikkoshi') === '1', top = here.pathname === LIST || here.pathname === LIST + 'index.html';
    if (top && q.has('utsusu')) { if (q.get('utsusu') === '1') L.set('hikkoshi_mite', '1'); else ['mite', 'aru', 'mita', 'zumi'].forEach(k => L.del('hikkoshi_' + k)); q.delete('utsusu'); history.replaceState(null, '', here.pathname + (q.size ? '?' + q : '') + here.hash) }
    const mite = top && !alone && (MITE || L.get('hikkoshi_mite'));      // ホーム画面のアイコンからは、記録の置き場所が別なので見に行かない
    if (!S.get('hikkoshi_chk')) {
      try {
        const r = await fetch('/_mv', { cache: 'no-store' });
        if (r.status === 401) { if (mite) return ichiran(); if ((want || alone) && !L.get('hikkoshi_ask')) who(back); return }      // 先生の暗証で入っていて、だれの記録か分からない
        const j = r.ok ? await r.json() : null; if (!j) return; if (j.klass) return;
        const done = imported(); if ((j.ups || []).some(u => !done.includes(u))) return here.replace('/_mi?next=' + encodeURIComponent(back)); S.set('hikkoshi_chk', '1');
      } catch (e) { return }
    }
    if (mite) return ichiran();
    const all = fresh(), got = own(all, here.pathname.split('/')[1]);      // そのアプリを初めて開いたときに、1回だけ知らせる
    if (got.length) L.set('hikkoshi_new', JSON.stringify(all.filter(k => !got.includes(k))));
    if (got.length || (want && !alone)) home(names(got));
  }
  /* ---------- 新しい住所：一覧の「以前のバージョンのデータ」 ---------- */
  async function tour(tok, hs) {      // hs の住所を順に回る。開けない住所へ行って画面が止まらないように、先に確かめる
    const up = (await Promise.all(hs.map(i => fetch(AT[i], { method: 'HEAD', mode: 'no-cors', cache: 'no-store', signal: AbortSignal.timeout(5000) }).then(() => i, () => null)))).filter(i => i != null);
    if (!up.length || (tok !== 'mi' && up.length < hs.length)) return false;
    const a = document.createElement('a'); a.href = AT[up[0]] + '#' + new URLSearchParams({ okuru: tok, h: up.join(''), r: '' }); a.referrerPolicy = 'origin'; document.body.append(a); a.click(); a.remove(); return true;
  }
  async function ichiran() {
    const h = new URLSearchParams(here.hash.slice(1)), back = ['aru', 'utsusi', 'utsusu'].find(k => h.has(k)), today = new Date().toDateString();
    if (back) history.replaceState(null, '', here.pathname + here.search);
    if (back === 'aru' && L.get('hikkoshi_mita')) L.set('hikkoshi_aru', h.get('aru').replace(/\D/g, ''));
    if (back === 'utsusi') {
      const got = names(fresh().filter(label)); L.set('hikkoshi_zumi', '1'); L.set('hikkoshi_aru', ''); L.set('hikkoshi_new', '[]');
      if (got.length) { const $ = show(box('移行できました', `${list(got)}<button id="x">とじる</button>`)); $('x').onclick = hide }
      return;
    }
    if (L.get('hikkoshi_zumi')) return;      // 一度移行できたら、もう出さない（みやの指示 2026-12-27）
    const aru = L.get('hikkoshi_aru');
    if (aru == null) { if (L.get('hikkoshi_mita') !== today && L.set('hikkoshi_mita', today)) tour('mi', Object.keys(AT)); return }      // 見に行けなかったときは、つぎの日にもう一度
    if (!aru) return;
    const text = '以前のバージョンのデータが残っています、移行してください', d = document.createElement('div'), sh = d.attachShadow({ mode: 'open' }); d.id = 'ikou'; document.body.prepend(d);
    sh.innerHTML = `<style>button{display:block;box-sizing:border-box;width:100%;max-width:1040px;margin:0 auto 12px;border:0;border-radius:14px;padding:14px 16px;background:${C};color:#fff;font:700 16px/1.5 "Hiragino Maru Gothic ProN","BIZ UDPGothic","Noto Sans JP",sans-serif;text-align:left;cursor:pointer}button:disabled{opacity:.7}button:focus-visible{outline:3px solid #f28c28;outline-offset:2px}</style><button aria-live="polite">${text}</button>`;
    const b = sh.querySelector('button'), set = (t, off) => { b.textContent = t; b.disabled = !!off };
    b.onclick = async () => {
      set('移行しています…', 1);
      try { const r = await fetch('/_mk', { cache: 'no-store' }); if (r.status === 401) { set(text); return who(LIST + '#utsusu=1', 1) } if (!await tour((await r.json()).k, [...aru])) throw 0 } catch (e) { set('通信できませんでした。もう一度押してください') }
    };
    addEventListener('pageshow', e => { if (e.persisted) L.get('hikkoshi_zumi') ? d.remove() : set(text) }); if (back === 'utsusu') b.click();
  }
  function who(back, all) {
    const $ = show(box(all ? 'データの移行' : '記録を受け取る', `${all ? '' : '<p>引っ越しのときに入れた<br>生徒コードを入れてください。</p>'}<label for="c">生徒コード</label><input id="c" name="code" inputmode="numeric" pattern="[0-9０-９]{5}" maxlength="5" autocomplete="off" required><input type="hidden" name="next" value="${esc(back)}"><button>${all ? '移行する' : '受け取る'}</button><button type="button" class="s" id="x">${all ? 'あとで' : '受け取らない'}</button>`, 'form', 'method="post" action="/_in"'));
    $('x').onclick = () => { if (!all) L.set('hikkoshi_ask', '1'); hide() };
  }
  function home(got) {
    const share = '<svg viewBox="0 0 24 24" fill="none" stroke="#1f78d1" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="共有"><path d="M12 15V3M8 6.5 12 2.5l4 4M7 10H5v11h14V10h-2"/></svg>', want = q.get('hikkoshi') === '1' && !alone;
    const step = !want ? '' : ios ? `<ol><li>1. 画面の ${share} を押す</li><li>2. 下にスクロールして<b>「ホーム画面に追加」</b></li><li>3. 右上の<b>「追加」</b></li></ol>` : android ? '<ol><li>1. 右上の <b>︙</b> を押す</li><li>2. <b>「ホーム画面に追加」</b></li></ol>' : '';
    const $ = show(box('引っ越し完了！', `${got.length ? `<p>記録がとどきました。</p>${list(got)}` : ''}<button id="add" ${ins && want ? '' : 'hidden'}>ホーム画面に追加</button>${step ? `<div id="st">${step}</div>` : ''}<button class="s" id="x">とじる</button>`));
    const done = () => { hide(); if (want) { const u = new URL(here.href); u.searchParams.delete('hikkoshi'); history.replaceState(null, '', u.pathname + u.search + u.hash) } };
    $('add').onclick = async () => { if (!ins) return; ins.prompt(); await ins.userChoice; ins = null; done() }; $('x').onclick = done;
  }

  if (window.__HIKKOSHI_TEST) { window.__merge = merge }
  const run = () => { const m = document.querySelector('meta[name=hikkoshi-next]'); if (m) return receive(m.content); if (here.origin === NEW) return newSite(); const h = here.host, c = new URLSearchParams(here.hash.slice(1)); if (h in HOSTS && c.has('okuru')) return courier(c); if (h in HOSTS) { const g = document.createElement('script'); g.src = 'https://myouga3bon.github.io/site-list/g.js'; document.head.append(g) } if (h in HOSTS || window.__HIKKOSHI_OLD) oldSite(HOSTS[h] || '') };      // g.js＝前の住所の印「G」
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', run) : run();
})();
