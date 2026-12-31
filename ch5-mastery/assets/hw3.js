(function () {
  var H = HW, L = HL, esc = H.esc, fmt = H.fmt;
  var ACCTS = C5.sub(['Cash', 'Accounts Receivable', 'Allowance for Uncollectible Accounts', 'Allowance for Doubtful Accounts', 'Bad Debt Expense', 'Uncollectible Accounts Expense', 'Sales Revenue']);
  var BK = ['Current (not yet due)', '1 to 30 days past due', '31 to 60 days past due', 'Over 60 days past due'];
  function compute(R, Y) {
    var rates = [R.pick([1, 2]), R.pick([4, 5, 6]), R.pick([10, 15]), R.pick([25, 30, 40])];
    var bal = [R.step(60000, 120000, 5000), R.step(20000, 40000, 5000), R.step(10000, 20000, 2500), R.step(5000, 10000, 2500)];
    var est = bal.map(function (b, i) { return b * rates[i] / 100; }), target = est.reduce(function (a, b) { return a + b; }, 0);
    var AR = bal.reduce(function (a, b) { return a + b; }, 0);
    var debitCase = R.ri(0, 1) === 1, B0 = R.step(2000, 4000, 500), W;
    var cs = R.step(300000, 700000, 50000), pct = R.pick([1, 2]);
    W = debitCase ? B0 + R.step(500, 2000, 500) : R.step(500, B0 - 500, 250);
    var pre = B0 - W;                  /* signed: positive = credit balance */
    var adjAging = target - pre, adjSales = cs * pct / 100;
    var cust = R.pick(['Highlands Hardware', 'Waynesville Floral Design', 'Dillsboro Auto Parts', 'Cherokee Craft Supply']);
    var ent = [
      { label: 'Entry 1', text: 'During ' + Y + ', the company wrote off ' + fmt(W) + ' owed by ' + cust + ' as uncollectible. The allowance had a ' + fmt(B0) + ' credit balance at the beginning of the year.', lines: [{ a: 'Allowance for Uncollectible Accounts', s: 'Dr', amt: W }, { a: 'Accounts Receivable', s: 'Cr', amt: W }] },
      { label: 'Entry 2', text: 'Record the year-end adjusting entry if the company uses the aging method and the aging schedule in Step 1.', lines: [{ a: 'Bad Debt Expense', s: 'Dr', amt: adjAging }, { a: 'Allowance for Uncollectible Accounts', s: 'Cr', amt: adjAging }] },
      { label: 'Entry 3', text: 'Instead, record the year-end adjusting entry if the company uses the percentage-of-credit-sales method. Bad debts are estimated at ' + pct + '% of ' + fmt(cs) + ' of credit sales.', lines: [{ a: 'Bad Debt Expense', s: 'Dr', amt: adjSales }, { a: 'Allowance for Uncollectible Accounts', s: 'Cr', amt: adjSales }] }
    ];
    var endSales = pre + adjSales;
    return { Y: Y, rates: rates, bal: bal, est: est, target: target, AR: AR, B0: B0, W: W, pre: pre, debitCase: debitCase, cs: cs, pct: pct, adjAging: adjAging, adjSales: adjSales, ent: ent, endSales: endSales, nrvA: AR - target, nrvS: AR - endSales };
  }
  function renderGiven(D) {
    L.chartList(ACCTS);
    document.getElementById('chartList').insertAdjacentHTML('afterend', '<p>' + esc(C5.ACCT_NOTE) + '</p>');
    document.getElementById('givenBox').innerHTML = '<p class="hint-gen">All of your figures appear in the steps below.</p>';
  }
  function step1(D) {
    var rows = BK.map(function (b, i) { return '<tr><th scope="row">' + esc(b) + '</th><td class="num">' + fmt(D.bal[i]) + '</td><td class="num">' + D.rates[i] + '%</td><td>' + H.money('a' + i, b + ', estimated uncollectible') + '</td></tr>'; }).join('');
    return '<p>At December 31, ' + D.Y + ', the company aged its receivables. The allowance began the year with a ' + fmt(D.B0) + ' credit balance, and ' + fmt(D.W) + ' of accounts were written off during the year (Entry 1 in Step 2).</p>' +
      '<table class="tb entry"><caption>Aging schedule</caption><thead><tr><th scope="col">Age of receivable</th><th scope="col" class="num">Balance</th><th scope="col" class="num">Estimated uncollectible rate</th><th scope="col" class="num">Estimated uncollectible</th></tr></thead><tbody>' + rows + '</tbody><tfoot><tr class="total"><th scope="row">Total</th><td class="num">' + fmt(D.AR) + '</td><td></td><td>' + H.money('a_tot', 'Total estimated uncollectible') + '</td></tr></tfoot></table>' +
      '<h3>The adjustment</h3><table class="tb entry narrow"><caption class="sr-only">Allowance balance before adjustment and the required adjustment</caption><thead><tr><th scope="col">Item</th><th scope="col" class="num">Answer</th></tr></thead><tbody>' +
      '<tr><th scope="row">Allowance balance before adjusting: amount</th><td>' + H.money('p_amt', 'Allowance balance before adjusting, amount') + '</td></tr>' +
      '<tr><th scope="row">Allowance balance before adjusting: side</th><td>' + H.select('p_side', 'Allowance balance before adjusting, debit or credit', ['Debit', 'Credit']) + '</td></tr>' +
      '<tr class="total"><th scope="row">Bad debt expense to record under the aging method</th><td>' + H.money('p_adj', 'Bad debt expense under the aging method') + '</td></tr></tbody></table>';
  }
  function check1(D) {
    var r = []; D.est.forEach(function (e, i) { r.push(H.chk.amt('a' + i, e)); });
    r.push(H.chk.amt('a_tot', D.target), H.chk.amt('p_amt', Math.abs(D.pre)), H.chk.sel('p_side', D.pre >= 0 ? 'Credit' : 'Debit'), H.chk.amt('p_adj', D.adjAging));
    return H.tally(r);
  }
  function step2(D) { return D.ent.map(function (t, i) { return L.withAnalysis(L.jeBlock('e' + i, t.label, t.text, ACCTS), 'e' + i, t.label); }).join(''); }
  function check2(D) { var r = []; D.ent.forEach(function (t, i) { r = r.concat(L.checkJe('e' + i, t.lines[0].a, t.lines[1].a, t.lines[0].amt), L.checkAnalysis('e' + i, ACCTS, t.lines)); }); return H.tally(r); }
  function step3(D) {
    return '<p>Accounts receivable at year-end is ' + fmt(D.AR) + '. Complete the partial balance sheet amounts under each method. Enter each amount in dollars.</p>' +
      L.amtTable('Partial balance sheet amounts', [['Aging method: ending allowance balance', 'b_alA'], ['Aging method: net realizable value of receivables', 'b_nrvA'], ['Percentage of credit sales: ending allowance balance', 'b_alS'], ['Percentage of credit sales: net realizable value of receivables', 'b_nrvS'], ['Difference between the two methods in bad debt expense (enter a positive amount)', 'b_diff']], 'Item') +
      '<table class="tb entry narrow"><caption class="sr-only">Which method reports more bad debt expense</caption><tbody><tr><th scope="row">Which method reports the higher bad debt expense?</th><td>' + H.select('b_hi', 'Which method reports the higher bad debt expense', ['Aging method', 'Percentage of credit sales', 'They are equal']) + '</td></tr></tbody></table>';
  }
  function check3(D) {
    var diff = Math.abs(D.adjAging - D.adjSales), hi = D.adjAging > D.adjSales ? 'Aging method' : D.adjAging < D.adjSales ? 'Percentage of credit sales' : 'They are equal';
    return H.tally([H.chk.amt('b_alA', D.target), H.chk.amt('b_nrvA', D.nrvA), H.chk.amt('b_alS', D.endSales), H.chk.amt('b_nrvS', D.nrvS), H.chk.amt('b_diff', diff), H.chk.sel('b_hi', hi)]);
  }
  HW.start({ page: 'hw3', compute: compute, renderGiven: renderGiven, steps: [
    { n: 1, pts: 9, short: 'Aging schedule and adjustment', render: step1, check: check1 },
    { n: 2, pts: 10, short: 'Write-off and adjusting entries', render: step2, check: check2 },
    { n: 3, pts: 6, short: 'Balance sheet comparison', render: step3, check: check3 }
  ] });
})();
