/* ACCT 251 Mastery Path engine: seeded problems, self-grading, 3-check homework parts, PDF output, handouts, quizzes. */
(function (w) {
  'use strict';
  const M = {};
  const D = document;

  /* ---------- seeded random ---------- */
  function fnv1a(s) { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return h >>> 0; }
  function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  let R = Math.random;
  M.seed = s => { R = mulberry32(fnv1a(s)); };
  M.ri = (a, b) => a + Math.floor(R() * (b - a + 1));
  M.pick = a => a[Math.floor(R() * a.length)];
  M.shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  M.hash = s => fnv1a(s).toString(16).toUpperCase().padStart(8, '0');
  M.year = new Date().getFullYear();
  M.$ = n => (n < 0 ? '−$' : '$') + Math.abs(Math.round(n)).toLocaleString('en-US');
  M.n = n => (n < 0 ? '−' : '') + Math.abs(Math.round(n)).toLocaleString('en-US');
  M.esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const esc = M.esc;

  M.ACCTS = ['Accounts Payable', 'Accounts Receivable', 'Advertising Expense', 'Buildings', 'Cash', 'Common Stock', 'Deferred Revenue', 'Dividends', 'Equipment', 'Land', 'Notes Payable', 'Prepaid Insurance', 'Prepaid Rent', 'Rent Expense', 'Retained Earnings', 'Salaries Expense', 'Service Revenue', 'Supplies', 'Utilities Expense'];
  M.ACCTS3 = ['Accounts Payable', 'Accounts Receivable', 'Accumulated Depreciation', 'Cash', 'Common Stock', 'Deferred Revenue', 'Depreciation Expense', 'Dividends', 'Equipment', 'Interest Expense', 'Interest Payable', 'Interest Revenue', 'Notes Payable', 'Prepaid Insurance', 'Prepaid Rent', 'Rent Expense', 'Retained Earnings', 'Salaries Expense', 'Salaries Payable', 'Service Revenue', 'Supplies', 'Supplies Expense', 'Unearned Revenue', 'Utilities Expense', 'Utilities Payable'];
  M.ACCTS4 = ['Accounts Payable', 'Accounts Receivable', 'Cash', 'Contingent Liability', 'Deferred Revenue', 'Employee Income Tax Payable', 'FICA Tax Payable', 'Health Insurance Payable', 'Interest Expense', 'Interest Payable', 'Long-Term Notes Payable', 'Loss on Lawsuit', 'Notes Payable', 'Payroll Tax Expense', 'Retirement Plan Payable', 'Salaries Expense', 'Salaries Payable', 'Sales Revenue', 'Sales Tax Payable', 'Service Revenue', 'Unemployment Tax Payable', 'Warranty Expense', 'Warranty Liability'];
  const ALIAS = { 'Unearned Revenue': 'Deferred Revenue', 'Merchandise Inventory': 'Inventory', 'Cost of Sales': 'Cost of Goods Sold' };
  const canon = v => ALIAS[v] || v;
  M.canon = canon;

  /* ---------- field builders ---------- */
  let U = 0;
  M.reset = () => { U = 0; };
  const fid = () => 'f' + (++U);
  const MARK = '<span class="mark" aria-live="polite"></span>';
  const opts = a => '<option value="">Select…</option>' + a.map(o => `<option value="${esc(o)}">${esc(o)}</option>`).join('');
  M.sel = (label, a, ans) => { const id = fid(); return `<div class="q"><label for="${id}">${label}</label><select id="${id}" data-ans="${esc(ans)}">${opts(a)}</select>${MARK}</div>`; };
  M.money = (label, ans) => { const id = fid(); return `<div class="q"><label for="${id}">${label}</label><span aria-hidden="true">$ </span><input id="${id}" type="text" inputmode="decimal" autocomplete="off" class="money" data-ans="${ans}">${MARK}</div>`; };
  M.csel = (aria, a, ans) => `<select aria-label="${esc(aria)}" data-ans="${esc(ans)}">${opts(a)}</select>${MARK}`;
  M.cmoney = (aria, ans) => `<input type="text" inputmode="decimal" autocomplete="off" class="money" aria-label="${esc(aria)}" data-ans="${ans === '' || ans === null || ans === undefined ? '' : ans}">${MARK}`;
  M.blank = (aria, ans, size) => `<input type="text" autocomplete="off" spellcheck="false" class="blank" aria-label="${esc(aria)}" data-ans="${esc(ans)}"${size ? ` size="${size}"` : ''}>${MARK}`;


  /* analysis header row: ans = [assets, liabilities, equity, net income, cash flow] */
  const EFFV = ['Increase', 'Decrease', 'No change'];
  const CFV = ['Operating inflow', 'Operating outflow', 'Investing inflow', 'Investing outflow', 'Operating and financing inflow', 'Operating and financing outflow', 'Financing inflow', 'Financing outflow', 'No cash effect'];
  M.an = (label, ans) => {
    const cols = [['Assets', EFFV], ['Liabilities', EFFV], ['Equity', EFFV], ['Net income', EFFV], ['Cash flow', CFV]];
    return `<table class="an"><caption class="sr-only">Analysis of ${esc(label)}</caption><thead><tr>${cols.map(c => `<th scope="col">${c[0]}</th>`).join('')}</tr></thead><tbody><tr>${cols.map((c, i) => `<td data-label="${c[0]}">${M.csel(`${label}, ${c[0].toLowerCase()}`, c[1], ans[i])}</td>`).join('')}</tr></tbody></table>`;
  };

  /* journal entry: lines = [{a:'Cash', d:200000}, {a:'Common Stock', c:200000}] */
  M.journal = (n, text, lines, o) => {
    o = o || {};
    let h = `<div class="q"><p class="prompt"><strong>${n}.</strong> ${text}</p>${o.an ? M.an('Entry ' + n, o.an) : ''}<div class="table-wrap"><table class="je"><caption class="sr-only">Journal entry ${n}. Debits first, then credits.</caption><thead><tr><th scope="col">Account</th><th scope="col" class="num">Debit</th><th scope="col" class="num">Credit</th></tr></thead><tbody>`;
    lines.forEach((l, i) => {
      const isC = l.c !== undefined && l.c !== null;
      h += `<tr class="${isC ? 'cr' : 'dr'}"><td class="${isC ? 'cr' : 'dr'}"><div class="acctcell">${M.csel(`Entry ${n}, line ${i + 1}${isC ? ' (credit line)' : ' (debit line)'}, account`, o.accts || M.ACCTS, l.a)}</div></td>`;
      h += `<td class="num">${M.cmoney(`Entry ${n}, line ${i + 1}, debit amount`, isC ? '' : l.d)}</td>`;
      h += `<td class="num">${M.cmoney(`Entry ${n}, line ${i + 1}, credit amount`, isC ? l.c : '')}</td></tr>`;
    });
    return h + '</tbody></table></div></div>';
  };
  /* static T-account display: debits/credits = arrays of strings */
  M.tacct = (name, drs, crs) => `<div class="tacct"><table><caption class="sr-only">${esc(name)} T-account</caption><thead><tr><th colspan="2" scope="colgroup" style="text-align:center">${esc(name)}</th></tr><tr><th scope="col">Debit</th><th scope="col" class="num">Credit</th></tr></thead><tbody><tr><td class="item">${drs.map(esc).join('<br>') || '&nbsp;'}</td><td class="item num" style="text-align:right">${crs.map(esc).join('<br>') || '&nbsp;'}</td></tr></tbody></table></div>`;

  /* ---------- grading ---------- */
  function parse(s) { s = String(s).trim().replace(/−/g, '-').replace(/[$,\s]/g, ''); let neg = false; if (/^\(.*\)$/.test(s)) { neg = true; s = s.slice(1, -1); } const v = parseFloat(s); return isNaN(v) ? NaN : (neg ? -v : v); }
  M.parse = parse;
  const norm = s => String(s).toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/[.,;:!?]+$/, '').replace(/\s+/g, ' ').trim();
  function markEl(f) { let m = f.nextElementSibling; return m && m.classList.contains('mark') ? m : (f.parentElement.querySelector('.mark')); }
  /* returns {c,t}; sets visual marks when show=true */
  function gradeField(f, show) {
    const exp = f.dataset.ans, v = f.value.trim();
    const isNum = f.classList.contains('money'), isSel = f.tagName === 'SELECT';
    let good, counts = true;
    if (isSel) good = v !== '' && canon(v) === canon(exp);
    else if (isNum) {
      if (exp === '') { const blank = v === '' || parse(v) === 0; good = blank; counts = !blank; }
      else good = v !== '' && Math.abs(parse(v) - parseFloat(exp)) < 0.5;
    } else good = v !== '' && exp.split('||').some(a => norm(a) === norm(v));
    const m = markEl(f);
    if (show) {
      f.classList.remove('correct', 'wrong');
      if (!counts) { if (m) { m.textContent = ''; m.className = 'mark'; } f.removeAttribute('aria-invalid'); }
      else {
        f.classList.add(good ? 'correct' : 'wrong'); f.setAttribute('aria-invalid', good ? 'false' : 'true');
        if (m) { m.textContent = good ? ' ✓ Correct' : (v === '' ? ' ✗ No answer' : ' ✗ Incorrect'); m.className = 'mark ' + (good ? 'ok' : 'no'); }
      }
    }
    return { c: counts && good ? 1 : 0, t: counts ? 1 : 0 };
  }
  function gradeIn(root, show) { let c = 0, t = 0; root.querySelectorAll('[data-ans]').forEach(f => { const r = gradeField(f, show); c += r.c; t += r.t; }); return { c, t }; }
  M.gradeIn = gradeIn;
  function clearMarks(root) { root.querySelectorAll('[data-ans]').forEach(f => { f.classList.remove('correct', 'wrong', 'revealed'); f.removeAttribute('aria-invalid'); const m = markEl(f); if (m) { m.textContent = ''; m.className = 'mark'; } }); }
  function setCorrect(f) { f.value = f.dataset.ans.split('||')[0]; }

  /* ---------- storage ---------- */
  function store(key) {
    return {
      get() { try { return JSON.parse(localStorage.getItem(key)) || {}; } catch (e) { return {}; } },
      set(o) { try { localStorage.setItem(key, JSON.stringify(o)); } catch (e) { /* storage unavailable: continue in memory */ } }
    };
  }
  M.store = store;

  /* ---------- homework (3 checks per part, PDF) ---------- */
  M.homework = function (cfg) {
    const MAX = cfg.max || 3;
    const $id = i => D.getElementById(i);
    let st, SK, ID, NAME, parts = [], mem = {};
    const fmt1 = x => (Math.round(x * 10) / 10).toFixed(1);
    function load() {
      const name = $id('sname').value.trim(), id = $id('sid').value.trim(), msg = $id('idmsg');
      if (!name) { msg.textContent = 'Enter your first and last name.'; msg.className = 'fb no'; $id('sname').focus(); return; }
      if (!/^920\d{6}$/.test(id)) { msg.textContent = 'Enter your 9-digit WCU student ID (920 number), for example 920123456.'; msg.className = 'fb no'; $id('sid').focus(); return; }
      ID = id; NAME = name; SK = store('m251|' + cfg.key + '|' + id); mem = SK.get(); mem.name = name; mem.vals = mem.vals || {}; mem.used = mem.used || {}; mem.last = mem.last || {}; mem.dirty = mem.dirty || {};
      M.seed('ACCT251|' + cfg.key + '|' + id); M.reset();
      parts = cfg.build(M);
      const root = $id('hw'); root.innerHTML = '';
      parts.forEach(p => {
        const sec = D.createElement('section'); sec.className = 'part'; sec.id = 'part' + p.id; sec.setAttribute('aria-labelledby', 'ph' + p.id); sec.dataset.part = p.id; sec.dataset.pts = p.pts;
        sec.innerHTML = `<h2 id="ph${p.id}">Part ${p.id}: ${p.title} <span class="pts">${p.pts} points</span></h2>${p.html}<div class="part-actions no-print"><button type="button" class="btn check">Check my work</button><span class="attempts" aria-live="polite"></span></div><div class="result" role="status" aria-live="polite" tabindex="-1"></div>`;
        root.appendChild(sec);
        const fields = [...sec.querySelectorAll('[data-ans]')];
        const saved = mem.vals[p.id] || [];
        fields.forEach((f, i) => { if (saved[i] !== undefined) f.value = saved[i]; });
        const onEdit = () => { if ((mem.used[p.id] || 0) >= MAX || (mem.last[p.id] && mem.last[p.id][0] === mem.last[p.id][1])) return; mem.vals[p.id] = fields.map(f => f.value); if ((mem.used[p.id] || 0) > 0) mem.dirty[p.id] = true; SK.set(mem); updateScore(); };
        sec.addEventListener('input', onEdit); sec.addEventListener('change', onEdit);
        sec.querySelector('.check').addEventListener('click', () => check(sec, p));
        refresh(sec, p, false);
      });
      msg.textContent = 'Problems loaded for ' + name + ' (ID ' + id + '). Your numbers are unique to this ID.'; msg.className = 'fb ok';
      $id('actions').hidden = false; updateScore();
    }
    function refresh(sec, p, announce) {
      const used = mem.used[p.id] || 0, left = MAX - used, last = mem.last[p.id];
      sec.querySelector('.attempts').textContent = left > 0 ? `Checks remaining: ${left} of ${MAX}` : 'No checks remaining';
      const res = sec.querySelector('.result');
      if (last) {
        const earned = fmt1(p.pts * last[0] / last[1]);
        const lock = used >= MAX || last[0] === last[1];
        res.textContent = `${lock ? 'Final result' : 'Check ' + used + ' of ' + MAX}: ${last[0]} of ${last[1]} correct (${earned} of ${p.pts} points).` + (last[0] === last[1] ? ' Perfect: this part is complete.' : (used >= MAX ? ' You have used all checks for this part.' : ' Fix your mistakes and check again.'));
        res.classList.toggle('done', lock);
        if (lock) { sec.querySelectorAll('[data-ans]').forEach(f => { f.disabled = true; }); sec.querySelector('.check').disabled = true; gradeIn(sec, true); }
        else if (!announce) { /* fields stay unmarked until the next check */ }
      } else res.textContent = '';
    }
    function check(sec, p) {
      const used = mem.used[p.id] || 0; if (used >= MAX) return;
      const r = gradeIn(sec, true);
      mem.used[p.id] = used + 1; mem.last[p.id] = [r.c, r.t]; mem.dirty[p.id] = false; SK.set(mem);
      refresh(sec, p, true); updateScore();
      const res = sec.querySelector('.result'); res.focus();
    }
    function totals() {
      let e = 0, mx = 0; parts.forEach(p => { mx += p.pts; const l = mem.last[p.id]; if (l && l[1]) e += p.pts * l[0] / l[1]; }); return { e: Math.round(e * 10) / 10, mx };
    }
    function updateScore() { const t = totals(); const el = $id('scorebox'); el.textContent = `Current score: ${fmt1(t.e)} of ${t.mx} points. Each part is scored from your most recent check.`; el.hidden = false; }
    function printPdf() {
      if (!parts.length) { $id('idmsg').textContent = 'Load your problems first.'; $id('idmsg').className = 'fb no'; return; }
      const t = totals(); let h = `<h2>${esc(cfg.title)}</h2><p><strong>Name:</strong> ${esc(NAME)}<br><strong>Student ID (920 number):</strong> ${esc(ID)}<br><strong>Data set code:</strong> ${M.hash('ACCT251|' + cfg.key + '|' + ID)}<br><strong>Saved:</strong> ${new Date().toLocaleString()}</p><p><strong>Score: ${fmt1(t.e)} of ${t.mx} points</strong></p><ul>`;
      parts.forEach(p => { const l = mem.last[p.id], u = mem.used[p.id] || 0; h += `<li>Part ${p.id} (${esc(p.title)}): ` + (l ? `${l[0]} of ${l[1]} correct, ${fmt1(p.pts * l[0] / l[1])} of ${p.pts} points, checks used ${u} of ${MAX}` : `not checked, 0 of ${p.pts} points`) + (mem.dirty[p.id] ? ' (answers changed after the last check; not scored)' : '') + '</li>'; });
      h += '</ul>';
      $id('psum').innerHTML = h; D.title = `ACCT251-${cfg.key}-${ID}`;
      window.print();
    }
    $id('loadbtn').addEventListener('click', load);
    $id('sid').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); load(); } });
    $id('printbtn').addEventListener('click', printPdf);
    w.__hw = { load, parts: () => parts, totals, mem: () => mem };
  };

  /* ---------- video handouts ---------- */
  M.handout = function () {
    const $id = i => D.getElementById(i);
    const msg = $id('hmsg');
    function check() { const r = gradeIn(D.querySelector('main'), true); msg.textContent = r.c === r.t ? `All ${r.t} blanks and answers are correct.` : `${r.c} of ${r.t} blanks and answers correct. Fix any marked ✗ and check again.`; msg.focus(); }
    function clear() { D.querySelectorAll('main [data-ans]').forEach(f => { f.value = ''; }); clearMarks(D.querySelector('main')); msg.textContent = 'All answers cleared.'; msg.focus(); }
    $id('hcheck').addEventListener('click', check); $id('hclear').addEventListener('click', clear); $id('hprint').addEventListener('click', () => window.print());
  };

  /* ---------- multiple-choice quiz (review / practice) ---------- */
  M.quiz = function (cfg) {
    const $id = i => D.getElementById(i), root = $id(cfg.mount), out = $id(cfg.out);
    let order = [];
    function render() {
      order = cfg.questions.map((q, i) => ({ q, i, o: q.opts.map((t, k) => ({ t, ok: k === q.a })).sort(() => Math.random() - 0.5) }));
      let h = ''; order.forEach((x, n) => {
        h += `<fieldset id="q${n}"><legend>${n + 1}. ${x.q.q}</legend>`;
        x.o.forEach((o, k) => { h += `<label class="opt"><input type="radio" name="q${n}" value="${k}"><span>${o.t}</span></label>`; });
        h += `<div class="fb" id="fb${n}" aria-live="polite"></div></fieldset>`;
      });
      root.innerHTML = h + `<button type="button" class="btn" id="qsubmit">Submit answers</button><button type="button" class="btn secondary" id="qretry" hidden>Try again with a fresh order</button>`;
      out.innerHTML = ''; $id('qsubmit').addEventListener('click', grade); $id('qretry').addEventListener('click', () => { render(); root.querySelector('legend').scrollIntoView(); });
    }
    function grade() {
      let c = 0, un = 0;
      order.forEach((x, n) => {
        const sel = root.querySelector(`input[name=q${n}]:checked`), fb = $id('fb' + n);
        if (!sel) { un++; fb.className = 'fb no'; fb.textContent = '✗ No answer selected.'; return; }
        const good = x.o[+sel.value].ok; if (good) c++;
        fb.className = 'fb ' + (good ? 'ok' : 'no'); fb.innerHTML = (good ? '✓ Correct. ' : '✗ Not quite. ') + x.q.why;
      });
      const pct = c / order.length, pass = pct >= cfg.pass;
      let h = `<div class="scorebox" tabindex="-1" id="qres"><p>Score: ${c} of ${order.length} (${Math.round(pct * 100)}%). ${cfg.passText || ''} Needed: ${Math.ceil(cfg.pass * order.length)} of ${order.length}.</p>`;
      if (pass && !un) h += `<p>You met the goal. Your completion code is:</p><p class="code">${cfg.code}</p><p>Copy this code into the matching Canvas completion quiz.</p>`;
      else if (un) h += '<p>Answer every question, then submit again.</p>';
      else h += '<p>You have not reached the goal yet. Read the explanations under each question, then try again.</p>';
      out.innerHTML = h + '</div>'; $id('qretry').hidden = false;
      $id('qres').focus();
    }
    render();
  };

  w.M = M;
})(window);

/* Live comma formatting for dollar fields (also used by the homework pages). */
document.addEventListener('input', function (e) {
  var el = e.target; if (!el.classList || !el.classList.contains('money') || el.classList.contains('hwmoney')) return;
  var v = el.value, pos = el.selectionStart == null ? v.length : el.selectionStart;
  var neg = v.charAt(0) === '-' || v.charAt(0) === '\u2212';
  var keep = v.slice(0, pos).replace(/[^0-9.]/g, '').length;
  var parts = v.replace(/[^0-9.]/g, '').split('.');
  var ip = parts[0].replace(/^0+(?=\d)/, ''), dp = parts.length > 1 ? '.' + parts.slice(1).join('').slice(0, 2) : '';
  var out = (neg ? '-' : '') + ip.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + dp;
  el.value = out;
  var seen = 0, np = neg ? 1 : 0;
  while (np < out.length && seen < keep) { if (/[0-9.]/.test(out.charAt(np))) seen++; np++; }
  try { el.setSelectionRange(np, np); } catch (x) { }
});
