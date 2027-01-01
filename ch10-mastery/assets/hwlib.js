/* Shared scenario helpers for the Chapter 10 homework pages (inventory, cost of goods sold, and account aliases). */
window.HL = (function () {
  var H = window.HW, esc = H.esc, fmt = H.fmt;
  var TYPE_LABEL = { A: 'Asset', CA: 'Contra asset', L: 'Liability', CS: 'Equity', RE: 'Equity', DIV: 'Equity', REV: 'Revenue', CR: 'Contra revenue', EXP: 'Expense' };
  var DEBIT_NORMAL = { A: 1, DIV: 1, EXP: 1, CR: 1 };
  function normal(t) { return DEBIT_NORMAL[t] ? 'Debit' : 'Credit'; }
  function typeOf(accts, name) { for (var i = 0; i < accts.length; i++) if (accts[i].n === name) return accts[i].t; return null; }

  /* effect of one journal line on the accounting equation: [assets, liabilities, equity] as +1 / -1 */
  function lineEffect(t, side) {
    var up = (side === 'Dr') === !!DEBIT_NORMAL[t]; // increases the account?
    var s = up ? 1 : -1;
    if (t === 'A') return [s, 0, 0];
    if (t === 'CA') return [-s, 0, 0]; // contra asset: a credit increases the contra account and lowers total assets
    if (t === 'L') return [0, s, 0];
    // equity group: normal-credit accounts raise equity when they increase; dividends and expenses lower it when they increase
    if (t === 'CS' || t === 'RE' || t === 'REV') return [0, 0, s];
    return [0, 0, -s];
  }
  function txnEffect(accts, lines) {
    var tot = [0, 0, 0];
    lines.forEach(function (l) { var e = lineEffect(typeOf(accts, l.a), l.s); for (var i = 0; i < 3; i++) tot[i] += e[i] * l.amt; });
    return tot.map(function (v) { return v > 0 ? 'Increase' : v < 0 ? 'Decrease' : 'No change'; });
  }

  /* running balances: returns {name: signedBalance} where positive = normal side */
  function balances(accts, begin, txns) {
    var b = {}; accts.forEach(function (a) { b[a.n] = begin[a.n] || 0; });
    txns.forEach(function (t) { t.lines.forEach(function (l) { var tp = typeOf(accts, l.a); var inc = (l.s === 'Dr') === !!DEBIT_NORMAL[tp]; b[l.a] += inc ? l.amt : -l.amt; }); });
    return b;
  }
  function sideOf(t, bal) { var d = !!DEBIT_NORMAL[t]; return bal >= 0 ? (d ? 'Debit' : 'Credit') : (d ? 'Credit' : 'Debit'); }

  /* ---------- renderers ---------- */
  function chartList(accts) { document.getElementById('chartList').innerHTML = accts.map(function (a) { return '<li>' + esc(a.n) + '</li>'; }).join(''); }
  function dateStr(m, d, y) { return m + ' ' + d + ', ' + y; }

  function opts(accts) { return H.acctOptions(accts.map(function (a) { return a.n; })); }

  /* two-line entry: debit account/amount, credit account/amount */
  function jeBlock(p, label, text, accts) {
    var ao = opts(accts);
    return '<div class="jeitem" role="group" aria-labelledby="' + p + '_h"><h3 id="' + p + '_h"><span class="dt">' + esc(label) + '</span>' + esc(text) + '</h3>' +
      '<table class="jt"><colgroup><col class="c-acct"><col class="c-amt"><col class="c-amt"></colgroup>' +
      '<thead><tr><th scope="col">Account</th><th scope="col" class="num">Debit</th><th scope="col" class="num">Credit</th></tr></thead><tbody>' +
      '<tr><td class="acct" data-label="Debit account">' + H.select(p + '_dr_acct', label + ' debit account', ao, 'Select account…') + '</td>' +
      '<td class="amt" data-label="Debit">' + H.money(p + '_dr_amt', label + ' debit amount') + '</td><td class="empty"></td></tr>' +
      '<tr><td class="acct cr" data-label="Credit account">' + H.select(p + '_cr_acct', label + ' credit account', ao, 'Select account…') + '</td>' +
      '<td class="empty"></td><td class="amt" data-label="Credit">' + H.money(p + '_cr_amt', label + ' credit amount') + '</td></tr></tbody></table></div>';
  }

  /* analysis of an entry: effect on assets, liabilities, equity, net income, and cash flow */
  var EFFV = ['Increase', 'Decrease', 'No change'];
  var CFV = ['Operating inflow', 'Operating outflow', 'Investing inflow', 'Investing outflow', 'Operating and financing inflow', 'Operating and financing outflow', 'Financing inflow', 'Financing outflow', 'No cash effect'];
  var INVEST = ['Notes Receivable'], NONCASH = [];
  function cfKind(a, t) { return (INVEST.indexOf(a) >= 0) ? 'Investing' : (t === 'CS' || t === 'DIV' || t === 'RE' || a === 'Notes Payable' || a === 'Long-Term Notes Payable' || a === 'Dividends Payable' || a === 'Bonds Payable' || a === 'Discount on Bonds Payable' || a === 'Premium on Bonds Payable') ? 'Financing' : 'Operating'; }
  function analysisExpected(accts, lines) {
    var eq = txnEffect(accts, lines), ni = 0, cash = null, kinds = [];
    lines.forEach(function (l) {
      var t = typeOf(accts, l.a);
      if (t === 'REV') ni += (l.s === 'Cr' ? 1 : -1) * l.amt;
      if (t === 'EXP' || t === 'CR') ni += (l.s === 'Dr' ? -1 : 1) * l.amt;
      if (l.a === 'Cash') cash = l; else if (l.a !== 'Petty Cash' && NONCASH.indexOf(l.a) < 0) { var k = cfKind(H.canon(l.a), t); if (kinds.indexOf(k) < 0) kinds.push(k); }
    });
    var nis = ni > 0 ? 'Increase' : ni < 0 ? 'Decrease' : 'No change', cf = 'No cash effect';
    if (cash) {
      var dir = cash.s === 'Dr' ? ' inflow' : ' outflow';
      cf = kinds.length === 0 ? 'No cash effect' : kinds.length > 1 ? 'Operating and ' + (kinds.indexOf('Financing') >= 0 ? 'financing' : 'investing') + dir : kinds[0] + dir;
    }
    return [eq[0], eq[1], eq[2], nis, cf];
  }
  function analysisBlock(p, label) {
    var cols = [['_xa', 'Assets', EFFV, 'Select'], ['_xl', 'Liabilities', EFFV, 'Select'], ['_xe', 'Equity', EFFV, 'Select'], ['_xn', 'Net income', EFFV, 'Select'], ['_xc', 'Cash flow', CFV, 'Select']];
    return '<table class="an"><caption class="sr-only">Analysis of ' + esc(label) + ' entry</caption><thead><tr>' +
      cols.map(function (c) { return '<th scope="col">' + c[1] + '</th>'; }).join('') + '</tr></thead><tbody><tr>' +
      cols.map(function (c) { return '<td data-label="' + c[1] + '">' + H.select(p + c[0], label + ' ' + c[1].toLowerCase(), c[2], c[3]) + '</td>'; }).join('') + '</tr></tbody></table>';
  }
  function withAnalysis(html, p, label) { return html.replace('</h3>', '</h3>' + analysisBlock(p, label)); }
  function checkAnalysis(p, accts, lines) {
    var e = analysisExpected(accts, lines);
    return [H.chk.sel(p + '_xa', e[0]), H.chk.sel(p + '_xl', e[1]), H.chk.sel(p + '_xe', e[2]), H.chk.sel(p + '_xn', e[3]), H.chk.sel(p + '_xc', e[4])];
  }
  function checkJe(p, dr, cr, amt) {
    return [H.chk.sel(p + '_dr_acct', dr), H.chk.amt(p + '_dr_amt', amt), H.chk.sel(p + '_cr_acct', cr), H.chk.amt(p + '_cr_amt', amt)];
  }

  /* multi-line entry: list debits first, then credits; each row has account, debit, credit */
  function compoundBlock(p, label, text, accts, lines) {
    var ao = opts(accts);
    var rows = lines.map(function (l, i) {
      var cr = l.s === 'Cr';
      return '<tr><td class="acct' + (cr ? ' cr' : '') + '" data-label="Account, line ' + (i + 1) + '">' + H.select(p + '_a' + i, label + ' line ' + (i + 1) + ' account', ao, 'Select account…') + '</td>' +
        '<td class="amt" data-label="Debit">' + H.money(p + '_d' + i, label + ' line ' + (i + 1) + ' debit amount') + '</td>' +
        '<td class="amt" data-label="Credit">' + H.money(p + '_c' + i, label + ' line ' + (i + 1) + ' credit amount') + '</td></tr>';
    }).join('');
    return '<div class="jeitem" role="group" aria-labelledby="' + p + '_h"><h3 id="' + p + '_h"><span class="dt">' + esc(label) + '</span>' + esc(text) + '</h3>' +
      '<table class="jt"><colgroup><col class="c-acct"><col class="c-amt"><col class="c-amt"></colgroup>' +
      '<thead><tr><th scope="col">Account</th><th scope="col" class="num">Debit</th><th scope="col" class="num">Credit</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
  }
  function checkCompound(p, lines) {
    var r = [], used = {};
    lines.forEach(function (l, i) {
      var el = H.$(p + '_a' + i), v = el.value, side = l.s, ok = false, match = null;
      // find an unused expected line on this row's side that matches the chosen account
      lines.forEach(function (e, j) { if (!match && !used[j] && e.s === side && H.canon(e.a) === H.canon(v)) match = j; });
      if (match !== null) { used[match] = true; ok = true; }
      r.push(H.mark(el, ok));
      var amtId = side === 'Dr' ? p + '_d' + i : p + '_c' + i, otherId = side === 'Dr' ? p + '_c' + i : p + '_d' + i;
      var elA = H.$(amtId), n = parseFloat(String(elA.value).replace(/,/g, ''));
      r.push(H.mark(elA, match !== null && !isNaN(n) && Math.round(n) === Math.round(lines[match].amt)));
      var elO = H.$(otherId), no = parseFloat(String(elO.value).replace(/,/g, ''));
      r.push(H.mark(elO, (isNaN(no) || Math.round(no) === 0) && (v !== '' || !isNaN(n))));
    });
    return r;
  }
  /* read-only journal table */
  function journalTable(txns, caption) {
    var rows = '';
    txns.forEach(function (t) {
      t.lines.forEach(function (l, i) {
        rows += '<tr>' + (i === 0 ? '<th scope="row" rowspan="' + t.lines.length + '">' + esc(t.date) + '</th>' : '') +
          '<td' + (l.s === 'Cr' ? ' class="indent"' : '') + '>' + esc(l.a) + '</td><td class="num">' + (l.s === 'Dr' ? fmt(l.amt) : '') + '</td><td class="num">' + (l.s === 'Cr' ? fmt(l.amt) : '') + '</td></tr>';
      });
    });
    return '<table class="tb"><caption>' + esc(caption) + '</caption><thead><tr><th scope="col">Date</th><th scope="col">Account</th><th scope="col" class="num">Debit</th><th scope="col" class="num">Credit</th></tr></thead><tbody>' + rows + '</tbody></table>';
  }
  function tbTable(rows, caption, withTotal) {
    var d = 0, c = 0;
    var body = rows.map(function (r) { d += r[1] || 0; c += r[2] || 0; return '<tr><th scope="row">' + esc(r[0]) + '</th><td class="num">' + (r[1] ? fmt(r[1]) : '') + '</td><td class="num">' + (r[2] ? fmt(r[2]) : '') + '</td></tr>'; }).join('');
    return '<table class="tb"><caption>' + esc(caption) + '</caption><thead><tr><th scope="col">Account</th><th scope="col" class="num">Debit</th><th scope="col" class="num">Credit</th></tr></thead><tbody>' + body + '</tbody>' +
      (withTotal === false ? '' : '<tfoot><tr><th scope="row">Total</th><td class="num">' + fmt(d) + '</td><td class="num">' + fmt(c) + '</td></tr></tfoot>') + '</table>';
  }
  function beginRows(accts, begin) {
    return accts.filter(function (a) { return begin[a.n]; }).map(function (a) { return DEBIT_NORMAL[a.t] ? [a.n, begin[a.n], 0] : [a.n, 0, begin[a.n]]; });
  }

  /* T-account: shows the beginning balance, one input per posting, then ending balance and side */
  function tAccount(idx, name, tp, beg, debits, credits, wide) {
    var dr = '', cr = '', d = DEBIT_NORMAL[tp];
    if (beg) { var bh = '<p class="tbeg"><span class="sr-only">Beginning balance </span>' + fmt(beg) + '</p>'; if (d) dr += bh; else cr += bh; }
    debits.forEach(function (x, j) { dr += '<div class="tline">' + H.money('led' + idx + '_d' + j, name + ', debit posting ' + (j + 1) + ' of ' + debits.length) + '</div>'; });
    credits.forEach(function (x, j) { cr += '<div class="tline">' + H.money('led' + idx + '_c' + j, name + ', credit posting ' + (j + 1) + ' of ' + credits.length) + '</div>'; });
    return '<div class="tacct' + (wide ? ' wide' : '') + '" role="group" aria-labelledby="led' + idx + '_h"><h3 id="led' + idx + '_h">' + esc(name) + '</h3>' +
      '<div class="tbody"><div class="tside dr"><p class="tlab" aria-hidden="true">Debit</p>' + dr + '</div><div class="tside"><p class="tlab" aria-hidden="true">Credit</p>' + cr + '</div></div></div>';
  }


  /* one-column table of answer fields: rows are [label, id, boldTotal] */
  function amtTable(caption, rows, head) {
    var b = rows.map(function (r) { return '<tr' + (r[2] ? ' class="total"' : '') + '><th scope="row">' + esc(r[0]) + '</th><td>' + (r[3] ? H.plain(r[1], r[0]) : H.money(r[1], r[0])) + '</td></tr>'; }).join('');
    return '<table class="tb entry narrow"><caption class="sr-only">' + esc(caption) + '</caption><thead><tr><th scope="col">' + esc(head || 'Item') + '</th><th scope="col" class="num">Amount</th></tr></thead><tbody>' + b + '</tbody></table>';
  }
  function sumOf(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
  return { TYPE_LABEL: TYPE_LABEL, normal: normal, typeOf: typeOf, txnEffect: txnEffect, balances: balances, sideOf: sideOf, chartList: chartList, opts: opts,
    jeBlock: jeBlock, withAnalysis: withAnalysis, checkAnalysis: checkAnalysis, analysisExpected: analysisExpected, checkJe: checkJe, compoundBlock: compoundBlock, checkCompound: checkCompound, journalTable: journalTable, tbTable: tbTable, beginRows: beginRows,
    tAccount: tAccount, amtTable: amtTable, dateStr: dateStr, sum: sumOf, DEBIT_NORMAL: DEBIT_NORMAL };
})();
