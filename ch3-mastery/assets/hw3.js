(function () {
  var H = HW, L = HL, esc = H.esc, fmt = H.fmt;
  var NAMES = ['Cash', 'Accounts Receivable', 'Supplies', 'Prepaid Rent', 'Equipment', 'Accumulated Depreciation', 'Accounts Payable', 'Salaries Payable', 'Utilities Payable', 'Interest Payable', 'Notes Payable', 'Deferred Revenue', 'Unearned Revenue',
    'Common Stock', 'Retained Earnings', 'Dividends', 'Service Revenue', 'Salaries Expense', 'Rent Expense', 'Supplies Expense', 'Depreciation Expense', 'Utilities Expense', 'Interest Expense'];
  var ACCTS = C3.sub(NAMES);
  function accountByName(n) { return ACCTS.filter(function (a) { return a.n === n; })[0]; }

  function compute(R, Y) {
    var b = {}; ACCTS.forEach(function (a) { b[a.n] = 0; });
    b['Accounts Receivable'] = R.step(6000, 11000, 250); b['Supplies'] = R.step(1000, 2400, 100); b['Prepaid Rent'] = R.step(6000, 12000, 500);
    b['Equipment'] = R.step(30000, 44000, 1000); b['Accumulated Depreciation'] = R.step(3000, 6000, 500);
    b['Accounts Payable'] = R.step(3000, 6000, 250); b['Notes Payable'] = R.pick([20000, 30000, 40000, 50000]); b['Common Stock'] = R.step(40000, 60000, 1000);
    var defBal = R.step(2000, 5000, 250), defLabel = C3.defName(R); b['Deferred Revenue'] = defBal;
    b['Dividends'] = R.step(1000, 3000, 250); b['Service Revenue'] = R.step(44000, 60000, 500);
    b['Salaries Expense'] = R.step(8000, 14000, 250); b['Rent Expense'] = R.step(3000, 6000, 250); b['Supplies Expense'] = R.step(800, 1600, 100); b['Depreciation Expense'] = R.step(1500, 3500, 250); b['Utilities Expense'] = R.step(1200, 2400, 100);
    var dr = 0, cr = 0;
    ACCTS.forEach(function (a) { if (a.n === 'Retained Earnings' || a.n === 'Cash') return; if (L.DEBIT_NORMAL[a.t]) dr += b[a.n]; else cr += b[a.n]; });
    b['Retained Earnings'] = R.step(8000, 20000, 500);
    b['Cash'] = cr + b['Retained Earnings'] - dr; // plug so the unadjusted trial balance balances
    var pay = R.step(200, 400, 20), days = R.ri(2, 4), util = R.step(300, 700, 25), rate = R.pick([6, 8, 9, 12]), mo = R.ri(1, 3);
    var intr = Math.round(b['Notes Payable'] * rate / 100 * mo / 12), hrs = R.ri(8, 16), hr = R.step(40, 90, 5), acr = hrs * hr, sal = pay * days;
    var ent = [
      { label: 'Adjust 1', text: 'Guides earned ' + fmt(pay) + ' per day for ' + days + ' days after the last payday. They will be paid next period.', lines: [{ a: 'Salaries Expense', s: 'Dr', amt: sal }, { a: 'Salaries Payable', s: 'Cr', amt: sal }] },
      { label: 'Adjust 2', text: 'The company used utilities and received the bill, ' + fmt(util) + ', on the last day of the period. It will pay the bill next period.', lines: [{ a: 'Utilities Expense', s: 'Dr', amt: util }, { a: 'Utilities Payable', s: 'Cr', amt: util }] },
      { label: 'Adjust 3', text: 'The company owes ' + rate + '% annual interest on its ' + fmt(b['Notes Payable']) + ' note. ' + mo + (mo === 1 ? ' month' : ' months') + ' of interest has built up and is unpaid.', lines: [{ a: 'Interest Expense', s: 'Dr', amt: intr }, { a: 'Interest Payable', s: 'Cr', amt: intr }] },
      { label: 'Adjust 4', text: 'The company guided ' + hrs + ' hours of trips at ' + fmt(hr) + ' per hour that it has not yet billed or recorded.', lines: [{ a: 'Accounts Receivable', s: 'Dr', amt: acr }, { a: 'Service Revenue', s: 'Cr', amt: acr }] }
    ];
    var adj = {}; ACCTS.forEach(function (a) { adj[a.n] = b[a.n]; });
    ent.forEach(function (t) { t.lines.forEach(function (l) { var tp = accountByName(l.a).t; var inc = (l.s === 'Dr') === !!L.DEBIT_NORMAL[tp]; adj[l.a] += inc ? l.amt : -l.amt; }); });
    /* ledger: accounts touched by the entries */
    var led = [];
    ['Salaries Expense', 'Salaries Payable', 'Utilities Expense', 'Utilities Payable', 'Interest Expense', 'Interest Payable', 'Accounts Receivable', 'Service Revenue'].forEach(function (n) {
      var a = accountByName(n), d = [], c = [];
      ent.forEach(function (t) { t.lines.forEach(function (l) { if (l.a === n) (l.s === 'Dr' ? d : c).push(l.amt); }); });
      led.push({ n: n, t: a.t, beg: b[n], d: d, c: c, end: adj[n] });
    });
    var order = C3.shuffle(R, ACCTS.filter(function (a) { return a.n !== (defLabel === 'Deferred Revenue' ? 'Unearned Revenue' : 'Deferred Revenue'); }).map(function (a) { return a.n; }));
    var totD = 0; ACCTS.forEach(function (a) { if (L.DEBIT_NORMAL[a.t]) totD += adj[a.n]; });
    return { Y: Y, b: b, ent: ent, adj: adj, led: led, order: order, totD: totD, defLabel: defLabel, defBal: defBal };
  }
  function shownName(D, n) { return n === 'Deferred Revenue' ? D.defLabel : n; }
  function renderGiven(D) {
    L.chartList(ACCTS);
    document.getElementById('chartList').insertAdjacentHTML('afterend', '<p>' + esc(C3.ACCT_NOTE) + '</p>');
    var rows = ACCTS.filter(function (a) { return D.b[a.n] && a.n !== 'Unearned Revenue'; }).map(function (a) { var d = L.DEBIT_NORMAL[a.t]; return [shownName(D, a.n), d ? D.b[a.n] : 0, d ? 0 : D.b[a.n]]; });
    document.getElementById('givenBox').innerHTML = L.tbTable(rows, 'Unadjusted trial balance before the accrual adjusting entries');
  }
  function step1(D) { return D.ent.map(function (t, i) { return L.withAnalysis(L.jeBlock('b' + i, t.label, t.text, ACCTS), 'b' + i, t.label); }).join(''); }
  function check1(D) { var r = []; D.ent.forEach(function (t, i) { r = r.concat(L.checkJe('b' + i, t.lines[0].a, t.lines[1].a, t.lines[0].amt), L.checkAnalysis('b' + i, ACCTS, t.lines)); }); return H.tally(r); }
  function step2(D) {
    var led = '<p>Post each adjusting entry from Step 1 to the T-accounts. Enter each posting as a positive amount on the correct side. Then enter the adjusted ending balance of each account.</p><div class="ledger">' +
      D.led.map(function (a, i) { return L.tAccount(i, a.n, a.t, a.beg, a.d, a.c, false); }).join('') + '</div>';
    var rows = D.led.map(function (a, i) { return '<tr><th scope="row">' + esc(a.n) + '</th><td>' + H.money('end' + i + '_a', a.n + ' adjusted balance') + '</td></tr>'; }).join('');
    return led + '<table class="tb entry narrow"><caption class="sr-only">Adjusted ending balances</caption><thead><tr><th scope="col">Account</th><th scope="col" class="num">Adjusted balance</th></tr></thead><tbody>' + rows + '</tbody></table>';
  }
  function check2(D) {
    var r = [];
    D.led.forEach(function (a, i) { a.d.forEach(function (x, j) { r.push(H.chk.amt('led' + i + '_d' + j, x)); }); a.c.forEach(function (x, j) { r.push(H.chk.amt('led' + i + '_c' + j, x)); }); r.push(H.chk.amt('end' + i + '_a', a.end)); });
    return H.tally(r);
  }
  function step3(D) {
    var rows = D.order.map(function (n, i) {
      return '<tr><th scope="row">' + esc(n) + '</th><td>' + H.money('t' + i + '_d', n + ' debit') + '</td><td>' + H.money('t' + i + '_c', n + ' credit') + '</td></tr>';
    }).join('');
    return '<p>Prepare the adjusted trial balance. Enter each balance in the debit or credit column. Leave an account blank if it has no balance, and total both columns. The liability for customer prepayments is shown as ' + esc(D.defLabel) + ', and either name is accepted.</p><table class="tb entry"><caption class="sr-only">Adjusted trial balance</caption><thead><tr><th scope="col">Account</th><th scope="col" class="num">Debit</th><th scope="col" class="num">Credit</th></tr></thead><tbody>' + rows + '</tbody>' +
      '<tfoot><tr class="total"><th scope="row">Total</th><td>' + H.money('t_td', 'Total debits') + '</td><td>' + H.money('t_tc', 'Total credits') + '</td></tr></tfoot></table>';
  }
  function check3(D) {
    var r = [];
    D.order.forEach(function (n, i) {
      var a = accountByName(n), d = !!L.DEBIT_NORMAL[a.t], v = D.adj[n === 'Unearned Revenue' ? 'Deferred Revenue' : n] || 0;
      if (n === 'Unearned Revenue' || n === 'Deferred Revenue') v = D.adj['Deferred Revenue'];
      r = r.concat(H.chk.pair('t' + i + '_d', 't' + i + '_c', d ? v : 0, d ? 0 : v));
    });
    r.push(H.chk.amt('t_td', D.totD), H.chk.amt('t_tc', D.totD));
    return H.tally(r);
  }
  HW.start({ page: 'hw3', compute: compute, renderGiven: renderGiven, steps: [
    { n: 1, pts: 8, short: 'Accrual adjusting entries', render: step1, check: check1 },
    { n: 2, pts: 9, short: 'Posting the adjustments', render: step2, check: check2 },
    { n: 3, pts: 8, short: 'Adjusted trial balance', render: step3, check: check3 }
  ] });
})();
