(function () {
  var H = HW, L = HL, fmt = H.fmt;
  var CAT = ['Asset', 'Liability', 'Stockholders\u2019 equity', 'Revenue', 'Expense'];
  var STM = ['Income statement', 'Statement of stockholders\u2019 equity', 'Balance sheet', 'Statement of cash flows'];
  var KIND = ['Financing', 'Investing', 'Operating'];
  var ITEMS = [['Cash', 0], ['Equipment', 0], ['Land', 0], ['Supplies on hand', 0], ['Bank loan owed (notes payable)', 1], ['Amounts owed to suppliers (accounts payable)', 1], ['Salaries owed to employees (salaries payable)', 1], ['Common stock', 2], ['Retained earnings', 2], ['Service revenue', 3], ['Sales revenue', 3], ['Rent expense', 4], ['Wages expense', 4], ['Utilities expense', 4]];
  var STMS = [['Revenues', 0], ['Dividends paid to stockholders', 1], ['Total assets', 2], ['Net cash from operating activities', 3], ['Total liabilities', 2], ['Expenses', 0], ['Common stock issued during the year', 1], ['Cash paid to buy equipment', 3]];
  var ACTS = [['Sold common stock to investors', 0], ['Borrowed money from a bank', 0], ['Repaid the principal of a bank loan', 0], ['Paid dividends to stockholders', 0], ['Purchased equipment for cash', 1], ['Purchased land for cash', 1], ['Purchased a building for cash', 1], ['Received cash from customers for services', 2], ['Paid employee wages in cash', 2], ['Paid rent in cash', 2], ['Paid interest on a bank loan', 2]];
  function compute(R, Y) {
    var items = C1.shuffle(R, ITEMS).slice(0, 6), stm = C1.shuffle(R, STMS).slice(0, 3), acts = C1.shuffle(R, ACTS).slice(0, 6);
    var S = R.step(100000, 300000, 20000), N = R.step(50000, 150000, 10000), Dv = R.step(10000, 40000, 10000), E = R.step(60000, 160000, 20000);
    var A1 = R.step(200000, 900000, 50000), L1 = R.step(50000, 150000, 50000), Q1 = R.step(100000, 500000, 50000);
    var A2 = R.step(300000, 900000, 50000), Q2 = R.step(100000, 250000, 50000);
    var L3 = R.step(100000, 500000, 50000), Q3 = R.step(100000, 400000, 50000);
    var B = R.step(100000, 500000, 50000), S4 = R.step(20000, 100000, 20000), NI = R.step(50000, 200000, 10000), D4 = R.step(10000, 40000, 10000);
    return { Y: Y, items: items, stm: stm, acts: acts, S: S, N: N, Dv: Dv, E: E, A1: A1, L1: L1, Q1: Q1, A2: A2, Q2: Q2, L3: L3, Q3: Q3, B: B, S4: S4, NI: NI, D4: D4, FIN: S + N - Dv, EQ: B + S4 + NI - D4 };
  }
  function renderGiven(D) { document.getElementById('givenBox').innerHTML = '<p class="hint-gen">All of your figures appear in the steps below.</p>'; }
  function selTable(cap, head, rows) {
    return '<table class="tb entry classify"><caption>' + cap + '</caption><thead><tr><th scope="col">' + head[0] + '</th><th scope="col">' + head[1] + '</th></tr></thead><tbody>' + rows.join('') + '</tbody></table>';
  }
  function row(id, label, opts) { return '<tr><th scope="row">' + label + '</th><td data-label="Answer">' + H.select(id, label, opts) + '</td></tr>'; }
  function step1(D) {
    var r1 = D.items.map(function (c, i) { return row('g' + i, c[0], CAT); });
    var r2 = D.stm.map(function (c, i) { return row('s' + i, c[0], STM); });
    return '<p>Sylva Valley Outfitters rents outdoor gear to visitors. Classify each item using the accounting equation and the income statement elements.</p>' +
      selTable('Classify each item', ['Item', 'Type'], r1) + '<p>Now select the financial statement that reports each item.</p>' + selTable('Which statement?', ['Item', 'Financial statement'], r2);
  }
  function check1(D) {
    var c = D.items.map(function (x, i) { return H.chk.sel('g' + i, CAT[x[1]]); }).concat(D.stm.map(function (x, i) { return H.chk.sel('s' + i, STM[x[1]]); }));
    return H.tally(c);
  }
  function step2(D) {
    var r = D.acts.map(function (c, i) { return row('k' + i, c[0], KIND); });
    return '<p>The statement of cash flows groups cash flows into three types of business activities. Select the type for each activity.</p>' + selTable('Classify each activity', ['Activity', 'Type of activity'], r) +
      '<p>During the year the company sold stock for ' + fmt(D.S) + ', borrowed ' + fmt(D.N) + ' from a bank, paid dividends of ' + fmt(D.Dv) + ', and bought equipment for ' + fmt(D.E) + '. All amounts were paid or received in cash.</p>' +
      L.amtTable('Cash flow totals', [['Net cash from financing activities', 'a0'], ['Cash used in investing activities (enter as a positive number)', 'a1']], 'Item');
  }
  function check2(D) {
    var c = D.acts.map(function (x, i) { return H.chk.sel('k' + i, KIND[x[1]]); });
    c.push(H.chk.amt('a0', D.FIN)); c.push(H.chk.amt('a1', D.E)); return H.tally(c);
  }
  function step3(D) {
    return '<p>Use the accounting equation, Assets = Liabilities + Stockholders\u2019 equity, to find each missing amount.</p>' +
      '<table class="tb"><caption>The accounting equation</caption><thead><tr><th scope="col">Company</th><th scope="col" class="num">Assets</th><th scope="col" class="num">Liabilities</th><th scope="col" class="num">Stockholders\u2019 equity</th></tr></thead><tbody>' +
      '<tr><th scope="row">Company 1</th><td class="num">' + fmt(D.A1) + '</td><td class="num">' + fmt(D.L1) + '</td><td class="num">' + H.money('c0', 'Company 1 stockholders\u2019 equity') + '</td></tr>' +
      '<tr><th scope="row">Company 2</th><td class="num">' + fmt(D.A2) + '</td><td class="num">' + H.money('c1', 'Company 2 liabilities') + '</td><td class="num">' + fmt(D.Q2) + '</td></tr>' +
      '<tr><th scope="row">Company 3</th><td class="num">' + H.money('c2', 'Company 3 assets') + '</td><td class="num">' + fmt(D.L3) + '</td><td class="num">' + fmt(D.Q3) + '</td></tr></tbody></table>' +
      '<p>A company began the year with stockholders\u2019 equity of ' + fmt(D.B) + '. During the year it issued stock for ' + fmt(D.S4) + ', earned net income of ' + fmt(D.NI) + ', and paid dividends of ' + fmt(D.D4) + '.</p>' +
      L.amtTable('Stockholders\u2019 equity', [['Ending stockholders\u2019 equity', 'c3']], 'Item') +
      '<table class="tb entry classify"><caption class="sr-only">Statement purposes</caption><thead><tr><th scope="col">Question</th><th scope="col">Answer</th></tr></thead><tbody>' +
      row('c4', 'The balance sheet reports', ['A company\u2019s financial position at a point in time', 'A company\u2019s performance over a period of time']) +
      row('c5', 'Revenues minus expenses equals', ['Net income', 'Total assets', 'Stockholders\u2019 equity']) + '</tbody></table>';
  }
  function check3(D) {
    return H.tally([H.chk.amt('c0', D.A1 - D.L1), H.chk.amt('c1', D.A2 - D.Q2), H.chk.amt('c2', D.L3 + D.Q3), H.chk.amt('c3', D.EQ),
      H.chk.sel('c4', 'A company\u2019s financial position at a point in time'), H.chk.sel('c5', 'Net income')]);
  }
  HW.start({ page: 'hw1', compute: compute, renderGiven: renderGiven, steps: [
    { n: 1, pts: 17, short: 'Classify items', render: step1, check: check1 },
    { n: 2, pts: 17, short: 'Business activities', render: step2, check: check2 },
    { n: 3, pts: 16, short: 'Accounting equation', render: step3, check: check3 }
  ] });
})();
