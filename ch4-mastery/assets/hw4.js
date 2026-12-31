(function () {
  var H = HW, L = HL, esc = H.esc, fmt = H.fmt;
  var ACCTS = C4.sub(['Cash', 'Petty Cash', 'Accounts Receivable', 'Supplies', 'Accounts Payable', 'Service Revenue', 'Advertising Expense', 'Repairs Expense', 'Postage Expense', 'Delivery Expense', 'Entertainment Expense', 'Miscellaneous Expense', 'Utilities Expense']);
  function compute(R, Y) {
    var F = R.step(300, 600, 50), e1 = R.step(25, 90, 5), d1 = R.step(30, 95, 5), p1 = R.step(20, 70, 5), T = e1 + d1 + p1, sh = R.pick([10, 15, 20, 25, 30]), cnt = F - T - sh;
    var s1 = R.step(300, 900, 50), s2 = R.step(200, 700, 50), ad = R.step(800, 2200, 100), rp = R.step(300, 1400, 50), cc = s1 + s2 + ad + rp;
    var ent1 = { label: 'Entry 1', text: 'The company withdrew ' + fmt(F) + ' from its checking account to establish a petty cash fund.', lines: [{ a: 'Petty Cash', s: 'Dr', amt: F }, { a: 'Cash', s: 'Cr', amt: F }] };
    var ent2 = { label: 'Entry 2', text: 'At the end of the month, the accountant collected the credit card receipts. The purchasing manager bought supplies for ' + fmt(s1) + ' and more supplies for ' + fmt(s2) + '. The marketing manager paid ' + fmt(ad) + ' for advertising and ' + fmt(rp) + ' for repairs to climbing walls. Record all four purchases in one entry. The card balance has not been paid.', lines: [{ a: 'Supplies', s: 'Dr', amt: s1 + s2 }, { a: 'Advertising Expense', s: 'Dr', amt: ad }, { a: 'Repairs Expense', s: 'Dr', amt: rp }, { a: 'Accounts Payable', s: 'Cr', amt: cc }] };
    var ent3 = { label: 'Entry 3', text: 'The accountant paid the full credit card balance by check.', lines: [{ a: 'Accounts Payable', s: 'Dr', amt: cc }, { a: 'Cash', s: 'Cr', amt: cc }] };
    var ent4 = { label: 'Entry 4', text: 'Replenish the petty cash fund. The vouchers in the fund are for entertainment, delivery, and postage. Record the documented expenditures and the shortage, and record the cash that was taken from the checking account to bring the fund back to ' + fmt(F) + '.', lines: [{ a: 'Entertainment Expense', s: 'Dr', amt: e1 }, { a: 'Delivery Expense', s: 'Dr', amt: d1 }, { a: 'Postage Expense', s: 'Dr', amt: p1 }, { a: 'Miscellaneous Expense', s: 'Dr', amt: sh }, { a: 'Cash', s: 'Cr', amt: T + sh }] };
    return { Y: Y, F: F, e1: e1, d1: d1, p1: p1, T: T, sh: sh, cnt: cnt, cc: cc, s1: s1, s2: s2, ad: ad, rp: rp, ent1: ent1, ent2: ent2, ent3: ent3, ent4: ent4, left: F - T, need: T + sh };
  }
  function renderGiven(D) { L.chartList(ACCTS); document.getElementById('givenBox').innerHTML = '<p class="hint-gen">All of your figures appear in the steps below.</p>'; }
  function one(t, i) { var p = 'e' + i; return L.withAnalysis(t.lines.length === 2 ? L.jeBlock(p, t.label, t.text, ACCTS) : L.compoundBlock(p, t.label, t.text, ACCTS, t.lines), p, t.label); }
  function chk(t, i) { var p = 'e' + i; return (t.lines.length === 2 ? L.checkJe(p, t.lines[0].a, t.lines[1].a, t.lines[0].amt) : L.checkCompound(p, t.lines)).concat(L.checkAnalysis(p, ACCTS, t.lines)); }
  function step1(D) {
    return one(D.ent1, 1) +
      '<p>During the month, the petty cash custodian placed three vouchers in the fund. Use the vouchers to answer the questions.</p><table class="tb"><caption>Petty cash vouchers</caption><thead><tr><th scope="col">Voucher</th><th scope="col">Purpose</th><th scope="col" class="num">Amount</th></tr></thead><tbody><tr><th scope="row">1</th><td>Pizza for a staff meeting</td><td class="num">' + fmt(D.e1) + '</td></tr><tr><th scope="row">2</th><td>Package delivery</td><td class="num">' + fmt(D.d1) + '</td></tr><tr><th scope="row">3</th><td>Stamps and envelopes</td><td class="num">' + fmt(D.p1) + '</td></tr></tbody></table>' +
      L.amtTable('Petty cash fund', [['Total of the three vouchers', 'k_v'], ['Cash that should be in the fund according to the vouchers', 'k_left', true]], 'Item');
  }
  function check1(D) { return H.tally(chk(D.ent1, 1).concat([H.chk.amt('k_v', D.T), H.chk.amt('k_left', D.left)])); }
  function step2(D) { return '<p>Catamount Climbing Gym gives a company credit card to its purchasing manager and its marketing manager. Nothing was recorded when the cards were issued. Record the month\u2019s card purchases and then the payment of the card balance.</p>' + one(D.ent2, 2) + one(D.ent3, 3); }
  function check2(D) { return H.tally(chk(D.ent2, 2).concat(chk(D.ent3, 3))); }
  function step3(D) {
    return '<p>At the end of the month, the custodian counts the cash in the fund and finds ' + fmt(D.cnt) + '. The fund was set at ' + fmt(D.F) + '. Use the count and the three vouchers from Step 1 to answer the questions, and then record the replenishment.</p>' +
      L.amtTable('Replenishing the fund', [['Cash shortage in the fund', 'k_sh'], ['Cash needed to bring the fund back to ' + fmt(D.F), 'k_need', true]], 'Item') + one(D.ent4, 4);
  }
  function check3(D) { return H.tally([H.chk.amt('k_sh', D.sh), H.chk.amt('k_need', D.need)].concat(chk(D.ent4, 4))); }
  HW.start({ page: 'hw4', compute: compute, renderGiven: renderGiven, steps: [
    { n: 1, pts: 7, short: 'Establish the fund', render: step1, check: check1 },
    { n: 2, pts: 7, short: 'Employee purchases', render: step2, check: check2 },
    { n: 3, pts: 6, short: 'Replenish the fund', render: step3, check: check3 }
  ] });
})();
