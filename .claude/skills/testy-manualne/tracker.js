// Manual test event tracker (version 2).
// Injected with browser_evaluate. Events are stored in sessionStorage so they survive a reload.
// Each event carries `author` ('user' or 'claude'); the author is switched with window.__st.setAuthor().
// Passwords are NOT masked: this is a deliberate decision for the test account only.
() => {
  if (window.__stInstalled) return 'already-installed';
  window.__stInstalled = 'v2';
  const VERSION = 2;
  const KEY = 'shopeasy-test-tracker';
  const MAX = 1000;

  const fresh = () => ({ author: 'user', events: [] });
  let st;
  try {
    st = JSON.parse(sessionStorage.getItem(KEY)) || fresh();
  } catch (e) {
    st = fresh();
  }
  const save = () => sessionStorage.setItem(KEY, JSON.stringify(st));

  const push = (type, data) => {
    st.events.push({
      seq: st.events.length + 1,
      t: new Date().toISOString(),
      author: st.author,
      type,
      url: location.pathname + location.search,
      ...data,
    });
    if (st.events.length > MAX) st.events.splice(0, st.events.length - MAX);
    save();
  };

  const cssEscape = (s) => (window.CSS && CSS.escape ? CSS.escape(s) : s);

  // Prefer a stable selector: #id, then data-testid, then tag and up to two classes.
  const selectorFor = (el) => {
    if (el.id) return '#' + cssEscape(el.id);
    const tid = el.getAttribute('data-testid');
    if (tid) return `${el.tagName.toLowerCase()}[data-testid="${tid.replace(/"/g, '\\"')}"]`;
    const cls = [...el.classList].slice(0, 2).map(cssEscape);
    return el.tagName.toLowerCase() + cls.map((c) => '.' + c).join('');
  };

  // DOM path from the element up to body, to tell apart identical elements.
  const pathFor = (el) => {
    const parts = [];
    for (let n = el; n && n.nodeType === 1 && n !== document.body; n = n.parentElement) {
      const idx = [...n.parentElement.children].filter((c) => c.tagName === n.tagName).indexOf(n) + 1;
      parts.unshift(n.tagName.toLowerCase() + ':nth-of-type(' + idx + ')');
    }
    return parts.join(' > ');
  };

  const describe = (el) => {
    if (!el || !el.tagName) return null;
    const text = (el.innerText || el.value || el.getAttribute('aria-label') || '').trim().slice(0, 80);
    return {
      tag: el.tagName.toLowerCase(),
      id: el.id || undefined,
      name: el.getAttribute('name') || undefined,
      type: el.getAttribute('type') || undefined,
      testId: el.getAttribute('data-testid') || undefined,
      classes: [...el.classList].length ? [...el.classList] : undefined,
      selector: selectorFor(el),
      path: pathFor(el),
      text,
    };
  };

  push('tracker-injected', { version: VERSION, note: 'injected or re-injected after reload' });

  document.addEventListener('click', (e) => push('click', { target: describe(e.target) }), true);
  document.addEventListener(
    'input',
    (e) => push('input', { target: describe(e.target), value: e.target.value }),
    true,
  );
  document.addEventListener(
    'change',
    (e) => push('change', { target: describe(e.target), value: e.target.value }),
    true,
  );

  // Client-side navigation: SPA route changes via the History API.
  const navPush = (how) => push('navigation', { how, to: location.pathname + location.search });
  const origPush = history.pushState;
  const origReplace = history.replaceState;
  history.pushState = function (...a) {
    const r = origPush.apply(this, a);
    navPush('pushState');
    return r;
  };
  history.replaceState = function (...a) {
    const r = origReplace.apply(this, a);
    navPush('replaceState');
    return r;
  };
  window.addEventListener('popstate', () => navPush('popstate'));

  // API calls: method, URL, status and duration only (no request or response bodies).
  const origFetch = window.fetch;
  window.fetch = async function (input, init = {}) {
    const url = typeof input === 'string' ? input : input.url || String(input);
    const method = (init.method || 'GET').toUpperCase();
    const t0 = performance.now();
    try {
      const res = await origFetch.apply(this, arguments);
      push('api', { method, url, status: res.status, ms: Math.round(performance.now() - t0) });
      return res;
    } catch (err) {
      push('api', { method, url, error: String(err), ms: Math.round(performance.now() - t0) });
      throw err;
    }
  };

  window.__st = {
    version: VERSION,
    setAuthor(a) {
      st.author = a;
      push('handover', { to: a });
    },
    dump() {
      return st;
    },
    clear() {
      st = fresh();
      save();
    },
  };

  return { installed: true, version: VERSION, events: st.events.length, author: st.author };
};
