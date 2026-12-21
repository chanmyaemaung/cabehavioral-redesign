/* Round 4: the bar sits top-left under the header so it never covers the carrier strip at the bottom of the hero or the A/B/C pickers (top-right). On phones it starts folded.
   Review-only version switcher. Lives in the preview repo, not in the design. */
(function () {
  var pages = [
    { href: 'index.html', label: 'Home v1', group: 'home' },
    { href: 'index-v2.html', label: 'v2', group: 'home' },
    { href: 'index-v3.html', label: 'v3', group: 'home' },
    { href: 'residential-treatment.html', label: 'Residential', group: 'inner' },
    { href: 'admissions.html', label: 'Admissions', group: 'inner' }
  ];
  var file = location.pathname.split('/').pop() || 'index.html';
  var KEY = 'cbh-switcher-hidden';

  var css = [
    '.vsw{position:fixed;left:16px;top:140px;z-index:45;display:flex;align-items:center;gap:4px;padding:5px;background:rgba(23,42,56,.94);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);border-radius:999px;box-shadow:0 14px 34px -12px rgba(0,0,0,.55);font:600 13px/1 Roboto,system-ui,sans-serif;max-width:calc(100vw - 24px);transition:opacity .2s,transform .2s}',
    '.vsw a,.vsw button{display:inline-flex;align-items:center;min-height:36px;padding:0 13px;border-radius:999px;color:#DCE5EC;text-decoration:none;border:0;background:transparent;font:inherit;cursor:pointer;white-space:nowrap}',
    '.vsw a:hover,.vsw button:hover{background:rgba(255,255,255,.1);color:#fff}',
    '.vsw a[aria-current=page]{background:#FFB628;color:#172A38}',
    '.vsw a:focus-visible,.vsw button:focus-visible{outline:2px solid #FFB628;outline-offset:2px}',
    '.vsw__sep{width:1px;height:20px;background:rgba(255,255,255,.22);margin:0 4px}',
    '.vsw__all{opacity:.8}',
    '.vsw__x{padding:0 11px!important;font-size:16px!important}',
    '.vsw[hidden],.vsw-show[hidden]{display:none!important}',
    '.vsw-show{position:fixed;left:0;top:50%;transform:translateY(-50%);writing-mode:vertical-rl;z-index:90;padding:14px 7px;border:0;border-radius:0 12px 12px 0;background:rgba(23,42,56,.94);color:#fff;font:600 13px/1 Roboto,system-ui,sans-serif;cursor:pointer;box-shadow:0 10px 26px -10px rgba(0,0,0,.5)}',
    '@media (max-width:760px){.vsw{left:8px;top:162px;overflow-x:auto;scrollbar-width:none}.vsw::-webkit-scrollbar{display:none}.vsw{font-size:12.5px;gap:2px}.vsw a,.vsw button{padding:0 9px}.vsw__sep{margin:0 2px}.vsw__all,.vsw__all+.vsw__sep{display:none!important}.vsw-show{left:0}}',
    '@media print{.vsw,.vsw-show{display:none}}'
  ].join('');
  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  var bar = document.createElement('nav');
  bar.className = 'vsw';
  bar.setAttribute('aria-label', 'Design versions');

  var all = document.createElement('a');
  all.className = 'vsw__all';
  all.href = '../../';
  all.textContent = 'All';
  bar.appendChild(all);
  bar.appendChild(sep());

  var lastGroup = 'home';
  pages.forEach(function (p) {
    if (p.group !== lastGroup) { bar.appendChild(sep()); lastGroup = p.group; }
    var a = document.createElement('a');
    a.href = p.href;
    a.textContent = p.label;
    if (p.href === file) a.setAttribute('aria-current', 'page');
    bar.appendChild(a);
  });

  var x = document.createElement('button');
  x.type = 'button';
  x.className = 'vsw__x';
  x.setAttribute('aria-label', 'Hide version switcher');
  x.textContent = '\u00d7';
  bar.appendChild(x);

  var show = document.createElement('button');
  show.type = 'button';
  show.className = 'vsw-show';
  show.textContent = 'Versions';

  function sep() { var s = document.createElement('span'); s.className = 'vsw__sep'; s.setAttribute('aria-hidden', 'true'); return s; }
  function setHidden(h) {
    bar.hidden = h; show.hidden = !h;
    try { sessionStorage.setItem(KEY, h ? '1' : '0'); } catch (e) {}
  }
  x.addEventListener('click', function () { setHidden(true); show.focus(); });
  show.addEventListener('click', function () { setHidden(false); });

  /* [ and ] keys flip between the three homepage versions. */
  document.addEventListener('keydown', function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey || /INPUT|TEXTAREA|SELECT/.test((e.target || {}).tagName || '')) return;
    var homes = pages.filter(function (p) { return p.group === 'home'; });
    var i = homes.map(function (p) { return p.href; }).indexOf(file);
    if (i < 0) return;
    if (e.key === ']' ) location.href = homes[(i + 1) % homes.length].href;
    if (e.key === '[') location.href = homes[(i + homes.length - 1) % homes.length].href;
  });

  document.body.appendChild(bar);
  document.body.appendChild(show);
  var hidden = false;
  try { var saved = sessionStorage.getItem(KEY); hidden = saved === '1' || (saved === null && window.matchMedia('(max-width:760px)').matches); } catch (e) {}
  setHidden(hidden);

  /* The full bar shows at the top of the page only. Once the page is scrolled it folds to the small
     "Versions" button so it never sits on a heading; scrolling back to the top opens it again. */
  var folded = false, openedAt = -1;
  function fold(f) { folded = f; bar.hidden = f; show.hidden = !f; }
  show.addEventListener('click', function () { openedAt = window.scrollY; folded = false; });
  x.addEventListener('click', function () { folded = false; });
  window.addEventListener('scroll', function () {
    var saved = null; try { saved = sessionStorage.getItem(KEY); } catch (e) {}
    if (saved === '1' && !folded) return;
    var y = window.scrollY;
    if (y > 160) {
      if (!bar.hidden && (openedAt < 0 || Math.abs(y - openedAt) > 80)) { fold(true); openedAt = -1; try { sessionStorage.setItem(KEY, '0'); } catch (e) {} }
    } else if (folded) { fold(false); }
  }, { passive: true });
})();

