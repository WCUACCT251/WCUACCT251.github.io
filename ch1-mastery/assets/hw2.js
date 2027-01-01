(function () {
  var H = HW, L = HL, fmt = H.fmt;
  function compute(R, Y) {
    var S = R.step(100000, 300000, 20000), N = R.step(50000, 150000, 10000), E = R.step(60000, 120000, 20000);
    var Rv = R.step(150000, 400000, 10000), W = R.step(60000, 150000, 10000), T = R.step(10000, 40000, 10000);
    var NI = Rv - W - T, Dv = R.step(10000, 40000, 10000);
    if (NI < 30000) { Rv += 60000; NI = Rv - W - T; }
    if (Dv > NI) Dv = 10000;
    var cash = S + N - E + NI - Dv;
    return { Y: Y, S: S, N: N, E: E, R: Rv, W: W, T: T, NI: NI, Dv: Dv, TE: W + T, OP: NI, FIN: S + N - Dv, CASH: cash, TA: cash + E, RE: NI - Dv, SE: S + NI - Dv, LSE: N + S + NI - Dv };
  }
  function renderGiven(D) {
    document.getElementById('givenBox').innerHTML = '<p>Catamount Trail Guides started business this year. All transactions were paid or received in cash. Use these events for every step.</p>' +
      '<table class="tb"><caption>Events for the year</caption><thead><tr><th scope="col">Event</th><th scope="col" class="num">Amount</th></tr></thead><tbody>' +
      '<tr><th scope="row">Sold common stock to investors</th><td class="num">' + fmt(D.S) + '</td></tr>' +
      '<tr><th scope="row">Borrowed from a bank (notes payable)</th><td class="num">' + fmt(D.N) + '</td></tr>' +
      '<tr><th scope="row">Purchased equipment</th><td class="num">' + fmt(D.E) + '</td></tr>' +
      '<tr><th scope="row">Received cash from customers for guided trips (service revenue)</th><td class="num">' + fmt(D.R) + '</td></tr>' +
      '<tr><th scope="row">Paid wages</th><td class="num">' + fmt(D.W) + '</td></tr>' +
      '<tr><th scope="row">Paid rent</th><td class="num">' + fmt(D.T) + '</td></tr>' +
      '<tr><th scope="row">Paid dividends to stockholders</th><td class="num">' + fmt(D.Dv) + '</td></tr></tbody></table>' +
      '<p>Ignore interest and depreciation. The company had no cash, assets, liabilities, or equity before these events.</p>';
  }
  function row(id, label, opts) { return '<tr><th scope="row">' + label + '</th><td data-label="Answer">' + H.select(id, label, opts) + '</td></tr>'; }
  function selT(cap, rows) { return '<table class="tb entry classify"><caption class="sr-only">' + cap + '</caption><thead><tr><th scope="col">Question</th><th scope="col">Answer</th></tr></thead><tbody>' + rows.join('') + '</tbody></table>'; }
  function step1(D) {
    return '<p>Prepare the income statement for the year. Then prepare the statement of stockholders\u2019 equity. Both beginning equity balances are zero.</p>' +
      L.amtTable('Income statement', [['Service revenue', 'a_r'], ['Total expenses (wages and rent)', 'a0'], ['Net income', 'a1']], 'Item') +
      selT('Income statement question', [row('a2', 'Are dividends an expense on the income statement?', ['No', 'Yes'])]) +
      L.amtTable('Statement of stockholders\u2019 equity', [['Common stock, end of year', 'b0'], ['Retained earnings, end of year', 'b1'], ['Total stockholders\u2019 equity', 'b2']], 'Item') +
      selT('Equity question', [row('b3', 'Net income increases which equity account?', ['Retained earnings', 'Common stock', 'Notes payable'])]);
  }
  function check1(D) { return H.tally([H.chk.amt('a_r', D.R), H.chk.amt('a0', D.TE), H.chk.amt('a1', D.NI), H.chk.sel('a2', 'No'), H.chk.amt('b0', D.S), H.chk.amt('b1', D.RE), H.chk.amt('b2', D.SE), H.chk.sel('b3', 'Retained earnings')]); }
  function step3(D) {
    return '<p>Prepare the statement of cash flows. Enter cash used for investing as a positive number.</p>' +
      L.amtTable('Statement of cash flows', [['Net cash from operating activities', 'd0'], ['Cash used in investing activities', 'd1'], ['Net cash from financing activities', 'd2'], ['Net increase in cash (ending cash)', 'd3']], 'Item') +
      selT('Cash flow question', [row('d4', 'Buying equipment is which type of activity?', ['Investing', 'Operating', 'Financing'])]);
  }
  function check3(D) { return H.tally([H.chk.amt('d0', D.OP), H.chk.amt('d1', D.E), H.chk.amt('d2', D.FIN), H.chk.amt('d3', D.CASH), H.chk.sel('d4', 'Investing')]); }
  function step4(D) {
    return '<p>Prepare the balance sheet at the end of the year. Use the ending cash from Step 2 and the equity amounts from Step 1.</p>' +
      L.amtTable('Balance sheet', [['Cash', 'e0'], ['Total assets (cash plus equipment)', 'e1'], ['Total liabilities (notes payable)', 'e2'], ['Total liabilities and stockholders\u2019 equity', 'e3']], 'Item') +
      selT('Links between statements', [
        row('e4', 'Does total assets equal total liabilities plus stockholders\u2019 equity?', ['Yes', 'No']),
        row('e5', 'Which statement supplies the cash balance on the balance sheet?', ['Statement of cash flows', 'Income statement', 'Statement of stockholders\u2019 equity']),
        row('e6', 'Which statement supplies ending retained earnings?', ['Statement of stockholders\u2019 equity', 'Income statement', 'Statement of cash flows'])]);
  }
  function check4(D) { return H.tally([H.chk.amt('e0', D.CASH), H.chk.amt('e1', D.TA), H.chk.amt('e2', D.N), H.chk.amt('e3', D.LSE), H.chk.sel('e4', 'Yes'), H.chk.sel('e5', 'Statement of cash flows'), H.chk.sel('e6', 'Statement of stockholders\u2019 equity')]); }
  HW.start({ page: 'hw2', compute: compute, renderGiven: renderGiven, steps: [
    { n: 1, pts: 25, short: 'Income and equity statements', render: step1, check: check1 },
    { n: 2, pts: 13, short: 'Cash flows', render: step3, check: check3 },
    { n: 3, pts: 12, short: 'Balance sheet', render: step4, check: check4 }
  ] });
})();
