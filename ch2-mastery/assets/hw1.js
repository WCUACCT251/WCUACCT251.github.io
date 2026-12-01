(function () {
  var H = HW, L = HL, esc = H.esc, fmt = H.fmt;
  var ACCTS = [
    { n: 'Cash', t: 'A' }, { n: 'Accounts Receivable', t: 'A' }, { n: 'Supplies', t: 'A' }, { n: 'Equipment', t: 'A' },
    { n: 'Accounts Payable', t: 'L' }, { n: 'Unearned Service Revenue', t: 'L' },
    { n: 'Common Stock', t: 'CS' }, { n: 'Retained Earnings', t: 'RE' }, { n: 'Dividends', t: 'DIV' },
    { n: 'Service Revenue', t: 'REV' }, { n: 'Wages Expense', t: 'EXP' }, { n: 'Utilities Expense', t: 'EXP' }
  ];
  function T(date, text, dr, cr, amt) { return { date: date, text: text, lines: [{ a: dr, s: 'Dr', amt: amt }, { a: cr, s: 'Cr', amt: amt }] }; }
  var EFF = ['Increase', 'Decrease', 'No change'];
  var CF = ['Operating inflow', 'Operating outflow', 'Investing inflow', 'Investing outflow', 'Financing inflow', 'Financing outflow', 'No cash effect'];
  function niEff(t) { var v = 0; t.lines.forEach(function (l) { var tp = L.typeOf(ACCTS, l.a); if (tp === 'REV') v += (l.s === 'Cr' ? 1 : -1) * l.amt; if (tp === 'EXP') v += (l.s === 'Dr' ? -1 : 1) * l.amt; }); return v > 0 ? 'Increase' : v < 0 ? 'Decrease' : 'No change'; }
  function cfClass(t) {
    var cash = null, other = null;
    t.lines.forEach(function (l) { if (l.a === 'Cash') cash = l; else other = l; });
    if (!cash) return 'No cash effect';
    var tp = L.typeOf(ACCTS, other.a), kind = (tp === 'CS' || tp === 'DIV') ? 'Financing' : (other.a === 'Equipment' ? 'Investing' : 'Operating');
    return kind + (cash.s === 'Dr' ? ' inflow' : ' outflow');
  }

  function compute(R, Y) {
    var b = {};
    b['Cash'] = R.step(30000, 40000, 500); b['Accounts Receivable'] = R.step(6000, 9000, 250); b['Supplies'] = R.step(800, 1400, 50); b['Equipment'] = R.step(40000, 52000, 500);
    b['Accounts Payable'] = R.step(3000, 5000, 250); b['Common Stock'] = R.step(40000, 50000, 1000);
    b['Retained Earnings'] = b['Cash'] + b['Accounts Receivable'] + b['Supplies'] + b['Equipment'] - b['Accounts Payable'] - b['Common Stock'];
    var x = {
      stock: R.step(8000, 14000, 500), equip: R.step(6000, 9000, 250), supplies: R.step(500, 900, 50), fees: R.step(6000, 9500, 250),
      onacct: R.step(4000, 7000, 250), wages: R.step(3000, 5000, 250), collect: R.step(3000, 5500, 100), payap: R.step(1500, 2800, 100),
      advance: R.step(2000, 3500, 100), div: R.step(1500, 3000, 250), util: R.step(400, 800, 50)
    };
    var txns = [
      T('Mar 1', 'Issued additional common stock for cash, ' + fmt(x.stock) + '.', 'Cash', 'Common Stock', x.stock),
      T('Mar 3', 'Purchased equipment for cash, ' + fmt(x.equip) + '.', 'Equipment', 'Cash', x.equip),
      T('Mar 5', 'Purchased supplies on account, ' + fmt(x.supplies) + '.', 'Supplies', 'Accounts Payable', x.supplies),
      T('Mar 8', 'Earned guide fees and received cash, ' + fmt(x.fees) + '.', 'Cash', 'Service Revenue', x.fees),
      T('Mar 10', 'Led guided trips for clients on account, ' + fmt(x.onacct) + '.', 'Accounts Receivable', 'Service Revenue', x.onacct),
      T('Mar 14', 'Paid guide wages in cash, ' + fmt(x.wages) + '.', 'Wages Expense', 'Cash', x.wages),
      T('Mar 17', 'Collected cash from customers on account, ' + fmt(x.collect) + '.', 'Cash', 'Accounts Receivable', x.collect),
      T('Mar 20', 'Paid cash on account to a supplier, ' + fmt(x.payap) + '.', 'Accounts Payable', 'Cash', x.payap),
      T('Mar 24', 'Received cash in advance for trips to be led next month, ' + fmt(x.advance) + '.', 'Cash', 'Unearned Service Revenue', x.advance),
      T('Mar 27', 'Paid a cash dividend to shareholders, ' + fmt(x.div) + '.', 'Dividends', 'Cash', x.div),
      T('Mar 30', 'Received the utilities bill, to be paid next month, ' + fmt(x.util) + '.', 'Utilities Expense', 'Accounts Payable', x.util)
    ];
    var end = L.balances(ACCTS, b, txns);
    var rev = end['Service Revenue'], exp = end['Wages Expense'] + end['Utilities Expense'], ni = rev - exp;
    var ta = end['Cash'] + end['Accounts Receivable'] + end['Supplies'] + end['Equipment'];
    var tl = end['Accounts Payable'] + end['Unearned Service Revenue'];
    var endRE = b['Retained Earnings'] + ni - end['Dividends'];
    return { Y: Y, b: b, txns: txns, end: end, rev: rev, exp: exp, ni: ni, ta: ta, tl: tl, te: ta - tl, endRE: endRE };
  }

  function renderGiven(D) {
    L.chartList(ACCTS);
    document.getElementById('givenBox').innerHTML = L.tbTable(L.beginRows(ACCTS, D.b), 'Post-closing trial balance, February 28');
  }

  function step1(D) {
    return D.txns.map(function (t, i) {
      var p = 'e' + i, lab = t.date;
      var f = function (k, name) { return '<div class="effcell"><label for="' + p + k + '">' + name + '<span class="sr-only">, ' + esc(lab) + '</span></label>' + H.select(p + k, lab + ' effect on ' + name.toLowerCase(), EFF, 'Select effect…') + '</div>'; };
      return '<div class="jeitem" role="group" aria-labelledby="' + p + '_h"><h3 id="' + p + '_h"><span class="dt">' + esc(lab) + '</span>' + esc(t.text) + '</h3>' +
        '<div class="eff">' + f('_a', 'Assets') + f('_l', 'Liabilities') + f('_e', "Stockholders’ equity") +
        '<div class="effcell wide2"><label for="' + p + '_n">Net income<span class="sr-only">, ' + esc(lab) + '</span></label>' + H.select(p + '_n', lab + ' effect on net income', EFF, 'Select effect…') + '</div>' +
        '<div class="effcell wide3"><label for="' + p + '_c">Cash flow classification<span class="sr-only">, ' + esc(lab) + '</span></label>' + H.select(p + '_c', lab + ' cash flow classification', CF, 'Select classification…') + '</div></div></div>';
    }).join('');
  }
  function check1(D) {
    var r = [];
    D.txns.forEach(function (t, i) {
      var e = L.txnEffect(ACCTS, t.lines), p = 'e' + i;
      r.push(H.chk.sel(p + '_a', e[0]), H.chk.sel(p + '_l', e[1]), H.chk.sel(p + '_e', e[2]), H.chk.sel(p + '_n', niEff(t)), H.chk.sel(p + '_c', cfClass(t)));
    });
    return H.tally(r);
  }

  function step2(D) {
    return '<table class="tb entry narrow"><caption class="sr-only">Balances after the March transactions</caption><thead><tr><th scope="col">Item</th><th scope="col" class="num">Amount</th></tr></thead><tbody>' +
      [['Cash', 'e2_cash'], ['Accounts Receivable', 'e2_ar'], ['Supplies', 'e2_sup'], ['Equipment', 'e2_eq'], ['Total assets', 'e2_ta', 1],
       ['Accounts Payable', 'e2_ap'], ['Unearned Service Revenue', 'e2_ur'], ['Total liabilities', 'e2_tl', 1], ["Total stockholders’ equity", 'e2_te', 1]]
        .map(function (r) { return '<tr' + (r[2] ? ' class="total"' : '') + '><th scope="row">' + esc(r[0]) + ' at March 31</th><td>' + H.money(r[1], r[0] + ' at March 31') + '</td></tr>'; }).join('') + '</tbody></table>';
  }
  function check2(D) {
    var e = D.end;
    return H.tally([H.chk.amt('e2_cash', e['Cash']), H.chk.amt('e2_ar', e['Accounts Receivable']), H.chk.amt('e2_sup', e['Supplies']), H.chk.amt('e2_eq', e['Equipment']), H.chk.amt('e2_ta', D.ta),
      H.chk.amt('e2_ap', e['Accounts Payable']), H.chk.amt('e2_ur', e['Unearned Service Revenue']), H.chk.amt('e2_tl', D.tl), H.chk.amt('e2_te', D.te)]);
  }

  function step3(D) {
    return L.amtTable('Net income and ending retained earnings', [['Total revenues for March', 'e3_rev'], ['Total expenses for March', 'e3_exp'], ['Net income for March', 'e3_ni', 1], ['Dividends declared in March', 'e3_div'], ['Retained earnings at March 31', 'e3_re', 1]], 'Item');
  }
  function check3(D) {
    return H.tally([H.chk.amt('e3_rev', D.rev), H.chk.amt('e3_exp', D.exp), H.chk.amt('e3_ni', D.ni), H.chk.amt('e3_div', D.end['Dividends']), H.chk.amt('e3_re', D.endRE)]);
  }

  HW.start({
    page: 'hw1', compute: compute, renderGiven: renderGiven,
    steps: [
      { n: 1, pts: 10, short: 'Effects of transactions', render: step1, check: check1 },
      { n: 2, pts: 8, short: 'Balances at March 31', render: step2, check: check2 },
      { n: 3, pts: 7, short: 'Net income and retained earnings', render: step3, check: check3 }
    ]
  });
})();
