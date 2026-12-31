(function () {
  var H = HW, L = HL, esc = H.esc, fmt = H.fmt;
  var ACCTS = C5.sub(['Cash', 'Accounts Receivable', 'Allowance for Uncollectible Accounts', 'Allowance for Doubtful Accounts', 'Bad Debt Expense', 'Uncollectible Accounts Expense', 'Sales Revenue', 'Sales Returns']);
  /* each event row: [text, net income effect, total assets effect] */
  var EFFV = ['Increase', 'Decrease', 'No change'];
  function compute(R, Y) {
    var AR0 = R.step(60000, 140000, 5000), E = R.step(3000, 9000, 500), W = R.step(500, E - 1000, 250), RC = R.step(250, W, 250), cust = R.pick(['Hendersonville Medical Group', 'Cashiers Mountain Clinic', 'Franklin Home Care', 'Bryson Family Dental', 'Maggie Valley Pharmacy']);
    var ent = [
      { label: 'Entry 1', text: 'At December 31, ' + Y + ', management estimated that ' + fmt(E) + ' of the ' + fmt(AR0) + ' in accounts receivable will not be collected. The allowance had a zero balance before this entry.', lines: [{ a: 'Bad Debt Expense', s: 'Dr', amt: E }, { a: 'Allowance for Uncollectible Accounts', s: 'Cr', amt: E }] },
      { label: 'Entry 2', text: 'In February, the company learned that ' + cust + ' will never pay its ' + fmt(W) + ' account. The company wrote off the account.', lines: [{ a: 'Allowance for Uncollectible Accounts', s: 'Dr', amt: W }, { a: 'Accounts Receivable', s: 'Cr', amt: W }] },
      { label: 'Entry 3', text: 'In April, ' + cust + ' unexpectedly sent a check, so the company reinstated ' + fmt(RC) + ' of the account that it had written off. Record the reinstatement only.', lines: [{ a: 'Accounts Receivable', s: 'Dr', amt: RC }, { a: 'Allowance for Uncollectible Accounts', s: 'Cr', amt: RC }] },
      { label: 'Entry 4', text: 'The company collected the ' + fmt(RC) + ' in cash from ' + cust + '.', lines: [{ a: 'Cash', s: 'Dr', amt: RC }, { a: 'Accounts Receivable', s: 'Cr', amt: RC }] }
    ];
    var ev = C5.shuffle(R, [
      ['Adjusting entry that records the estimate of bad debts', 'Decrease', 'Decrease'],
      ['Writing off a specific account against the allowance', 'No change', 'No change'],
      ['Reinstating a written-off account (Dr Accounts Receivable, Cr Allowance)', 'No change', 'No change'],
      ['Collecting cash on the reinstated account', 'No change', 'No change'],
      ['Writing off an account under the direct write-off method', 'Decrease', 'Decrease'],
      ['Recording a credit sale at the selling price', 'Increase', 'Increase']
    ]);
    return { Y: Y, AR0: AR0, E: E, W: W, RC: RC, cust: cust, ent: ent, ev: ev, nrv0: AR0 - E, ar1: AR0 - W, al1: E - W, al2: E - W + RC };
  }
  function renderGiven(D) {
    L.chartList(ACCTS);
    document.getElementById('chartList').insertAdjacentHTML('afterend', '<p>' + esc(C5.ACCT_NOTE) + '</p>');
    document.getElementById('givenBox').innerHTML = '<p class="hint-gen">All of your figures appear in the steps below.</p>';
  }
  function step1(D) { return D.ent.map(function (t, i) { return L.withAnalysis(L.jeBlock('e' + i, t.label, t.text, ACCTS), 'e' + i, t.label); }).join(''); }
  function check1(D) { var r = []; D.ent.forEach(function (t, i) { r = r.concat(L.checkJe('e' + i, t.lines[0].a, t.lines[1].a, t.lines[0].amt), L.checkAnalysis('e' + i, ACCTS, t.lines)); }); return H.tally(r); }
  function step2(D) {
    return '<p>Accounts receivable was ' + fmt(D.AR0) + ' before Entry 1. Use Entries 1 to 4. Enter each amount in dollars. Enter 0 if there is no effect.</p>' +
      L.amtTable('Balances and effects under the allowance method', [['Net realizable value after Entry 1', 'k_nrv0'], ['Accounts receivable after the write-off in Entry 2', 'k_ar1'], ['Allowance balance after the write-off in Entry 2', 'k_al1'], ['Net realizable value after the write-off in Entry 2', 'k_nrv1'], ['Effect of the write-off on net income (enter 0 if none)', 'k_ni'], ['Bad debt expense under the direct write-off method when the account is written off', 'k_dw'], ['Allowance balance after the reinstatement in Entry 3', 'k_al2'], ['Allowance balance after the cash collection in Entry 4', 'k_al3', true]], 'Item');
  }
  function check2(D) { return H.tally([H.chk.amt('k_nrv0', D.nrv0), H.chk.amt('k_ar1', D.ar1), H.chk.amt('k_al1', D.al1), H.chk.amt('k_nrv1', D.nrv0), H.chk.amt0('k_ni', 0), H.chk.amt('k_dw', D.W), H.chk.amt('k_al2', D.al2), H.chk.amt('k_al3', D.al2)]); }
  function step3(D) {
    var rows = D.ev.map(function (e, i) {
      return '<tr><th scope="row">' + (i + 1) + '. ' + esc(e[0]) + '</th><td data-label="Effect on total assets">' + H.select('v' + i + '_a', 'Event ' + (i + 1) + ', effect on total assets', EFFV) + '</td><td data-label="Effect on net income">' + H.select('v' + i + '_n', 'Event ' + (i + 1) + ', effect on net income', EFFV) + '</td></tr>';
    }).join('');
    return '<p>Under the allowance method, choose the effect of each event on total assets and on net income in the period of the event.</p><table class="tb entry classify"><caption class="sr-only">Effects on total assets and net income</caption><thead><tr><th scope="col">Event</th><th scope="col">Total assets</th><th scope="col">Net income</th></tr></thead><tbody>' + rows + '</tbody></table>';
  }
  function check3(D) { var r = []; D.ev.forEach(function (e, i) { r.push(H.chk.sel('v' + i + '_a', e[2]), H.chk.sel('v' + i + '_n', e[1])); }); return H.tally(r); }
  HW.start({ page: 'hw2', compute: compute, renderGiven: renderGiven, steps: [
    { n: 1, pts: 10, short: 'Allowance method entries', render: step1, check: check1 },
    { n: 2, pts: 8, short: 'Balances and net realizable value', render: step2, check: check2 },
    { n: 3, pts: 7, short: 'Effects of events', render: step3, check: check3 }
  ] });
})();
