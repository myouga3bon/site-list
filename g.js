/* 前の住所（GitHub）の印：サイトの名前の最初に「G」をつける。新しい住所（Cloudflare）では何もしない。
   ページの中身は書きかえず、画面に出すときだけつける（題名を記録に使うアプリがあるため、HTMLの題名は変えない）。
   やめるときは、いちばん下の on を false にして、このファイルだけ送る。 */
(() => {
  if (window.__g) return; window.__g = 1;
  const on = true;
  // 前の住所 → フォルダ名（'' は住所のとおり）。hikkoshi.js の HOSTS と同じ
  const HOSTS = { 'myouga3bon.github.io': '', 'meishi-quiz.pages.dev': 'meishi-quiz', 'inasato-target1900.pages.dev': 'target1900-quiz', 'inasato-leap.pages.dev': 'leap-quiz', 'kobun-drill.pages.dev': 'kobun-drill', 'irohani-kotan.pages.dev': 'irohani-kotan', 'inasato-goi-tore.pages.dev': 'inasato-goi-tore' };
  if (!on || !(location.host in HOSTS)) return;
  const app = HOSTS[location.host] || location.pathname.split('/')[1];

  const MANIFEST = ['bunka-kakomon-honpen/manifest.json', 'chiri-masupuri/manifest.json', 'chiri-nagare/manifest.json', 'gyosha-kakomon/shakai/manifest.json', 'gyosha-kakomon/rika/manifest.json', 'gyosha-kakomon/sugaku/manifest.json', 'inasato-goi-tore/manifest.webmanifest', 'irohani-kotan/manifest.webmanifest', 'iuhw-sugaku/iuhw.webmanifest', 'josai-yaku-sugaku/josai-yaku.webmanifest', 'kanji-teisei/manifest.json', 'kobun-drill/manifest.webmanifest', 'koumin-masupuri/manifest.json', 'koumin-nagare/manifest.json', 'leap-quiz/manifest.json', 'masupuri-stream/manifest.json', 'meishi-quiz/manifest.webmanifest', 'mosi-listening2/manifest.json', 'rekishi-kuran-test/manifest.json', 'rekishi-nagare/manifest.json', 'rika-nagare/manifest.json', 'slash-reading-gakkuma/manifest.webmanifest', 'target1900-quiz/manifest.json', 'yokohama-yaku-sugaku/manifest.webmanifest', 'site-list/manifest.json'];

  /* 画面の題名と、ほかのサイトの名前が出るボタン（書いていないサイトは h1） */
  const stream = { '.eyebrow.ebx>span:first-child': '"G"', '.topb': '"◀ G"', '.pn .topb': '"G"' };
  const kakomon = { 'header h1,a.kb': '"G"' };
  const flick = { 'h1.logo-sign>.lg-t:last-child': '"G";color:#4a2f18;margin-right:3px' };
  const AT = {
    'site-list': { 'h1,.card:not([href^="https://inasato-apps"]) .t': '"G"' },      // 一覧のうち、新しい住所へ行くものにはつけない
    'rika-nagare': stream, 'chiri-nagare': stream, 'rekishi-nagare': stream, 'koumin-nagare': stream,
    'bunka-kakomon-honpen': kakomon, 'bunka-kakomon-kaisetsu': kakomon, 'shunei-kakomon-honpen': kakomon, 'shunei-kakomon-kaisetsu': kakomon,
    'meishi-quiz': { '.app-title': '"G" var(--emoji,"")' },
    'chiba-drill2': { '#ttl': '"G"' },
    'chiri-masupuri': { '#screen-setup .ui-header-main': '"G"' }, 'koumin-masupuri': { '#screen-setup .ui-header-main': '"G"' }, 'rekishi-kuran-test': { '#screen-setup .ui-header-main': '"G"' },
    'rekishi-masupuri1': { '.ui-header-main': '"G"' }, 'rekishimasupuri04': { '.ui-header-main': '"G"' }, 'rekishi-masupuri-smart': { '#setting-screen>.header': '"G"' },
    'herewego1': { 'h1.brand,.sheet:first-of-type>.head>.tag': '"G"' }, 'herewego1-haru': { 'header h1 .jp,.sheet:first-of-type>.head>.tag': '"G"' },
    'herewego1-bunpou-print': { '#selectorPage h1': '"G"' }, 'herewego2-bunpou-print': { '#selectorPage h1': '"G"' },
    'iuhw-sugaku': { 'header.top h1,.appname': '"G"' }, 'josai-yaku-sugaku': { 'header.top h1,.appname': '"G"' }, 'yokohama-yaku-sugaku': { '.appname': '"G"' },
    'kanji-teisei': { '#vTop>h1': '"G"' }, 'kanji-yomi-sheet': { '#selectView>h1': '"G"' },
    'slash-reading': flick, 'slash-reading-gakkuma': { 'h1.logo-sign .lg-gk': '"G"' }, 'slash-reading-kuro': flick,
    'suujibunruigame': { '#start-screen h1': '"G"' }, 'uonzu': { '.quiz-title-sub': '"G"' }, 'uonzu2': { '#start-screen h1': '"G"' },
    'yoshu-passport': { 'header .ttl': '"G"' },
    'inasato-log': { 'h1': '"G"' }
  }[app] || { h1: '"G"' };
  const css = document.createElement('style');
  css.textContent = '@media screen{' + Object.entries(AT).map(([s, c]) => s.split(/,(?![^(]*\))/).map(x => x + '::before').join(',') + `{content:${c.replace(/;|$/, '!important;')}}`).join('') + '}';      // 印刷した紙には出さない
  document.head.append(css);

  /* タブの名前（アプリが書きかえたときも、つけ直す）と、ホーム画面に入れるときの名前 */
  const title = () => { const t = document.title; if (t && t[0] !== 'G') document.title = 'G' + t };
  title(); new MutationObserver(title).observe(document.head, { childList: true, subtree: true, characterData: true });
  const m = document.querySelector('meta[name="apple-mobile-web-app-title"]'); if (m && m.content[0] !== 'G') m.content = 'G' + m.content;
  // Android：名前にGをつけた設定ファイル（g/ の中。もとの場所の / を _ にした名前）を使う
  const l = document.querySelector('link[rel="manifest"]'); if (l && location.host === 'myouga3bon.github.io') { const k = new URL(l.href).pathname.slice(1); if (MANIFEST.includes(k)) l.href = '/site-list/g/' + k.replace(/\//g, '_') }
})();
