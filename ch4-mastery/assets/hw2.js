(function () {
  var H = HW, L = HL, esc = H.esc, fmt = H.fmt;
  var ACCTS = C4.sub(['Cash', 'Accounts Receivable', 'Supplies', 'Accounts Payable', 'Sales Revenue', 'Service Fee Expense', 'Advertising Expense', 'Repairs Expense', 'Utilities Expense']);
  function compute(R, Y) {
    var yes = [['Currency in the cash registers', R.step(800, 2000, 50)], ['Coins in the cash registers', R.step(100, 400, 10)], ['Customer checks received but not yet deposited', R.step(600, 2500, 50)], ['Balance in the checking account', R.step(9000, 30000, 500)], ['Balance in the savings account', R.step(5000, 20000, 500)], ['Treasury bill that matures two months after the purchase date', R.step(3000, 10000, 500)], ['Money market fund that matures in 60 days', R.step(2000, 8000, 500)]];
    var no = [['Accounts receivable from customers', R.step(2000, 9000, 100)], ['Supplies on hand', R.step(500, 2000, 50)], ['Prepaid rent', R.step(1000, 3000, 100)], ['Certificate of deposit that matures 18 months after the purchase date', R.step(4000, 12000, 500)], ['Equipment', R.step(8000, 25000, 500)]];
    var ys = C4.shuffle(R, yes).slice(0, 5).map(function (x) { return { n: x[0], v: x[1], a: 'Yes' }; });
    var ns = C4.shuffle(R, no).slice(0, 3).map(function (x) { return { n: x[0], v: x[1], a: 'No' }; });
    var items = C4.shuffle(R, ys.concat(ns)), tot = 0; ys.forEach(function (x) { tot += x.v; });
    var s1 = R.step(2000, 6000, 100), s2 = R.step(2000, 8000, 500), r2 = R.pick([2, 3, 4]), f2 = s2 * r2 / 100, s3 = R.step(1000, 4000, 500), f3 = s3 / 100;
    var ent = [
      { label: 'Entry 1', text: 'Sold snacks and drinks for ' + fmt(s1) + ' during the weekend. Customers paid with cash and checks.', lines: [{ a: 'Cash', s: 'Dr', amt: s1 }, { a: 'Sales Revenue', s: 'Cr', amt: s1 }] },
      { label: 'Entry 2', text: 'Sold snacks and drinks for ' + fmt(s2) + ' to customers who used credit cards. The card company charges a ' + r2 + '% service fee and deposits the rest in the company\u2019s bank account.', lines: [{ a: 'Cash', s: 'Dr', amt: s2 - f2 }, { a: 'Service Fee Expense', s: 'Dr', amt: f2 }, { a: 'Sales Revenue', s: 'Cr', amt: s2 }] },
      { label: 'Entry 3', text: 'Sold snacks and drinks for ' + fmt(s3) + ' to customers who used debit cards. The bank charges a 1% fee and deposits the rest in the company\u2019s bank account.', lines: [{ a: 'Cash', s: 'Dr', amt: s3 - f3 }, { a: 'Service Fee Expense', s: 'Dr', amt: f3 }, { a: 'Sales Revenue', s: 'Cr', amt: s3 }] }
    ];
    var ad = R.step(500, 3000, 100), sp = R.step(400, 2500, 100), rp = R.step(300, 1800, 100);
    var ent2 = [
      { label: 'Entry 4', text: 'Paid ' + fmt(ad) + ' for advertising by writing a check.', lines: [{ a: 'Advertising Expense', s: 'Dr', amt: ad }, { a: 'Cash', s: 'Cr', amt: ad }] },
      { label: 'Entry 5', text: 'An employee used the company credit card to buy ' + fmt(sp) + ' of supplies. The card balance has not been paid.', lines: [{ a: 'Supplies', s: 'Dr', amt: sp }, { a: 'Accounts Payable', s: 'Cr', amt: sp }] },
      { label: 'Entry 6', text: 'Paid ' + fmt(rp) + ' for repairs to a concession cart using the company debit card.', lines: [{ a: 'Repairs Expense', s: 'Dr', amt: rp }, { a: 'Cash', s: 'Cr', amt: rp }] }
    ];
    return { Y: Y, items: items, tot: tot, ent: ent, ent2: ent2, cashIn: s1 + (s2 - f2) + (s3 - f3), fees: f2 + f3, out: ad + rp, ap: sp, r2: r2 };
  }
  function renderGiven(D) { L.chartList(ACCTS); document.getElementById('givenBox').innerHTML = '<p class="hint-gen">All of your figures appear in the steps below.</p>'; }
  function mk(list, start) { return list.map(function (t, i) { var p = 'e' + (start + i); return L.withAnalysis(t.lines.length === 2 ? L.jeBlock(p, t.label, t.text, ACCTS) : L.compoundBlock(p, t.label, t.text, ACCTS, t.lines), p, t.label); }).join(''); }
  function chk(list, start) { var r = []; list.forEach(function (t, i) { var p = 'e' + (start + i); r = r.concat(t.lines.length === 2 ? L.checkJe(p, t.lines[0].a, t.lines[1].a, t.lines[0].amt) : L.checkCompound(p, t.lines), L.checkAnalysis(p, ACCTS, t.lines)); }); return r; }
  function step1(D) {
    var r = D.items.map(function (c, i) { return '<tr><th scope="row">' + esc(c.n) + '</th><td class="num" data-label="Amount">' + fmt(c.v) + '</td><td data-label="Reported as cash?">' + H.select('i' + i, c.n + ', reported as cash or a cash equivalent', ['Yes', 'No']) + '</td></tr>'; }).join('');
    return '<p>At the end of the year, Catamount Concessions lists the items below. For each item, select Yes if it is reported as cash and cash equivalents on the balance sheet. Then enter the total.</p><table class="tb entry classify"><caption class="sr-only">Items at year-end</caption><thead><tr><th scope="col">Item</th><th scope="col" class="num">Amount</th><th scope="col">Cash or cash equivalent?</th></tr></thead><tbody>' + r + '</tbody></table>' +
      L.amtTable('Cash to report', [['Cash and cash equivalents reported on the balance sheet', 'ct', true]], 'Item');
  }
  function check1(D) { var r = []; D.items.forEach(function (c, i) { r.push(H.chk.sel('i' + i, c.a)); }); r.push(H.chk.amt('ct', D.tot)); return H.tally(r); }
  function step2(D) {
    return '<p>Record each sales event. Use the Cash account for the money the company receives, and record the card fee as Service Fee Expense. Then answer the two questions.</p>' + mk(D.ent, 0) +
      L.amtTable('Totals for Entries 1 through 3', [['Total cash received in Entries 1 through 3', 'k_cash'], ['Total service fee expense in Entries 2 and 3', 'k_fee']], 'Item');
  }
  function check2(D) { return H.tally(chk(D.ent, 0).concat([H.chk.amt('k_cash', D.cashIn), H.chk.amt('k_fee', D.fees)])); }
  function step3(D) {
    return '<p>Record each payment. A debit card payment and a check both reduce Cash. A credit card purchase creates Accounts Payable.</p>' + mk(D.ent2, 3) +
      L.amtTable('Totals for Entries 4 through 6', [['Total cash paid out in Entries 4 and 6', 'k_out'], ['Accounts Payable owed on the credit card after Entry 5', 'k_ap']], 'Item');
  }
  function check3(D) { return H.tally(chk(D.ent2, 3).concat([H.chk.amt('k_out', D.out), H.chk.amt('k_ap', D.ap)])); }
  HW.start({ page: 'hw2', compute: compute, renderGiven: renderGiven, steps: [
    { n: 1, pts: 7, short: 'Cash and cash equivalents', render: step1, check: check1 },
    { n: 2, pts: 7, short: 'Sales and card fees', render: step2, check: check2 },
    { n: 3, pts: 6, short: 'Cash disbursements', render: step3, check: check3 }
  ] });
})();
