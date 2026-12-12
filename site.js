/* North American Home Kitchen: language switch, click-to-load video, search and quick filters. No tracking. */
(function () {
  var root = document.documentElement;
  function setLang(l) { root.setAttribute('data-lang', l); try { localStorage.setItem('kitchen.lang', l); } catch (e) { } place(); }
  /* a11y (kitchen-launch-a11y-1129c): page language follows the mode (ZH only -> zh-Hans), the language buttons say which one is on */
  function place2() {
    var l = root.getAttribute('data-lang'); root.lang = l === 'zh' ? 'zh-Hans' : 'en';
    Array.prototype.forEach.call(document.querySelectorAll('[data-set-lang]'), function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-set-lang') === l ? 'true' : 'false'); });
  }
  var place0 = place; place = function () { place0(); place2(); };
  function place() { var q = document.getElementById('q'); if (!q) return; var l = root.getAttribute('data-lang'); q.placeholder = l === 'zh' ? '搜菜名或食材，例如：鸡胸肉、salmon' : l === 'en' ? 'Search a dish or ingredient, e.g. chicken breast, salmon' : 'Search a dish or ingredient, e.g. 鸡胸肉, salmon'; }  /* EN mode: no Han (kitchen-en-mode-gate-1129d) */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-set-lang]'); if (b) { setLang(b.getAttribute('data-set-lang')); return; }
    var y = e.target.closest && e.target.closest('.yt[data-yt]'); if (y) { e.preventDefault(); loadVideo(y); return; }
    var c = e.target.closest && e.target.closest('.chip'); if (c) { c.setAttribute('aria-pressed', c.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); run(); }
  });
  function loadVideo(b) {
    var wrap = document.createElement('div'); wrap.className = 'yt-frame';
    var f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(b.getAttribute('data-yt')) + '?rel=0&autoplay=1&start=' + (parseInt(b.getAttribute('data-start'), 10) || 0);
    var vt = b.querySelector('.vt b'); f.title = 'Video: ' + (vt ? vt.textContent.trim() : ''); f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.setAttribute('allowfullscreen', ''); f.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
    wrap.appendChild(f); b.closest('.vid').replaceChild(wrap, b); f.focus();
  }
  /* search */
  var data = null, q = document.getElementById('q');
  function run() {
    if (!q) return;
    var qs = q.value.trim().toLowerCase();
    var on = Array.prototype.map.call(document.querySelectorAll('.chip[aria-pressed="true"]'), function (c) { return c.getAttribute('data-f'); });
    var box = document.getElementById('results'), list = document.getElementById('rlist');
    if (!qs && !on.length) { box.hidden = true; document.getElementById('start').hidden = false; return; }
    if (!data) return;
    var out = data.filter(function (r) {
      if (qs) { var hay = (r.zh + ' ' + r.en + ' ' + r.ings.join(' ') + ' ' + r.cuz + ' ' + r.cue).toLowerCase(); if (qs.split(/\s+/).some(function (w) { return hay.indexOf(w) < 0; })) return false; }
      return on.every(function (f) {
        return f === 't15' ? r.t <= 15 : f === 't30' ? r.t <= 30 : f === 'mild' ? r.mild : f === 'costco' ? r.costco : f === 'soup' ? r.cat === 'soup' : r.occ.indexOf(f) >= 0;
      });
    });
    list.innerHTML = '';
    out.forEach(function (r) {
      var a = document.createElement('a'); a.className = 'rcard'; a.href = 'r-' + r.id + '.html';
      a.innerHTML = '<span class="rc-t"><b><span class="en"></span><span class="zh" lang="zh-Hans"></span></b><small><span class="en"></span><span class="zh" lang="zh-Hans"></span></small></span>';
      var en = a.querySelectorAll('.en'), zh = a.querySelectorAll('.zh');
      en[0].textContent = r.en; zh[0].textContent = r.zh;
      en[1].textContent = r.t + ' min · ' + r.sv + ' servings · ' + r.cue; zh[1].textContent = r.t + ' 分钟 · ' + r.sv + ' 份 · ' + r.cuz;  /* was English only in ZH mode */
      list.appendChild(a);
    });
    document.getElementById('rcount').textContent = out.length;
    var st = document.getElementById('rstat'); if (st) st.textContent = root.getAttribute('data-lang') === 'zh' ? out.length + ' 道菜' : out.length + (out.length === 1 ? ' recipe' : ' recipes');
    box.hidden = false; document.getElementById('start').hidden = true;
  }
  /* keep the screen on while cooking (Screen Wake Lock; button stays hidden where unsupported). Released when the tab is hidden,
     so it is asked for again when the cook comes back. */
  var wb = document.querySelector('[data-wake]'), lock = null, want = false;
  function wakeSet(on) {
    want = on; wb.setAttribute('aria-pressed', on ? 'true' : 'false');
    if (on && !lock) navigator.wakeLock.request('screen').then(function (l) { lock = l; l.addEventListener('release', function () { lock = null; }); }).catch(function () { want = false; wb.setAttribute('aria-pressed', 'false'); });
    if (!on && lock) { lock.release(); lock = null; }
  }
  if (wb && 'wakeLock' in navigator) {
    wb.hidden = false;
    wb.addEventListener('click', function () { wakeSet(wb.getAttribute('aria-pressed') !== 'true'); });
    document.addEventListener('visibilitychange', function () { if (want && document.visibilityState === 'visible') wakeSet(true); });
  }
  /* main nav scrolls sideways on phones: bring the current section into view */
  var cur = document.querySelector('.mainnav [aria-current]'); if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'nearest', inline: 'center' });
  place2();
  if (q) {
    place(); q.addEventListener('input', run);
    fetch('search.json').then(function (r) { return r.json(); }).then(function (d) { data = d; run(); }).catch(function () { });
  }
})();