/* Round 4: A / B / C picker on each section that has three concepts.
   The choice is kept in the URL (#concepts=hero:b,mosaic:c) so a link can be shared. */
(function () {
  var sections = Array.prototype.slice.call(document.querySelectorAll('[data-section]'));
  if (!sections.length) return;
  var names = { hero: 'Hero bottom', mosaic: 'Mosaic', levels: 'Levels of care' };
  var css = [
    '.csw{position:absolute;top:14px;right:14px;z-index:40;display:flex;align-items:center;gap:3px;padding:4px 4px 4px 12px;background:rgba(23,42,56,.94);border-radius:999px;box-shadow:0 12px 28px -12px rgba(0,0,0,.55);font:600 12.5px/1 Roboto,system-ui,sans-serif;color:#DCE5EC}',
    '.csw span{margin-right:6px;white-space:nowrap}',
    '.csw button{min-width:34px;min-height:34px;border:0;border-radius:999px;background:transparent;color:#DCE5EC;font:inherit;cursor:pointer}',
    '.csw button:hover{background:rgba(255,255,255,.12);color:#fff}',
    '.csw button[aria-pressed=true]{background:#FFB628;color:#172A38}',
    '.csw button:focus-visible{outline:2px solid #FFB628;outline-offset:2px}',
    '@media (max-width:760px){.csw{top:8px;right:8px}.csw span{display:none}.csw{padding-left:4px}}',
    '@media print{.csw{display:none}}'
  ].join('');
  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  function read() {
    var m = /concepts=([^&]*)/.exec(location.hash), out = {};
    if (m) m[1].split(',').forEach(function (p) { var kv = p.split(':'); if (/^[abc]$/.test(kv[1] || '')) out[kv[0]] = kv[1]; });
    return out;
  }
  function write() {
    var parts = sections.map(function (s) { return s.getAttribute('data-section') + ':' + s.getAttribute('data-concept'); })
      .filter(function (p) { return !/:a$/.test(p); });
    history.replaceState(null, '', location.pathname + location.search + (parts.length ? '#concepts=' + parts.join(',') : ''));
  }
  var picked = read();
  sections.forEach(function (s) {
    var key = s.getAttribute('data-section');
    if (getComputedStyle(s).position === 'static') s.style.position = 'relative';
    var box = document.createElement('div');
    box.className = 'csw';
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', (names[key] || key) + ' concept');
    var label = document.createElement('span');
    label.textContent = names[key] || key;
    box.appendChild(label);
    var btns = ['a', 'b', 'c'].map(function (c) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = c.toUpperCase();
      b.addEventListener('click', function () { set(c); write(); });
      box.appendChild(b);
      return b;
    });
    function set(c) {
      s.setAttribute('data-concept', c);
      btns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.textContent.toLowerCase() === c)); });
    }
    set(picked[key] || s.getAttribute('data-concept') || 'a');
    s.appendChild(box);
  });
})();
