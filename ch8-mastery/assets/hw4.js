(function () {
  var H = HW, L = HL, esc = H.esc, fmt = H.fmt;
  var ACCTS = C8.sub(['Cash', 'Warranty Expense', 'Warranty Liability', 'Loss on Lawsuit', 'Contingent Liability', 'Accounts Payable', 'Notes Payable', 'Sales Revenue']);
  var TREAT = ['Record a liability and a loss', 'Disclose in a note only', 'Neither record nor disclose'];
  var EFF = ['Increase', 'Decrease', 'No change'];
  var TXN = [['Provide services to customers on account.', 'Increase', 'Increase'], ['Purchase inventory with cash.', 'No change', 'Decrease'], ['Borrow cash by signing a long-term note payable.', 'Increase', 'Increase'], ['Pay this month\u2019s rent in cash.', 'Decrease', 'Decrease'], ['Collect cash from customers on account.', 'No change', 'No change'], ['Accrue salaries that employees earned but the company has not paid.', 'Decrease', 'Decrease']];
  function ratios(c) { var ca = c.cash + c.inv + c.ar + c.invy + c.oth, cl = c.dbt + c.ap + c.dr + c.ol, q = c.cash + c.inv + c.ar; return { ca: ca, cl: cl, wc: ca - cl, cr: ca / cl, qr: q / cl, q: q }; }
  function company(R, n) { return { n: n, cash: R.step(200, 900, 50), inv: R.step(100, 900, 50), ar: R.step(300, 1200, 50), invy: R.step(300, 1500, 50), oth: R.step(100, 600, 50), dbt: R.step(300, 1200, 50), ap: R.step(500, 1800, 50), dr: R.step(500, 2000, 50), ol: R.step(200, 900, 50) }; }
  function compute(R, Y) {
    var X = R.step(300000, 900000, 50000), Lo = R.step(200000, 500000, 50000), Hi = Lo + R.step(100000, 300000, 50000), Z = R.step(100000, 600000, 50000), V = R.step(100000, 500000, 50000);
    var sc = C8.shuffle(R, [
      ['A customer sued the company, and the company\u2019s lawyers believe a loss is probable. The best estimate of the loss is ' + fmt(X) + '.', 0],
      ['A product recall is probable. The cost is estimated at between ' + fmt(Lo) + ' and ' + fmt(Hi) + ', and no amount in the range is a better estimate than any other.', 0],
      ['A state agency may fine the company for a violation. A fine is reasonably possible and would be about ' + fmt(Z) + '.', 1],
      ['A competitor sued the company. The likelihood of a loss is remote. The claim is for ' + fmt(V) + '.', 2],
      ['A loss from a pending lawsuit is probable, but the company cannot reasonably estimate the amount.', 1]]);
    var e0 = { label: 'Entry 1', text: 'Record the contingent liability for the lawsuit with the best estimate of ' + fmt(X) + ' at year-end.', lines: [{ a: 'Loss on Lawsuit', s: 'Dr', amt: X }, { a: 'Contingent Liability', s: 'Cr', amt: X }] };
    // step 2 warranties
    var S = R.step(400000, 1200000, 100000), w = R.pick([0.02, 0.03, 0.04]), est = Math.round(S * w), cl = Math.round(est * R.pick([0.2, 0.25, 0.3, 0.4])), n = R.step(100, 400, 50), kk = R.step(40, 120, 10), c1 = R.ri(4, 9), c2 = R.ri(4, 12);
    var w0 = { label: 'Entry 2', text: 'The company sold products during the year with a one-year warranty. Record the estimate of warranty costs for the sales of ' + fmt(S) + '. Management expects warranty costs of ' + (Math.round(w * 1000) / 10) + '% of sales.', lines: [{ a: 'Warranty Expense', s: 'Dr', amt: est }, { a: 'Warranty Liability', s: 'Cr', amt: est }] };
    var w1 = { label: 'Entry 3', text: 'Next year, customers made warranty claims, and the company paid ' + fmt(cl) + ' in cash to repair the products.', lines: [{ a: 'Warranty Liability', s: 'Dr', amt: cl }, { a: 'Cash', s: 'Cr', amt: cl }] };
    // step 3 liquidity
    var A, B, ra, rb, tries = 0;
    do { A = company(R, 'Cullowhee Canoe Supply'); B = company(R, 'Smoky Mountain Marine'); ra = ratios(A); rb = ratios(B); tries++; }
    while (tries < 400 && !(ra.cr > 1.05 && ra.cr < 1.8 && rb.cr > 0.4 && rb.cr < 1.6 && Math.abs(ra.cr - rb.cr) > 0.05 && Math.abs(ra.qr - rb.qr) > 0.05 && ra.qr < ra.cr && rb.qr < rb.cr && ra.wc !== rb.wc));
    var CA = R.step(1500000, 3000000, 100000), CL = CA + R.step(200000, 600000, 100000), P = R.step(200000, 600000, 100000);
    var tx = C8.shuffle(R, TXN).slice(0, 3);
    return { Y: Y, sc: sc, X: X, Lo: Lo, Hi: Hi, Z: Z, V: V, e0: e0, S: S, w: w, est: est, cl: cl, n: n, kk: kk, c1: c1, c2: c2, w0: w0, w1: w1, A: A, B: B, ra: ra, rb: rb, CA: CA, CL: CL, P: P, tx: tx, rev: (CA + P) / (CL + P), r0: CA / CL };
  }
  function renderGiven(D) { L.chartList(ACCTS); document.getElementById('givenBox').innerHTML = '<p class="hint-gen">All of your figures appear in the steps below.</p>'; }
  function step1(D) {
    var r = D.sc.map(function (c, i) { return '<tr><th scope="row">' + esc(c[0]) + '</th><td data-label="Treatment">' + H.select('t' + i, 'Situation ' + (i + 1) + ', treatment', TREAT) + '</td></tr>'; }).join('');
    return '<p>Hendersonville Marine Supply has five possible losses at year-end. Decide how the company treats each situation under U.S. GAAP.</p><table class="tb entry classify"><caption class="sr-only">Contingencies</caption><thead><tr><th scope="col">Situation</th><th scope="col">Treatment</th></tr></thead><tbody>' + r + '</tbody></table>' +
      L.amtTable('Amounts', [['Liability recorded for the product recall', 'b0'], ['Total liabilities the company records for all five situations', 'b1', true]], 'Item') +
      L.withAnalysis(L.jeBlock('e0', D.e0.label, D.e0.text, ACCTS), 'e0', D.e0.label);
  }
  function check1(D) { return H.tally(D.sc.map(function (c, i) { return H.chk.sel('t' + i, TREAT[c[1]]); }).concat([H.chk.amt('b0', D.Lo), H.chk.amt('b1', D.X + D.Lo)], L.checkJe('e0', 'Loss on Lawsuit', 'Contingent Liability', D.X), L.checkAnalysis('e0', ACCTS, D.e0.lines))); }
  function step2(D) {
    return '<p>Hendersonville Marine Supply gives a one-year warranty on its products. Record the estimate and the later claims, then answer the questions.</p>' +
      L.withAnalysis(L.jeBlock('w0', D.w0.label, D.w0.text, ACCTS), 'w0', D.w0.label) +
      L.withAnalysis(L.jeBlock('w1', D.w1.label, D.w1.text, ACCTS), 'w1', D.w1.label) +
      L.amtTable('Warranty amounts', [['Balance in Warranty Liability after the claims', 'm0'], ['Warranty expense recorded when the claims are paid', 'm1']], 'Item') +
      '<table class="tb entry classify"><caption class="sr-only">Period of the warranty expense</caption><thead><tr><th scope="col">Question</th><th scope="col">Answer</th></tr></thead><tbody><tr><th scope="row">In which year does the company report the warranty expense?</th><td data-label="Answer">' + H.select('y0', 'Year of the warranty expense', ['In the year of the sales', 'In the year the claims are paid']) + '</td></tr></tbody></table>' +
      '<p>Another company sold ' + D.n + ' appliances this year with a one-year warranty. By year-end, the company had repaired ' + D.c1 + ' of the appliances at ' + fmt(D.kk) + ' each. Management estimates that ' + D.c2 + ' more appliances will need repair next year at ' + fmt(D.kk) + ' each.</p>' +
      L.amtTable('Warranty liability at year-end', [['Warranty liability to report at year-end', 'n0']], 'Item');
  }
  function check2(D) { return H.tally(L.checkJe('w0', 'Warranty Expense', 'Warranty Liability', D.est).concat(L.checkAnalysis('w0', ACCTS, D.w0.lines), L.checkJe('w1', 'Warranty Liability', 'Cash', D.cl), L.checkAnalysis('w1', ACCTS, D.w1.lines), [H.chk.amt('m0', D.est - D.cl), H.chk.amt0('m1', 0), H.chk.sel('y0', 'In the year of the sales'), H.chk.amt('n0', D.c2 * D.kk)])); }
  function cTable(c) {
    function r(a, v, tot) { return '<tr' + (tot ? ' class="total"' : '') + '><th scope="row">' + a + '</th><td class="num" data-label="' + esc(c.n) + '">' + fmt(v) + '</td></tr>'; }
    var q = ratios(c);
    return '<table class="tb entry narrow"><caption>' + esc(c.n) + ' ($ in thousands)</caption><thead><tr><th scope="col">Item</th><th scope="col" class="num">Amount</th></tr></thead><tbody>' + r('Cash and cash equivalents', c.cash) + r('Current investments', c.inv) + r('Net receivables', c.ar) + r('Inventory', c.invy) + r('Other current assets', c.oth) + r('Total current assets', q.ca, true) + r('Current debt', c.dbt) + r('Accounts payable', c.ap) + r('Deferred revenue', c.dr) + r('Other current liabilities', c.ol) + r('Total current liabilities', q.cl, true) + '</tbody></table>';
  }
  function step3(D) {
    var tr = D.tx.map(function (t, i) { return '<tr><th scope="row">' + esc(t[0]) + '</th><td data-label="Current ratio">' + H.select('xc' + i, t[0] + ' effect on the current ratio', EFF) + '</td><td data-label="Acid-test ratio">' + H.select('xq' + i, t[0] + ' effect on the acid-test ratio', EFF) + '</td></tr>'; }).join('');
    return '<p>Compare the liquidity of two companies. Enter ratios rounded to two decimal places, for example 0.83. Working capital is in thousands of dollars.</p>' + cTable(D.A) + cTable(D.B) +
      L.amtTable('Working capital and ratios', [['Working capital, ' + D.A.n, 'l0'], ['Current ratio, ' + D.A.n, 'l1', false, true], ['Acid-test ratio, ' + D.A.n, 'l2', false, true], ['Current ratio, ' + D.B.n, 'l3', false, true], ['Acid-test ratio, ' + D.B.n, 'l4', false, true]], 'Item') +
      '<table class="tb entry classify"><caption class="sr-only">More liquid company</caption><thead><tr><th scope="col">Question</th><th scope="col">Answer</th></tr></thead><tbody><tr><th scope="row">Which company has the higher acid-test ratio?</th><td data-label="Answer">' + H.select('lw', 'Company with the higher acid-test ratio', [D.A.n, D.B.n]) + '</td></tr></tbody></table>' +
      '<p><strong>Effects of transactions.</strong> For each transaction, select the effect on each ratio.</p><table class="tb entry classify"><caption class="sr-only">Effects on liquidity ratios</caption><thead><tr><th scope="col">Transaction</th><th scope="col">Current ratio</th><th scope="col">Acid-test ratio</th></tr></thead><tbody>' + tr + '</tbody></table>' +
      '<p><strong>Debt covenant.</strong> A company has current assets of ' + fmt(D.CA) + ' and current liabilities of ' + fmt(D.CL) + '. Its loan agreement requires a higher current ratio. Before year-end, management buys ' + fmt(D.P) + ' of inventory on credit.</p>' +
      L.amtTable('Current ratio after the purchase', [['Current ratio before the purchase', 'v0', false, true], ['Current ratio after the purchase', 'v1', false, true]], 'Item') +
      '<table class="tb entry classify"><caption class="sr-only">Effect of the purchase</caption><thead><tr><th scope="col">Question</th><th scope="col">Answer</th></tr></thead><tbody><tr><th scope="row">How does the purchase on credit change the current ratio?</th><td data-label="Answer">' + H.select('v2', 'Effect of the purchase on the current ratio', EFF) + '</td></tr></tbody></table>';
  }
  function check3(D) {
    var r = [H.chk.amt('l0', D.ra.wc), H.chk.dec('l1', D.ra.cr, 0.006), H.chk.dec('l2', D.ra.qr, 0.006), H.chk.dec('l3', D.rb.cr, 0.006), H.chk.dec('l4', D.rb.qr, 0.006), H.chk.sel('lw', D.ra.qr > D.rb.qr ? D.A.n : D.B.n)];
    D.tx.forEach(function (t, i) { r.push(H.chk.sel('xc' + i, t[1]), H.chk.sel('xq' + i, t[2])); });
    r.push(H.chk.dec('v0', D.r0, 0.006), H.chk.dec('v1', D.rev, 0.006), H.chk.sel('v2', 'Increase'));
    return H.tally(r);
  }
  HW.start({ page: 'hw4', compute: compute, renderGiven: renderGiven, steps: [
    { n: 1, pts: 8, short: 'Contingencies', render: step1, check: check1 },
    { n: 2, pts: 9, short: 'Warranties', render: step2, check: check2 },
    { n: 3, pts: 8, short: 'Liquidity analysis', render: step3, check: check3 }
  ] });
})();
