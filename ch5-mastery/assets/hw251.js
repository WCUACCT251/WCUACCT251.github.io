/* ACCT 251 homework engine (matches the Bryson City Bike Works layout).
   - Seeded data from the student's ID; years use the current year.
   - Account choices are dropdowns; dollar fields add commas as the student types.
   - 3 checks per step; the step locks after the third check or a perfect check.
   - Save as PDF prints name, ID, data-set code, and the score from each step's most recent check. */
window.HW = (function () {
  var MAX = 3, YEAR = new Date().getFullYear();
  function hashSeed(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var R = function (x) { return Math.round(x); };
  /* Alias pairs (Deferred/Unearned Revenue, Allowance for Uncollectible/Doubtful Accounts, Bad Debt/Uncollectible Accounts Expense) are the same account: either name is accepted */
  var ALIAS = { 'Unearned Revenue': 'Deferred Revenue', 'Allowance for Doubtful Accounts': 'Allowance for Uncollectible Accounts', 'Uncollectible Accounts Expense': 'Bad Debt Expense' };
  function canon(v) { return ALIAS[v] || v; }
  function fmt(n) { return '$' + Math.round(n).toLocaleString('en-US'); }
  function commas(n) { return Math.round(n).toLocaleString('en-US'); }
  var $ = function (id) { return document.getElementById(id); };

  var rng;
  var rand = {
    ri: function (a, b) { return a + Math.floor(rng() * (b - a + 1)); },
    step: function (a, b, s) { return a + s * Math.floor(rng() * (Math.floor((b - a) / s) + 1)); },
    pick: function (arr) { return arr[Math.floor(rng() * arr.length)]; }
  };

  /* ---------- field builders ---------- */
  function field(inner) { return '<span class="fwrap">' + inner + '<span class="ficon" aria-hidden="true"></span></span>'; }
  function money(id, label) {
    return field('<input type="text" class="money hwmoney" inputmode="decimal" autocomplete="off" id="' + id + '" aria-label="' + esc(label) + ', in dollars">');
  }
  function plain(id, label) {
    return field('<input type="text" class="money hwmoney" inputmode="decimal" autocomplete="off" id="' + id + '" aria-label="' + esc(label) + '">');
  }
  function select(id, label, opts, ph) {
    return field('<select id="' + id + '" aria-label="' + esc(label) + '"><option value="">' + esc(ph || 'Select…') + '</option>' +
      opts.map(function (o) { var v = Array.isArray(o) ? o[0] : o, t = Array.isArray(o) ? o[1] : o; return '<option value="' + esc(v) + '">' + esc(t) + '</option>'; }).join('') + '</select>');
  }
  function acctOptions(list) { return list.map(function (a) { return [a, a]; }); }

  /* ---------- feedback (symbol + border + spoken text, never color alone) ---------- */
  function mark(el, ok) {
    el.classList.remove('is-ok', 'is-no'); el.classList.add(ok ? 'is-ok' : 'is-no');
    el.setAttribute('aria-invalid', ok ? 'false' : 'true');
    var w = el.parentElement, icon = w.querySelector('.ficon');
    if (icon) { icon.textContent = ok ? '✓' : '✗'; icon.className = 'ficon ' + (ok ? 'ok' : 'no'); }
    var sr = w.querySelector('.fstat');
    if (!sr) { sr = document.createElement('span'); sr.className = 'sr-only fstat'; sr.id = el.id + '_st'; w.appendChild(sr); el.setAttribute('aria-describedby', sr.id); }
    sr.textContent = ok ? 'Correct' : 'Incorrect';
    return ok;
  }
  function clearMarks(root) {
    root.querySelectorAll('.is-ok,.is-no').forEach(function (e) { e.classList.remove('is-ok', 'is-no'); e.removeAttribute('aria-invalid'); });
    root.querySelectorAll('.ficon').forEach(function (i) { i.textContent = ''; i.className = 'ficon'; });
    root.querySelectorAll('.fstat').forEach(function (s) { s.textContent = ''; });
  }
  function num(el) { var v = parseFloat(String(el.value).replace(/,/g, '')); return isNaN(v) ? null : v; }
  /* chk.amt: expected amount, exact to the dollar. chk.amt0: an expected 0 may be left blank. */
  var chk = {
    amt: function (id, exp) { var el = $(id), v = num(el); return mark(el, v !== null && R(v) === R(exp)); },
    dec: function (id, exp, tol) { var el = $(id), v = num(el); return mark(el, v !== null && Math.abs(v - exp) <= (tol || 0.06)); },
    amt0: function (id, exp) { var el = $(id), v = num(el); return mark(el, exp === 0 ? (v === null || R(v) === 0) : (v !== null && R(v) === R(exp))); },
    /* a debit/credit pair: the empty side counts as correct only when the row has an answer */
    pair: function (dId, cId, expD, expC) {
      var d = $(dId), c = $(cId), dv = num(d), cv = num(c), any = dv !== null || cv !== null;
      function ok(v, exp) { return exp === 0 ? (any && (v === null || R(v) === 0)) : (v !== null && R(v) === R(exp)); }
      return [mark(d, ok(dv, expD)), mark(c, ok(cv, expC))];
    },
    sel: function (id, exp) { var el = $(id); return mark(el, canon(el.value) === canon(exp)); },
    /* a select that only counts when the matching amount is needed */
    selIf: function (id, exp, needed) { var el = $(id); return mark(el, needed ? el.value === exp : true); },
    any: function (id, expList) { var el = $(id); return mark(el, expList.indexOf(el.value) >= 0); }
  };
  function tally(list) { var c = list.filter(Boolean).length; return { c: c, t: list.length }; }

  /* ---------- live comma formatting ---------- */
  document.addEventListener('input', function (e) {
    var el = e.target; if (!el.classList || !el.classList.contains('money')) return;
    var s = el.value, pos = el.selectionStart == null ? s.length : el.selectionStart;
    var keep = s.slice(0, pos).replace(/[^0-9.]/g, '').length;
    var raw = s.replace(/[^0-9.]/g, ''), parts = raw.split('.');
    var ip = parts[0].replace(/^0+(?=\d)/, ''), dp = parts.length > 1 ? '.' + parts.slice(1).join('').slice(0, 2) : '';
    var out = ip.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + dp;
    el.value = out;
    var seen = 0, np = 0;
    while (np < out.length && seen < keep) { if (/[0-9.]/.test(out.charAt(np))) seen++; np++; }
    try { el.setSelectionRange(np, np); } catch (x) { }
  });

  /* ---------- engine ---------- */
  function start(cfg) {
    var steps = cfg.steps, state = null, D = null, genOK = false, idDigits = '', setCode = '';
    var totalPts = steps.reduce(function (a, s) { return a + s.pts; }, 0);
    var idInput = $('studentId');
    function key() { return 'm251c5|' + cfg.page + '|' + idDigits; }
    function load() { try { return JSON.parse(localStorage.getItem(key())) || null; } catch (e) { return null; } }
    function save() { try { localStorage.setItem(key(), JSON.stringify(state)); } catch (e) { } }
    function blank() { var s = { vals: {}, st: {} }; steps.forEach(function (st) { s.st[st.n] = { used: 0, c: null, t: null, dirty: false, locked: false }; }); return s; }
    function body(n) { return $('stepBody' + n); }
    function pts(n) { var s = state.st[n]; return s.t ? steps.filter(function (x) { return x.n === n; })[0].pts * s.c / s.t : 0; }
    function f1(x) { return (Math.round(x * 10) / 10).toString(); }
    function total() { var a = 0; steps.forEach(function (s) { a += pts(s.n); }); return a; }

    function lock(n) { body(n).querySelectorAll('input,select').forEach(function (e) { e.disabled = true; }); }
    function refresh() {
      steps.forEach(function (s) {
        var st = state.st[s.n], b = $('check' + s.n), a = $('att' + s.n), sc = $('score' + s.n), bd = $('bd' + s.n);
        var left = MAX - st.used;
        sc.classList.remove('good', 'bad');
        if (st.t) {
          sc.textContent = (st.c === st.t ? '✓ ' : '') + st.c + ' of ' + st.t + ' correct · ' + f1(pts(s.n)) + ' of ' + s.pts + ' points' + (st.dirty ? ' (edited since last check)' : '');
          sc.classList.add(st.c === st.t ? 'good' : 'bad');
        } else sc.textContent = '';
        a.textContent = st.locked ? (st.c === st.t ? 'Step complete. This step is locked.' : 'No checks left. This step is locked.') : (genOK ? left + ' of ' + MAX + ' checks left' : '');
        b.disabled = !genOK || st.locked;
        bd.textContent = st.t ? st.c + ' of ' + st.t + ' correct · ' + f1(pts(s.n)) + ' / ' + s.pts + ' pts' : 'Not checked yet';
        if (st.locked) lock(s.n);
      });
      $('overallScore').textContent = genOK ? f1(total()) + ' / ' + totalPts + ' points' : 'Generate your version to begin';
    }

    function renderAll() {
      cfg.renderGiven(D);
      steps.forEach(function (s) { body(s.n).innerHTML = s.render(D); });
      // restore saved values
      Object.keys(state.vals).forEach(function (id) { var el = $(id); if (el) el.value = state.vals[id]; });
      steps.forEach(function (s) { if (state.st[s.n].locked) lock(s.n); });
    }

    function generate() {
      var d = (idInput.value || '').replace(/\D/g, '');
      var w = $('idWarn');
      if (d.length < 6) { w.className = 'feedback no'; w.textContent = 'Enter your full student ID (920 number) before you generate your version.'; idInput.focus(); return; }
      w.className = 'feedback'; w.textContent = '';
      idDigits = d;
      var seedStr = 'ACCT251|' + cfg.page + '|' + d;
      rng = mulberry32(hashSeed(seedStr));
      setCode = String(hashSeed(seedStr + '|code') % 1000000).padStart(6, '0');
      $('codeDisplay').textContent = setCode;
      D = cfg.compute(rand, YEAR);
      state = load() || blank();
      genOK = true;
      renderAll(); refresh();
      $('genStatus').textContent = 'Your version is ready. Data set code ' + setCode.split('').join(' ') + '.';
    }

    function doCheck(n) {
      var s = steps.filter(function (x) { return x.n === n; })[0], st = state.st[n];
      if (!genOK || st.locked) return;
      var r = s.check(D);
      st.used++; st.c = r.c; st.t = r.t; st.dirty = false;
      if (r.c === r.t || st.used >= MAX) st.locked = true;
      body(n).querySelectorAll('input,select').forEach(function (e) { if (e.id) state.vals[e.id] = e.value; });
      save(); refresh();
      var live = $('checkLive');
      live.textContent = 'Step ' + n + ': ' + r.c + ' of ' + r.t + ' correct. ' + (st.locked ? (r.c === r.t ? 'Step complete.' : 'No checks left.') : (MAX - st.used) + ' checks left.');
    }
    steps.forEach(function (s) { $('check' + s.n).addEventListener('click', function () { doCheck(s.n); }); });

    // remember typing and flag edits made after a check
    function onEdit(e) {
      if (!genOK || !e.target.id) return;
      var host = e.target.closest('[id^="stepBody"]'); if (!host) return;
      var n = parseInt(host.id.replace('stepBody', ''), 10), st = state.st[n];
      state.vals[e.target.id] = e.target.value;
      if (st.t && !st.locked) { st.dirty = true; refresh(); }
      save();
    }
    document.addEventListener('input', onEdit); document.addEventListener('change', onEdit);

    window.__hw = { get D() { return D; }, get state() { return state; }, cfg: cfg };
    $('genBtn').addEventListener('click', generate);
    idInput.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); generate(); } });

    function preparePrint() {
      var name = ($('studentName').value || '').trim();
      $('pName').textContent = 'Name: ' + (name || '______________________________');
      $('pId').textContent = 'Student ID: ' + (idInput.value.trim() || '______________________');
      $('pCode').textContent = 'Data set code: ' + (setCode || 'not generated');
      $('pScore').textContent = 'Score: ' + (genOK ? f1(total()) : '0') + ' / ' + totalPts + ' points';
      $('pBreak').textContent = steps.map(function (s) {
        var st = genOK ? state.st[s.n] : null;
        return 'Step ' + s.n + ', ' + s.short + ': ' + (st && st.t ? st.c + ' of ' + st.t + ' correct (' + f1(pts(s.n)) + ' / ' + s.pts + ')' + (st.dirty ? ', edited since last check' : '') : 'not checked');
      }).join('  ·  ');
      $('pDate').textContent = 'Printed: ' + new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
    }
    window.addEventListener('beforeprint', preparePrint);
    $('printBtn').addEventListener('click', function () {
      var w = $('nameWarn'), name = ($('studentName').value || '').trim();
      if (!genOK) { w.className = 'feedback no'; w.textContent = 'Generate your version and work the steps before you save your PDF.'; return; }
      if (!name) { w.className = 'feedback no'; w.textContent = 'Please enter your name in the Start here section before saving your PDF.'; var f = $('studentName'); f.focus(); f.scrollIntoView({ block: 'center' }); return; }
      w.className = 'feedback'; w.textContent = '';
      preparePrint(); window.print();
    });

    steps.forEach(function (s) { body(s.n).innerHTML = '<p class="hint-gen">Enter your ID above and select <strong>Generate my version</strong> to build this step.</p>'; });
    state = blank(); refresh();

    // "On this page" highlight
    var links = document.querySelectorAll('.toc a');
    if ('IntersectionObserver' in window && links.length) {
      var map = {}; links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
      var obs = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { links.forEach(function (a) { a.removeAttribute('aria-current'); }); var a = map[e.target.id]; if (a) a.setAttribute('aria-current', 'location'); } }); }, { rootMargin: '-15% 0px -70% 0px' });
      Object.keys(map).forEach(function (id) { var el = $(id); if (el) obs.observe(el); });
    }
  }

  return { canon: canon, mark: mark, start: start, esc: esc, fmt: fmt, commas: commas, field: field, money: money, plain: plain, select: select, acctOptions: acctOptions, chk: chk, tally: tally, R: R, $: $, YEAR: YEAR };
})();
