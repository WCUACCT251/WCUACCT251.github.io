(function () {
  var H = HW, L = HL, esc = H.esc, fmt = H.fmt;
  var NAMES = ['Cash', 'Accounts Receivable', 'Supplies', 'Prepaid Rent', 'Equipment', 'Accumulated Depreciation', 'Accounts Payable', 'Salaries Payable', 'Interest Payable', 'Notes Payable', 'Deferred Revenue', 'Unearned Revenue',
    'Common Stock', 'Retained Earnings', 'Dividends', 'Service Revenue', 'Interest Revenue', 'Salaries Expense', 'Rent Expense', 'Supplies Expense', 'Depreciation Expense', 'Utilities Expense', 'Interest Expense'];
  var ACCTS = C3.sub(NAMES);
  var EXPS = ['Salaries Expense', 'Rent Expense', 'Supplies Expense', 'Depreciation Expense', 'Utilities Expense', 'Interest Expense'];
  var REVS = ['Service Revenue', 'Interest Revenue'];
  function accountByName(n) { return ACCTS.filter(function (a) { return a.n === n; })[0]; }

  function compute(R, Y) {
    var bal = {}; NAMES.forEach(function (n) { bal[n] = 0; });
    bal['Accounts Receivable'] = R.step(5000, 12000, 250); bal['Supplies'] = R.step(800, 2000, 100); bal['Prepaid Rent'] = R.step(4000, 9000, 500); bal['Equipment'] = R.step(36000, 48000, 1000);
    bal['Accumulated Depreciation'] = R.step(4000, 9000, 500); bal['Accounts Payable'] = R.step(2500, 6000, 250); bal['Salaries Payable'] = R.step(1200, 3000, 100); bal['Interest Payable'] = R.step(100, 500, 25);
    bal['Notes Payable'] = R.step(20000, 50000, 5000); var defName = C3.defName(R); bal['Deferred Revenue'] = R.step(2000, 5000, 250);
    bal['Common Stock'] = R.step(40000, 60000, 1000); bal['Dividends'] = R.step(1000, 2500, 250);
    bal['Service Revenue'] = R.step(52000, 70000, 500); bal['Interest Revenue'] = R.step(200, 900, 50);
    bal['Salaries Expense'] = R.step(12000, 20000, 250); bal['Rent Expense'] = R.step(4000, 8000, 250); bal['Supplies Expense'] = R.step(900, 2000, 100); bal['Depreciation Expense'] = R.step(2000, 4500, 250);
    bal['Utilities Expense'] = R.step(1500, 3000, 100); bal['Interest Expense'] = R.step(400, 1400, 100);
    var begRE = R.step(6000, 16000, 500); bal['Retained Earnings'] = begRE;
    var dr = 0, cr = 0;
    ACCTS.forEach(function (a) { if (a.n === 'Cash') return; if (L.DEBIT_NORMAL[a.t]) dr += bal[a.n]; else cr += bal[a.n]; });
    bal['Cash'] = cr - dr; // plug so the adjusted trial balance balances
    var rev = 0, exp = 0; REVS.forEach(function (n) { rev += bal[n]; }); EXPS.forEach(function (n) { exp += bal[n]; });
    var ni = rev - exp, endRE = begRE + ni - bal['Dividends'];
    var ca = bal['Cash'] + bal['Accounts Receivable'] + bal['Supplies'] + bal['Prepaid Rent'], lt = bal['Equipment'] - bal['Accumulated Depreciation'];
    var tl = bal['Accounts Payable'] + bal['Salaries Payable'] + bal['Interest Payable'] + bal['Notes Payable'] + bal['Deferred Revenue'];
    var te = bal['Common Stock'] + endRE;
    var clos = [
      { label: 'Close 1', text: 'Close the revenue accounts to Retained Earnings.', lines: REVS.map(function (n) { return { a: n, s: 'Dr', amt: bal[n] }; }).concat([{ a: 'Retained Earnings', s: 'Cr', amt: rev }]) },
      { label: 'Close 2', text: 'Close the expense accounts to Retained Earnings. List the expenses in the order shown in the trial balance.', lines: [{ a: 'Retained Earnings', s: 'Dr', amt: exp }].concat(EXPS.map(function (n) { return { a: n, s: 'Cr', amt: bal[n] }; })) },
      { label: 'Close 3', text: 'Close the Dividends account to Retained Earnings.', lines: [{ a: 'Retained Earnings', s: 'Dr', amt: bal['Dividends'] }, { a: 'Dividends', s: 'Cr', amt: bal['Dividends'] }] }
    ];
    var post = NAMES.filter(function (n) { var t = accountByName(n).t; return t !== 'REV' && t !== 'EXP' && t !== 'DIV' && n !== 'Unearned Revenue'; });
    post = C3.shuffle(R, post);
    var totD = 0; post.forEach(function (n) { var t = accountByName(n).t; if (L.DEBIT_NORMAL[t]) totD += bal[n]; });
    return { Y: Y, bal: bal, defName: defName, rev: rev, exp: exp, ni: ni, begRE: begRE, endRE: endRE, ca: ca, lt: lt, ta: ca + lt, tl: tl, te: te, clos: clos, post: post, totD: totD, postVal: function (n) { return n === 'Retained Earnings' ? endRE : bal[n]; } };
  }
  function renderGiven(D) {
    L.chartList(ACCTS);
    document.getElementById('chartList').insertAdjacentHTML('afterend', '<p>' + esc(C3.ACCT_NOTE) + '</p>');
    var rows = NAMES.filter(function (n) { return D.bal[n] && n !== 'Unearned Revenue'; }).map(function (n) { var t = accountByName(n).t, d = L.DEBIT_NORMAL[t]; return [n === 'Deferred Revenue' ? D.defName : n, d ? D.bal[n] : 0, d ? 0 : D.bal[n]]; });
    document.getElementById('givenBox').innerHTML = L.tbTable(rows, 'Adjusted trial balance at December 31 (Retained Earnings is the beginning balance)');
  }
  function step1(D) {
    return '<p>Prepare the three financial statements from the adjusted trial balance. Enter whole dollars.</p>' +
      L.amtTable('Income statement', [['Total revenues', 'f_rev'], ['Total expenses', 'f_exp'], ['Net income', 'f_ni', 1]], 'Income statement') +
      L.amtTable('Retained earnings and equity', [['Beginning retained earnings', 'f_bre'], ['Ending retained earnings (beginning, plus net income, minus dividends)', 'f_ere', 1]], 'Retained earnings') +
      L.amtTable('Classified balance sheet', [['Total current assets (cash, receivables, supplies, prepaid rent)', 'f_ca'], ['Equipment, net of accumulated depreciation', 'f_lt'], ['Total assets', 'f_ta', 1], ['Total liabilities', 'f_tl'], ['Total stockholders’ equity (common stock plus ending retained earnings)', 'f_te'], ['Total liabilities and stockholders’ equity', 'f_tle', 1]], 'Balance sheet');
  }
  function check1(D) {
    return H.tally([H.chk.amt('f_rev', D.rev), H.chk.amt('f_exp', D.exp), H.chk.amt('f_ni', D.ni), H.chk.amt('f_bre', D.begRE), H.chk.amt('f_ere', D.endRE), H.chk.amt('f_ca', D.ca), H.chk.amt('f_lt', D.lt), H.chk.amt('f_ta', D.ta), H.chk.amt('f_tl', D.tl), H.chk.amt('f_te', D.te), H.chk.amt('f_tle', D.tl + D.te)]);
  }
  function step2(D) {
    return '<p>Record the closing entries. List the debit lines first, then the credit lines. When two lines are on the same side, list them in the order given in the trial balance.</p>' + D.clos.map(function (t, i) { return L.compoundBlock('m' + i, t.label, t.text, ACCTS, t.lines); }).join('');
  }
  function check2(D) { var r = []; D.clos.forEach(function (t, i) { r = r.concat(L.checkCompound('m' + i, t.lines)); }); return H.tally(r); }
  function step3(D) {
    var rows = D.post.map(function (n, i) {
      var shown = n === 'Deferred Revenue' ? D.defName : n;
      return '<tr><th scope="row">' + esc(shown) + '</th><td>' + H.money('t' + i + '_d', shown + ' debit') + '</td><td>' + H.money('t' + i + '_c', shown + ' credit') + '</td></tr>';
    }).join('');
    return '<p>After closing, only permanent accounts remain. Prepare the post-closing trial balance. Retained Earnings is the ending balance you found in Step 1.</p><table class="tb entry"><caption class="sr-only">Post-closing trial balance</caption><thead><tr><th scope="col">Account</th><th scope="col" class="num">Debit</th><th scope="col" class="num">Credit</th></tr></thead><tbody>' + rows + '</tbody>' +
      '<tfoot><tr class="total"><th scope="row">Total</th><td>' + H.money('t_td', 'Total debits') + '</td><td>' + H.money('t_tc', 'Total credits') + '</td></tr></tfoot></table>';
  }
  function check3(D) {
    var r = [];
    D.post.forEach(function (n, i) { var t = accountByName(n).t, d = !!L.DEBIT_NORMAL[t], v = D.postVal(n); r = r.concat(H.chk.pair('t' + i + '_d', 't' + i + '_c', d ? v : 0, d ? 0 : v)); });
    r.push(H.chk.amt('t_td', D.totD), H.chk.amt('t_tc', D.totD));
    return H.tally(r);
  }
  HW.start({ page: 'hw4', compute: compute, renderGiven: renderGiven, steps: [
    { n: 1, pts: 8, short: 'Financial statements', render: step1, check: check1 },
    { n: 2, pts: 9, short: 'Closing entries', render: step2, check: check2 },
    { n: 3, pts: 8, short: 'Post-closing trial balance', render: step3, check: check3 }
  ] });
})();
