/* Review-only version switcher. Lives in the preview repo, not in the design. */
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
    '.vsw{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:90;display:flex;align-items:center;gap:4px;padding:5px;background:rgba(23,42,56,.94);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);border-radius:999px;box-shadow:0 14px 34px -12px rgba(0,0,0,.55);font:600 13px/1 Roboto,system-ui,sans-serif;max-width:calc(100vw - 24px);transition:opacity .2s,transform .2s}',
    '.vsw a,.vsw button{display:inline-flex;align-items:center;min-height:36px;padding:0 13px;border-radius:999px;color:#DCE5EC;text-decoration:none;border:0;background:transparent;font:inherit;cursor:pointer;white-space:nowrap}',
    '.vsw a:hover,.vsw button:hover{background:rgba(255,255,255,.1);color:#fff}',
    '.vsw a[aria-current=page]{background:#FFB628;color:#172A38}',
    '.vsw a:focus-visible,.vsw button:focus-visible{outline:2px solid #FFB628;outline-offset:2px}',
    '.vsw__sep{width:1px;height:20px;background:rgba(255,255,255,.22);margin:0 4px}',
    '.vsw__all{opacity:.8}',
    '.vsw__x{padding:0 11px!important;font-size:16px!important}',
    '.vsw-show{position:fixed;right:16px;bottom:20px;z-index:90;min-height:36px;padding:0 14px;border:0;border-radius:999px;background:rgba(23,42,56,.94);color:#fff;font:600 13px/1 Roboto,system-ui,sans-serif;cursor:pointer;box-shadow:0 10px 26px -10px rgba(0,0,0,.5)}',
    '@media (max-width:760px){.vsw{bottom:calc(84px + env(safe-area-inset-bottom));overflow-x:auto;scrollbar-width:none}.vsw::-webkit-scrollbar{display:none}.vsw{font-size:12.5px;gap:2px}.vsw a,.vsw button{padding:0 9px}.vsw__sep{margin:0 2px}.vsw__all,.vsw__all+.vsw__sep{display:none!important}.vsw-show{bottom:calc(84px + env(safe-area-inset-bottom))}}',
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
    try { h ? sessionStorage.setItem(KEY, '1') : sessionStorage.removeItem(KEY); } catch (e) {}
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
  try { hidden = sessionStorage.getItem(KEY) === '1'; } catch (e) {}
  setHidden(hidden);
})();
