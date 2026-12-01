(function () {
  var H = HW, L = HL, esc = H.esc, fmt = H.fmt;
  var ACCTS = [
    { n: 'Cash', t: 'A' }, { n: 'Accounts Receivable', t: 'A' }, { n: 'Supplies', t: 'A' }, { n: 'Equipment', t: 'A' },
    { n: 'Accounts Payable', t: 'L' }, { n: 'Notes Payable', t: 'L' }, { n: 'Common Stock', t: 'CS' }, { n: 'Retained Earnings', t: 'RE' },
    { n: 'Dividends', t: 'DIV' }, { n: 'Sales Revenue', t: 'REV' }, { n: 'Wages Expense', t: 'EXP' }, { n: 'Rent Expense', t: 'EXP' }, { n: 'Utilities Expense', t: 'EXP' }
  ];
  var KINDS = ['Digits transposed', 'Balance entered in the wrong column', 'Account left off the trial balance'];
  var Q = [
    ['A debit meant for Supplies was posted to Equipment instead.', 'No'],
    ['The credit side of an entry was posted, but the matching debit was never posted.', 'Yes'],
    ['A complete journal entry was recorded two times.', 'No'],
    ['A debit of one amount was posted to the ledger as a different amount, and the matching credit was posted correctly.', 'Yes'],
    ['A transaction was never recorded at all.', 'No']
  ];

  function compute(R, Y) {
    var bal = {};
    bal['Cash'] = R.step(22000, 32000, 500); bal['Accounts Receivable'] = R.step(5000, 9000, 250); bal['Supplies'] = R.step(700, 1500, 50); bal['Equipment'] = R.step(40000, 52000, 500);
    bal['Accounts Payable'] = R.step(3500, 6000, 250); bal['Notes Payable'] = R.step(8000, 12000, 500); bal['Common Stock'] = R.step(20000, 28000, 1000);
    bal['Dividends'] = R.step(1500, 3000, 250); bal['Sales Revenue'] = R.step(18000, 26000, 500);
    bal['Wages Expense'] = R.step(5000, 8000, 250); bal['Rent Expense'] = R.step(2400, 3600, 100); bal['Utilities Expense'] = R.step(700, 1300, 50);
    var debits = 0, credits = 0;
    ACCTS.forEach(function (a) { if (a.n === 'Retained Earnings') return; var v = bal[a.n]; if (L.DEBIT_NORMAL[a.t]) debits += v; else credits += v; });
    bal['Retained Earnings'] = debits - credits; // plug so the correct trial balance balances
    // shuffled order for Step 1
    var order = ACCTS.map(function (a) { return a.n; });
    for (var i = order.length - 1; i > 0; i--) { var j = R.ri(0, i), t = order[i]; order[i] = order[j]; order[j] = t; }
    var tot = ACCTS.reduce(function (s, a) { return s + bal[a.n]; }, 0);
    var totalD = 0; ACCTS.forEach(function (a) { if (L.DEBIT_NORMAL[a.t]) totalD += bal[a.n]; });
    // Step 2: faulty trial balance
    var kind = R.pick([0, 1]), errAcct, shown = {}, wrongCol = null;
    ACCTS.forEach(function (a) { shown[a.n] = bal[a.n]; });
    if (kind === 0) {
      var cand = ['Cash', 'Equipment', 'Notes Payable', 'Common Stock'], sw = null, v;
      while (sw === null) {
        errAcct = cand.splice(R.ri(0, cand.length - 1), 1)[0]; v = bal[errAcct];
        var s = String(v), k = s.length - 3, t2 = s.slice(0, k - 1) + s.charAt(k) + s.charAt(k - 1) + s.slice(k + 1);
        if (Number(t2) !== v && cand.length >= 0) sw = t2;
        if (sw === null && cand.length === 0) { sw = String(v + 900); }
      }
      shown[errAcct] = Number(sw);
    } else {
      errAcct = R.pick(['Accounts Receivable', 'Supplies', 'Wages Expense', 'Rent Expense', 'Accounts Payable']);
      wrongCol = true;
    }
    var rowsShown = ACCTS.map(function (a) {
      var v = shown[a.n], d = L.DEBIT_NORMAL[a.t];
      if (a.n === errAcct && wrongCol) d = !d;
      return d ? [a.n, v, 0] : [a.n, 0, v];
    });
    var sd = rowsShown.reduce(function (s, r) { return s + r[1]; }, 0), sc = rowsShown.reduce(function (s, r) { return s + r[2]; }, 0);
    var qOrder = Q.map(function (q, i) { return i; }); for (i = qOrder.length - 1; i > 0; i--) { j = R.ri(0, i); t = qOrder[i]; qOrder[i] = qOrder[j]; qOrder[j] = t; }
    var rev = bal['Sales Revenue'], exp = bal['Wages Expense'] + bal['Rent Expense'] + bal['Utilities Expense'], ni = rev - exp;
    var ta = bal['Cash'] + bal['Accounts Receivable'] + bal['Supplies'] + bal['Equipment'], tl = bal['Accounts Payable'] + bal['Notes Payable'];
    var endRE = bal['Retained Earnings'] + ni - bal['Dividends'];
    return { Y: Y, bal: bal, order: order, totalD: totalD, kind: kind, errAcct: errAcct, rowsShown: rowsShown, sd: sd, sc: sc, diff: Math.abs(sd - sc),
      qOrder: qOrder, rev: rev, exp: exp, ni: ni, ta: ta, tl: tl, endRE: endRE };
  }
  function renderGiven(D) {
    L.chartList(ACCTS);
    var rows = ACCTS.map(function (a) { return [a.n, D.bal[a.n]]; });
    var body = rows.map(function (r) { return '<tr><th scope="row">' + esc(r[0]) + '</th><td class="num">' + fmt(r[1]) + '</td></tr>'; }).join('');
    document.getElementById('givenBox').innerHTML = '<table class="tb"><caption>Ledger account balances at December 31</caption><thead><tr><th scope="col">Account</th><th scope="col" class="num">Ending balance</th></tr></thead><tbody>' + body + '</tbody></table>';
  }
  function accountByName(n) { return ACCTS.filter(function (a) { return a.n === n; })[0]; }

  function step1(D) {
    var rows = D.order.map(function (n, i) {
      return '<tr><th scope="row">' + esc(n) + '</th><td>' + H.money('t' + i + '_d', n + ' debit') + '</td><td>' + H.money('t' + i + '_c', n + ' credit') + '</td></tr>';
    }).join('');
    return '<table class="tb entry"><caption class="sr-only">Trial balance at December 31</caption><thead><tr><th scope="col">Account</th><th scope="col" class="num">Debit</th><th scope="col" class="num">Credit</th></tr></thead><tbody>' + rows + '</tbody>' +
      '<tfoot><tr class="total"><th scope="row">Total</th><td>' + H.money('t_td', 'Total debits') + '</td><td>' + H.money('t_tc', 'Total credits') + '</td></tr></tfoot></table>';
  }
  function check1(D) {
    var r = [];
    D.order.forEach(function (n, i) { var a = accountByName(n), d = L.DEBIT_NORMAL[a.t], v = D.bal[n]; r = r.concat(H.chk.pair('t' + i + '_d', 't' + i + '_c', d ? v : 0, d ? 0 : v)); });
    r.push(H.chk.amt('t_td', D.totalD), H.chk.amt('t_tc', D.totalD));
    return H.tally(r);
  }

  function step2(D) {
    var names = ACCTS.map(function (a) { return a.n; });
    return '<div class="given-inline">' + L.tbTable(D.rowsShown, 'A coworker’s trial balance (it does not balance)') + '</div>' +
      '<table class="tb entry narrow"><caption class="sr-only">Find the error</caption><thead><tr><th scope="col">Question</th><th scope="col">Your answer</th></tr></thead><tbody>' +
      '<tr><th scope="row"><label for="x_acct">Which account contains the error?</label></th><td>' + H.select('x_acct', 'Account with the error', names, 'Select account…') + '</td></tr>' +
      '<tr><th scope="row"><label for="x_kind">What kind of error is it?</label></th><td>' + H.select('x_kind', 'Kind of error', KINDS, 'Select error…') + '</td></tr>' +
      '<tr><th scope="row"><label for="x_diff">By how much is the trial balance out of balance?</label></th><td>' + H.money('x_diff', 'Amount out of balance') + '</td></tr>' +
      '<tr><th scope="row"><label for="x_td">Corrected total debits</label></th><td>' + H.money('x_td', 'Corrected total debits') + '</td></tr>' +
      '<tr><th scope="row"><label for="x_tc">Corrected total credits</label></th><td>' + H.money('x_tc', 'Corrected total credits') + '</td></tr></tbody></table>';
  }
  function check2(D) {
    return H.tally([H.chk.sel('x_acct', D.errAcct), H.chk.sel('x_kind', KINDS[D.kind]), H.chk.amt('x_diff', D.diff), H.chk.amt('x_td', D.totalD), H.chk.amt('x_tc', D.totalD)]);
  }

  function step3(D) {
    return L.amtTable('Amounts from the corrected trial balance', [['Total revenues', 's_rev'], ['Total expenses', 's_exp'], ['Net income', 's_ni', 1], ['Retained earnings at December 31 (after net income and dividends)', 's_re', 1], ['Total assets', 's_ta'], ['Total liabilities', 's_tl']], 'Item');
  }
  function check3(D) {
    return H.tally([H.chk.amt('s_rev', D.rev), H.chk.amt('s_exp', D.exp), H.chk.amt('s_ni', D.ni), H.chk.amt('s_re', D.endRE), H.chk.amt('s_ta', D.ta), H.chk.amt('s_tl', D.tl)]);
  }

  function step4(D) {
    return D.qOrder.map(function (qi, i) {
      var q = Q[qi];
      return '<div class="jeitem" role="group" aria-labelledby="q' + i + '_h"><h3 id="q' + i + '_h"><span class="dt">' + (i + 1) + '.</span>' + esc(q[0]) + '</h3>' +
        '<div class="qrow"><label for="q' + i + '_a">Will the trial balance be out of balance?<span class="sr-only"> Question ' + (i + 1) + '</span></label>' + H.select('q' + i + '_a', 'Question ' + (i + 1) + ': will the trial balance be out of balance', ['Yes', 'No'], 'Select answer…') + '</div></div>';
    }).join('');
  }
  function check4(D) { return H.tally(D.qOrder.map(function (qi, i) { return H.chk.sel('q' + i + '_a', Q[qi][1]); })); }

  HW.start({ page: 'hw4', compute: compute, renderGiven: renderGiven, steps: [
    { n: 1, pts: 8, short: 'Prepare the trial balance', render: step1, check: check1 },
    { n: 2, pts: 5, short: 'Find the error', render: step2, check: check2 },
    { n: 3, pts: 7, short: 'Amounts for the statements', render: step3, check: check3 },
    { n: 4, pts: 5, short: 'What a trial balance can miss', render: step4, check: check4 }
  ] });
})();
