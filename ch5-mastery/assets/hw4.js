(function () {
  var H = HW, L = HL, esc = H.esc, fmt = H.fmt;
  var ACCTS = C5.sub(['Cash', 'Accounts Receivable', 'Notes Receivable', 'Interest Receivable', 'Interest Revenue', 'Sales Revenue', 'Bad Debt Expense']);
  var MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function compute(R, Y) {
    var F = R.step(12000, 40000, 4000), rate = R.pick([6, 9, 12]), startM = R.pick([9, 10]), term = R.pick([6, 9, 12].filter(function (t) { return startM + t > 12; }));
    /* issue date is the first of month index startM (0-based), maturity falls in the next year */
    var acc = 12 - startM;                       /* months from issue to Dec 31 */
    var intTot = F * rate * term / 1200, intAcc = F * rate * acc / 1200, intNext = intTot - intAcc;
    var issue = MON[startM] + ' 1, ' + Y, mat = MON[(startM + term) % 12] + ' 1, ' + (Y + 1);
    var F2 = R.step(3000, 9000, 1000), cust = R.pick(['Sylva Farm and Garden', 'Cullowhee Craft Brewing', 'Webster Hardware']);
    var ent = [
      { label: 'Entry 1', text: 'On ' + issue + ', the company loaned ' + fmt(F) + ' cash to a customer in exchange for a ' + term + '-month, ' + rate + '% note.', lines: [{ a: 'Notes Receivable', s: 'Dr', amt: F }, { a: 'Cash', s: 'Cr', amt: F }] },
      { label: 'Entry 2', text: 'On December 31, ' + Y + ', the company accrued interest on the note.', lines: [{ a: 'Interest Receivable', s: 'Dr', amt: intAcc }, { a: 'Interest Revenue', s: 'Cr', amt: intAcc }] },
      { label: 'Entry 3', text: 'On ' + mat + ', the customer paid the note and all of the interest. Record the collection.', lines: [{ a: 'Cash', s: 'Dr', amt: F + intTot }, { a: 'Notes Receivable', s: 'Cr', amt: F }, { a: 'Interest Receivable', s: 'Cr', amt: intAcc }, { a: 'Interest Revenue', s: 'Cr', amt: intNext }] },
      { label: 'Entry 4', text: cust + ' could not pay its ' + fmt(F2) + ' account on time. The company accepted a note receivable for the full balance of the account.', lines: [{ a: 'Notes Receivable', s: 'Dr', amt: F2 }, { a: 'Accounts Receivable', s: 'Cr', amt: F2 }] }
    ];
    var ar0 = R.step(40000, 65000, 5000), ar1 = ar0 + R.step(-5000, 10000, 5000), sales = R.step(300000, 450000, 50000);
    var avg = (ar0 + ar1) / 2, turn = sales / avg, days = 365 / turn;
    return { Y: Y, F: F, rate: rate, term: term, acc: acc, intTot: intTot, intAcc: intAcc, intNext: intNext, issue: issue, mat: mat, ent: ent, ar0: ar0, ar1: ar1, sales: sales, avg: avg, turn: turn, days: days };
  }
  function renderGiven(D) {
    L.chartList(ACCTS);
    document.getElementById('givenBox').innerHTML = '<p class="hint-gen">All of your figures appear in the steps below.</p>';
  }
  function step1(D) {
    return '<p>On ' + esc(D.issue) + ', the company loaned ' + fmt(D.F) + ' on a ' + D.term + '-month note at ' + D.rate + '% annual interest. The company\'s year ends December 31, ' + D.Y + '. Use interest = principal × annual rate × time in years. Enter each amount in dollars.</p>' +
      L.amtTable('Interest on the note', [['Number of months of interest earned by December 31 (a whole number)', 'n_mo', false, 1], ['Total interest over the term of the note', 'n_tot'], ['Interest revenue accrued at December 31, ' + D.Y, 'n_acc'], ['Interest revenue earned in ' + (D.Y + 1) + ' before collection', 'n_next'], ['Total cash collected at maturity', 'n_cash', true]], 'Item');
  }
  function check1(D) { return H.tally([H.chk.amt('n_mo', D.acc), H.chk.amt('n_tot', D.intTot), H.chk.amt('n_acc', D.intAcc), H.chk.amt('n_next', D.intNext), H.chk.amt('n_cash', D.F + D.intTot)]); }
  function jeHtml(t, i) { var p = 'e' + i; return L.withAnalysis(t.lines.length === 2 ? L.jeBlock(p, t.label, t.text, ACCTS) : L.compoundBlock(p, t.label, t.text, ACCTS, t.lines), p, t.label); }
  function step2(D) { return D.ent.map(jeHtml).join(''); }
  function check2(D) { var r = []; D.ent.forEach(function (t, i) { var p = 'e' + i; r = r.concat(t.lines.length === 2 ? L.checkJe(p, t.lines[0].a, t.lines[1].a, t.lines[0].amt) : L.checkCompound(p, t.lines), L.checkAnalysis(p, ACCTS, t.lines)); }); return H.tally(r); }
  function step3(D) {
    return '<p>During ' + D.Y + ', net credit sales were ' + fmt(D.sales) + '. Net accounts receivable was ' + fmt(D.ar0) + ' at the beginning of the year and ' + fmt(D.ar1) + ' at the end of the year. Enter ratios rounded to one decimal place.</p>' +
      L.amtTable('Receivables turnover and average collection period', [['Average net accounts receivable', 'r_avg'], ['Receivables turnover (times per year)', 'r_turn', false, 1], ['Average collection period (days)', 'r_days', true, 1]], 'Item') +
      '<table class="tb entry narrow"><caption class="sr-only">Interpretation</caption><tbody><tr><th scope="row">If next year\'s turnover rises, the average collection period will…</th><td>' + H.select('r_dir', 'If turnover rises, the collection period will', ['Increase', 'Decrease', 'Stay the same']) + '</td></tr></tbody></table>';
  }
  function check3(D) { return H.tally([H.chk.amt('r_avg', D.avg), H.chk.dec('r_turn', D.turn, 0.06), H.chk.dec('r_days', D.days, 1.1), H.chk.sel('r_dir', 'Decrease')]); }
  HW.start({ page: 'hw4', compute: compute, renderGiven: renderGiven, steps: [
    { n: 1, pts: 7, short: 'Interest on a note', render: step1, check: check1 },
    { n: 2, pts: 12, short: 'Notes receivable entries', render: step2, check: check2 },
    { n: 3, pts: 6, short: 'Turnover and collection period', render: step3, check: check3 }
  ] });
})();
