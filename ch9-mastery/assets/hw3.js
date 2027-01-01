(function () {
  var H = HW, L = HL, esc = H.esc, fmt = H.fmt;
  var ACCTS = C9.sub(['Cash', 'Lease Asset', 'Lease Payable', 'Bonds Payable', 'Common Stock', 'Interest Expense']);
  var EFFD = ['Increase', 'Decrease', 'No change'];
  var TX = [['The company issues bonds for cash.', 'Increase'], ['The company issues common stock for cash.', 'Decrease'], ['The company repays a loan with cash.', 'Decrease'], ['The company signs a lease for equipment.', 'Increase'], ['The company borrows cash with an installment note.', 'Increase'], ['The company earns net income and keeps all of it.', 'Decrease'], ['The company pays a cash dividend to stockholders.', 'Increase']];
  function r2(x) { return Math.round(x * 100) / 100; }
  function pct(x) { return (Math.round(x * 1000) / 10) + '%'; }
  function company(R, lo, hi) { var E, Lb, r; do { E = R.step(100, 900, 50); Lb = R.step(100, 2400, 50); r = Lb / E; } while (!(r >= lo && r <= hi)); return { E: E, L: Lb, A: E + Lb, r: r2(Lb / E) }; }
  function compute(R, Y) {
    var x = company(R, 0.6, 1.5), y = company(R, 1.9, 3.5), flip = R.ri(0, 1);
    var A = flip ? y : x, B = flip ? x : y;
    var hi = A.r > B.r ? 'Company A' : 'Company B';
    var tx = C9.shuffle(R, TX).slice(0, 5);
    var E0 = R.step(100, 400, 50), L0 = R.step(100, 400, 50), P = R.step(50, 300, 50), r0 = r2(L0 / E0), r1 = r2((L0 + P) / E0), M = r1 + 0.2 > 0 ? 0 : 0;
    // covenant max: choose either just above or just below the new ratio
    var viol = R.ri(0, 1), cov = viol ? Math.max(0.1, Math.floor((r1 - 0.15) * 20) / 20) : Math.ceil((r1 + 0.15) * 20) / 20;
    if (viol && !(r1 > cov)) cov = r1 - 0.2;
    cov = r2(cov);
    var l0 = { label: 'Entry 1', text: 'The company signs a lease for equipment. The present value of the lease payments is ' + fmt(P * 1000) + '. Record the lease.', lines: [{ a: 'Lease Asset', s: 'Dr', amt: P * 1000 }, { a: 'Lease Payable', s: 'Cr', amt: P * 1000 }] };
    // step 3
    var N = R.step(2000000, 6000000, 500000), Ob = Math.round(N * R.pick([0.12, 0.14, 0.16, 0.18])), ri = R.pick([0.05, 0.06, 0.07]), t = R.pick([0.2, 0.25]), I = Math.round(N * ri), NIn = Math.round((Ob - I) * (1 - t)), NIs = Math.round(Ob * (1 - t));
    var TA1 = R.step(8, 16, 1) * 1000000, TA2 = TA1 + R.step(1, 3, 1) * 500000, ROA = R.pick([0.04, 0.06, 0.08, 0.1]), NI3 = Math.round((TA1 + TA2) / 2 * ROA), bR = R.pick([0.03, 0.05, 0.07, 0.09]);
    var avg = (TA1 + TA2) / 2, roa = Math.round(NI3 / avg * 1000) / 10;
    var beats = (NI3 / avg) > bR ? 'Yes' : 'No';
    return { Y: Y, A: A, B: B, hi: hi, tx: tx, E0: E0, L0: L0, P: P, r0: r0, r1: r1, cov: cov, viol: r1 > cov ? 'Violates the limit' : 'Within the limit', l0: l0, N: N, Ob: Ob, ri: ri, t: t, I: I, NIn: NIn, NIs: NIs, TA1: TA1, TA2: TA2, NI3: NI3, bR: bR, avg: avg, roa: roa, beats: beats, pct: pct };
  }
  function renderGiven(D) { L.chartList(ACCTS); document.getElementById('givenBox').innerHTML = '<p class="hint-gen">All of your figures appear in the steps below.</p>'; }
  function step1(D) {
    var row = function (n, c) { return '<tr><th scope="row">' + n + '</th><td class="num">' + fmt(c.L * 1000) + '</td><td class="num">' + fmt(c.E * 1000) + '</td></tr>'; };
    return '<p>Cullowhee Craft Distillers is comparing its balance sheet with a competitor. Amounts are in thousands of dollars. Round each ratio to two decimal places.</p>' +
      '<table class="tb"><caption>Selected balance sheet data (in dollars)</caption><thead><tr><th scope="col">Company</th><th scope="col" class="num">Total liabilities</th><th scope="col" class="num">Stockholders\u2019 equity</th></tr></thead><tbody>' + row('Company A', D.A) + row('Company B', D.B) + '</tbody></table>' +
      L.amtTable('Debt to equity', [['Company A: total assets', 'a0'], ['Company B: total assets', 'a1']], 'Item') +
      '<table class="tb entry narrow"><caption class="sr-only">Debt to equity ratios</caption><thead><tr><th scope="col">Item</th><th scope="col" class="num">Ratio</th></tr></thead><tbody><tr><th scope="row">Company A: debt to equity ratio</th><td>' + H.plain('r0', 'Company A debt to equity ratio') + '</td></tr><tr><th scope="row">Company B: debt to equity ratio</th><td>' + H.plain('r1', 'Company B debt to equity ratio') + '</td></tr></tbody></table>' +
      '<table class="tb entry classify"><caption class="sr-only">Leverage and risk</caption><thead><tr><th scope="col">Question</th><th scope="col">Answer</th></tr></thead><tbody><tr><th scope="row">Which company has higher leverage and higher solvency risk?</th><td data-label="Answer">' + H.select('s0', 'Company with higher leverage', ['Company A', 'Company B']) + '</td></tr><tr><th scope="row">A higher debt to equity ratio means the company is financed more by</th><td data-label="Answer">' + H.select('s1', 'Higher ratio means financed by', ['Liabilities', 'Stockholders\u2019 equity']) + '</td></tr></tbody></table>';
  }
  function check1(D) { return H.tally([H.chk.amt('a0', D.A.A * 1000), H.chk.amt('a1', D.B.A * 1000), H.chk.dec('r0', D.A.r), H.chk.dec('r1', D.B.r), H.chk.sel('s0', D.hi), H.chk.sel('s1', 'Liabilities')]); }
  function step2(D) {
    var rows = D.tx.map(function (c, i) { return '<tr><th scope="row">' + esc(c[0]) + '</th><td data-label="Effect on ratio">' + H.select('x' + i, 'Transaction ' + (i + 1) + ', effect on the debt to equity ratio', EFFD) + '</td></tr>'; }).join('');
    return '<p>Select the effect of each transaction on the debt to equity ratio. Assume the ratio starts above zero.</p>' +
      '<table class="tb entry classify"><caption class="sr-only">Effects on the debt to equity ratio</caption><thead><tr><th scope="col">Transaction</th><th scope="col">Effect on the ratio</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<p>Now suppose a company has total liabilities of ' + fmt(D.L0 * 1000) + ' and stockholders\u2019 equity of ' + fmt(D.E0 * 1000) + '. Its bond agreement says the debt to equity ratio cannot be more than ' + D.cov.toFixed(2) + '.</p>' +
      L.withAnalysis(L.jeBlock('l0', D.l0.label, D.l0.text, ACCTS), 'l0', D.l0.label) +
      L.amtTable('After the lease', [['Total liabilities after the lease', 'b0']], 'Item') +
      '<table class="tb entry narrow"><caption class="sr-only">Ratios</caption><thead><tr><th scope="col">Item</th><th scope="col" class="num">Ratio</th></tr></thead><tbody><tr><th scope="row">Debt to equity ratio before the lease</th><td>' + H.plain('b1', 'Ratio before the lease') + '</td></tr><tr><th scope="row">Debt to equity ratio after the lease</th><td>' + H.plain('b2', 'Ratio after the lease') + '</td></tr></tbody></table>' +
      '<table class="tb entry classify"><caption class="sr-only">Covenant</caption><thead><tr><th scope="col">Question</th><th scope="col">Answer</th></tr></thead><tbody><tr><th scope="row">After the lease, the company</th><td data-label="Answer">' + H.select('b3', 'Covenant result', ['Violates the limit', 'Within the limit']) + '</td></tr></tbody></table>';
  }
  function check2(D) { return H.tally(D.tx.map(function (c, i) { return H.chk.sel('x' + i, c[1]); }).concat(L.checkJe('l0', 'Lease Asset', 'Lease Payable', D.P * 1000), L.checkAnalysis('l0', ACCTS, D.l0.lines), [H.chk.amt('b0', (D.L0 + D.P) * 1000), H.chk.dec('b1', D.r0), H.chk.dec('b2', D.r1), H.chk.sel('b3', D.viol)])); }
  function step3(D) {
    return '<p>Cullowhee Craft Distillers needs ' + fmt(D.N) + ' for a new distillery. It earns ' + fmt(D.Ob) + ' of income before interest and income taxes in either case. The income tax rate is ' + D.pct(D.t) + '. Option A is to borrow the money at ' + D.pct(D.ri) + ' interest. Option B is to sell stock instead, which has no interest.</p>' +
      L.amtTable('Net income', [['Interest expense with Option A (borrowing)', 'c0'], ['Net income with Option A (borrowing)', 'c1'], ['Net income with Option B (stock)', 'c2']], 'Item') +
      '<table class="tb entry classify"><caption class="sr-only">Debt versus stock</caption><thead><tr><th scope="col">Question</th><th scope="col">Answer</th></tr></thead><tbody><tr><th scope="row">Which option gives the higher net income before dividends?</th><td data-label="Answer">' + H.select('c3', 'Option with higher net income', ['Option A (borrowing)', 'Option B (stock)']) + '</td></tr></tbody></table>' +
      '<p>A different company reports net income of ' + fmt(D.NI3) + '. Its total assets were ' + fmt(D.TA1) + ' at the beginning of the year and ' + fmt(D.TA2) + ' at the end of the year. It borrows at ' + D.pct(D.bR) + '. Round the return on assets to one decimal place of a percent.</p>' +
      L.amtTable('Return on assets', [['Average total assets', 'd0']], 'Item') +
      '<table class="tb entry narrow"><caption class="sr-only">Return on assets</caption><thead><tr><th scope="col">Item</th><th scope="col" class="num">Percent</th></tr></thead><tbody><tr><th scope="row">Return on assets (percent)</th><td>' + H.plain('d1', 'Return on assets percent') + '</td></tr></tbody></table>' +
      '<table class="tb entry classify"><caption class="sr-only">Leverage</caption><thead><tr><th scope="col">Question</th><th scope="col">Answer</th></tr></thead><tbody><tr><th scope="row">Is the return on assets higher than the borrowing rate?</th><td data-label="Answer">' + H.select('d2', 'ROA higher than borrowing rate', ['Yes', 'No']) + '</td></tr><tr><th scope="row">If the company borrows more, its return to stockholders</th><td data-label="Answer">' + H.select('d3', 'Effect of borrowing more', ['Increases', 'Decreases', 'Does not change']) + '</td></tr></tbody></table>';
  }
  function check3(D) { return H.tally([H.chk.amt('c0', D.I), H.chk.amt('c1', D.NIn), H.chk.amt('c2', D.NIs), H.chk.sel('c3', 'Option B (stock)'), H.chk.amt('d0', D.avg), H.chk.dec('d1', D.roa, 0.06), H.chk.sel('d2', D.beats), H.chk.sel('d3', D.beats === 'Yes' ? 'Increases' : 'Decreases')]); }
  HW.start({ page: 'hw3', compute: compute, renderGiven: renderGiven, steps: [
    { n: 1, pts: 10, short: 'Debt to equity ratio', render: step1, check: check1 },
    { n: 2, pts: 10, short: 'What changes the ratio', render: step2, check: check2 },
    { n: 3, pts: 10, short: 'Debt, stock, and leverage', render: step3, check: check3 }
  ] });
})();
