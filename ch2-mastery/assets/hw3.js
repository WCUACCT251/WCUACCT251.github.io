(function () {
  var H = HW, L = HL, esc = H.esc, fmt = H.fmt;
  var ACCTS = [
    { n: 'Cash', t: 'A' }, { n: 'Accounts Receivable', t: 'A' }, { n: 'Supplies', t: 'A' }, { n: 'Equipment', t: 'A' },
    { n: 'Accounts Payable', t: 'L' }, { n: 'Notes Payable', t: 'L' }, { n: 'Common Stock', t: 'CS' }, { n: 'Retained Earnings', t: 'RE' },
    { n: 'Dividends', t: 'DIV' }, { n: 'Sales Revenue', t: 'REV' }, { n: 'Wages Expense', t: 'EXP' }, { n: 'Rent Expense', t: 'EXP' }, { n: 'Utilities Expense', t: 'EXP' }
  ];
  function T(date, dr, cr, amt) { return { date: date, lines: [{ a: dr, s: 'Dr', amt: amt }, { a: cr, s: 'Cr', amt: amt }] }; }

  function compute(R, Y) {
    var b = {};
    b['Cash'] = R.step(25000, 35000, 500); b['Accounts Receivable'] = R.step(4000, 7000, 250); b['Supplies'] = R.step(600, 1200, 50); b['Equipment'] = R.step(30000, 42000, 500);
    b['Accounts Payable'] = R.step(3000, 4500, 250); b['Notes Payable'] = R.step(10000, 16000, 500); b['Common Stock'] = R.step(30000, 40000, 1000);
    b['Retained Earnings'] = b['Cash'] + b['Accounts Receivable'] + b['Supplies'] + b['Equipment'] - b['Accounts Payable'] - b['Notes Payable'] - b['Common Stock'];
    var eq = R.step(9000, 14000, 500), dp = R.step(2000, 3500, 500);
    var x = { cs: R.step(5000, 8000, 250), sup: R.step(500, 900, 50), ar: R.step(3000, 5500, 250), rent: R.step(1200, 1800, 50), pay: R.step(1500, 2500, 100),
      coll: R.step(2000, 3800, 100), wages: R.step(2500, 3500, 100), util: R.step(300, 600, 25), div: R.step(1000, 2000, 250) };
    var txns = [
      T('Jun 2', 'Cash', 'Sales Revenue', x.cs), T('Jun 4', 'Supplies', 'Accounts Payable', x.sup), T('Jun 7', 'Accounts Receivable', 'Sales Revenue', x.ar),
      T('Jun 10', 'Rent Expense', 'Cash', x.rent),
      { date: 'Jun 13', lines: [{ a: 'Equipment', s: 'Dr', amt: eq }, { a: 'Cash', s: 'Cr', amt: dp }, { a: 'Notes Payable', s: 'Cr', amt: eq - dp }] },
      T('Jun 16', 'Accounts Payable', 'Cash', x.pay), T('Jun 20', 'Cash', 'Accounts Receivable', x.coll), T('Jun 24', 'Wages Expense', 'Cash', x.wages),
      T('Jun 28', 'Utilities Expense', 'Accounts Payable', x.util), T('Jun 30', 'Dividends', 'Cash', x.div)
    ];
    var end = L.balances(ACCTS, b, txns), led = [];
    ACCTS.forEach(function (a) {
      var d = [], c = [];
      txns.forEach(function (t) { t.lines.forEach(function (l) { if (l.a === a.n) (l.s === 'Dr' ? d : c).push(l.amt); }); });
      if (d.length || c.length) led.push({ n: a.n, t: a.t, beg: b[a.n] || 0, d: d, c: c, end: end[a.n], side: L.sideOf(a.t, end[a.n]) });
    });
    return { Y: Y, b: b, txns: txns, end: end, led: led };
  }
  function renderGiven(D) {
    L.chartList(ACCTS);
    document.getElementById('givenBox').innerHTML = L.tbTable(L.beginRows(ACCTS, D.b), 'Post-closing trial balance, May 31') + '<div class="gap"></div>' + L.journalTable(D.txns, 'General journal, June');
  }
  function step1(D) { return '<div class="ledger">' + D.led.map(function (a, i) { return L.tAccount(i, a.n, a.t, a.beg, a.d, a.c, a.n === 'Cash'); }).join('') + '</div>'; }
  function check1(D) {
    var r = [];
    D.led.forEach(function (a, i) { a.d.forEach(function (x, j) { r.push(H.chk.amt('led' + i + '_d' + j, x)); }); a.c.forEach(function (x, j) { r.push(H.chk.amt('led' + i + '_c' + j, x)); }); });
    return H.tally(r);
  }
  function step2(D) {
    var rows = D.led.map(function (a, i) {
      return '<tr><th scope="row">' + esc(a.n) + '</th><td>' + H.money('end' + i + '_a', a.n + ' ending balance') + '</td><td data-label="Side">' + H.select('end' + i + '_s', a.n + ' ending balance side', ['Debit', 'Credit'], 'Select side…') + '</td></tr>';
    }).join('');
    return '<table class="tb entry classify"><caption class="sr-only">Ending balances at June 30</caption><thead><tr><th scope="col">Account</th><th scope="col" class="num">Ending balance</th><th scope="col">Side</th></tr></thead><tbody>' + rows + '</tbody></table>';
  }
  function check2(D) {
    var r = [];
    D.led.forEach(function (a, i) { r.push(H.chk.amt('end' + i + '_a', a.end)); r.push(H.chk.sel('end' + i + '_s', a.side)); });
    return H.tally(r);
  }
  HW.start({ page: 'hw3', compute: compute, renderGiven: renderGiven, steps: [
    { n: 1, pts: 15, short: 'Posting to T-accounts', render: step1, check: check1 },
    { n: 2, pts: 10, short: 'Ending balances', render: step2, check: check2 }
  ] });
})();
