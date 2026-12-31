(function () {
  var H = HW, L = HL, esc = H.esc, fmt = H.fmt;
  var ACCTS = C5.sub(['Cash', 'Accounts Receivable', 'Sales Revenue', 'Sales Returns', 'Sales Allowances', 'Sales Discounts', 'Allowance for Uncollectible Accounts', 'Bad Debt Expense']);
  var CTYPES = ['Asset', 'Contra asset', 'Liability', 'Equity', 'Revenue', 'Contra revenue', 'Expense', 'Not recorded in any account'];
  function compute(R, Y) {
    var LP = R.step(3000, 8000, 1000), t = R.pick([10, 20, 25]), NP = LP * (100 - t) / 100;
    var ret = R.step(100, 600, 50), alw = R.step(100, 500, 50), B = NP - ret - alw, disc = B * 2 / 100, cash = B - disc;
    var ent = [
      { label: 'Event 1', text: 'Sold printing equipment listed at ' + fmt(LP) + ' to a customer on account with a ' + t + '% trade discount. Terms are 2/10, n/30.', lines: [{ a: 'Accounts Receivable', s: 'Dr', amt: NP }, { a: 'Sales Revenue', s: 'Cr', amt: NP }] },
      { label: 'Event 2', text: 'The customer returned goods that had a net selling price of ' + fmt(ret) + '.', lines: [{ a: 'Sales Returns', s: 'Dr', amt: ret }, { a: 'Accounts Receivable', s: 'Cr', amt: ret }] },
      { label: 'Event 3', text: 'The company granted the customer a ' + fmt(alw) + ' price reduction because the remaining goods were slightly scratched.', lines: [{ a: 'Sales Allowances', s: 'Dr', amt: alw }, { a: 'Accounts Receivable', s: 'Cr', amt: alw }] },
      { label: 'Event 4', text: 'The customer paid the remaining balance within the 10-day discount period and took the 2% discount.', lines: [{ a: 'Cash', s: 'Dr', amt: cash }, { a: 'Sales Discounts', s: 'Dr', amt: disc }, { a: 'Accounts Receivable', s: 'Cr', amt: B }] }
    ];
    var cls = C5.shuffle(R, [['Sales Revenue', 'Revenue', 'Credit'], ['Sales Returns', 'Contra revenue', 'Debit'], ['Sales Allowances', 'Contra revenue', 'Debit'], ['Sales Discounts', 'Contra revenue', 'Debit'], ['Accounts Receivable', 'Asset', 'Debit'], ['Trade discount', 'Not recorded in any account', 'Not applicable']]);
    return { Y: Y, LP: LP, t: t, NP: NP, ret: ret, alw: alw, B: B, disc: disc, cash: cash, tdisc: LP - NP, net: NP - ret - alw - disc, ent: ent, cls: cls };
  }
  function renderGiven(D) {
    L.chartList(ACCTS);
    document.getElementById('chartList').insertAdjacentHTML('afterend', '<p>' + esc(C5.ACCT_NOTE) + '</p>');
    document.getElementById('givenBox').innerHTML = '<p class="hint-gen">All of your figures appear in the steps below.</p>';
  }
  function jeHtml(t, i) { var p = 'e' + i; return L.withAnalysis(t.lines.length === 2 ? L.jeBlock(p, t.label, t.text, ACCTS) : L.compoundBlock(p, t.label, t.text, ACCTS, t.lines), p, t.label); }
  function step1(D) { return D.ent.map(jeHtml).join(''); }
  function check1(D) { var r = []; D.ent.forEach(function (t, i) { var p = 'e' + i; r = r.concat(t.lines.length === 2 ? L.checkJe(p, t.lines[0].a, t.lines[1].a, t.lines[0].amt) : L.checkCompound(p, t.lines), L.checkAnalysis(p, ACCTS, t.lines)); }); return H.tally(r); }
  function step2(D) {
    return '<p>Use the events in Step 1. Enter each amount in dollars.</p>' + L.amtTable('Calculations for the sale', [['Trade discount in dollars', 'k_td'], ['Net selling price after the trade discount', 'k_np'], ['Balance owed after the return and the allowance', 'k_bal'], ['Sales discount taken', 'k_disc'], ['Cash received from the customer', 'k_cash', true]], 'Item');
  }
  function check2(D) { return H.tally([H.chk.amt('k_td', D.tdisc), H.chk.amt('k_np', D.NP), H.chk.amt('k_bal', D.B), H.chk.amt('k_disc', D.disc), H.chk.amt('k_cash', D.cash)]); }
  function step3(D) {
    var rows = D.cls.map(function (c, i) {
      return '<tr><th scope="row">' + esc(c[0]) + '</th><td data-label="Account type">' + H.select('c' + i + '_t', c[0] + ', type', CTYPES) + '</td><td data-label="Normal balance">' + H.select('c' + i + '_s', c[0] + ', normal balance', ['Debit', 'Credit', 'Not applicable']) + '</td></tr>';
    }).join('');
    return '<p>First classify each item. Then complete the partial income statement for this one sale.</p><table class="tb entry classify"><caption class="sr-only">Account types and normal balances</caption><thead><tr><th scope="col">Item</th><th scope="col">Account type</th><th scope="col">Normal balance</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<h3>Partial income statement</h3>' + L.amtTable('Partial income statement. Enter contra revenues as positive amounts.', [['Sales revenue', 'f_rev'], ['Sales returns', 'f_ret'], ['Sales allowances', 'f_alw'], ['Sales discounts', 'f_disc'], ['Net revenues', 'f_net', true]], 'Item');
  }
  function check3(D) {
    var r = []; D.cls.forEach(function (c, i) { r.push(H.chk.sel('c' + i + '_t', c[1]), H.chk.sel('c' + i + '_s', c[2])); });
    r.push(H.chk.amt('f_rev', D.NP), H.chk.amt('f_ret', D.ret), H.chk.amt('f_alw', D.alw), H.chk.amt('f_disc', D.disc), H.chk.amt('f_net', D.net));
    return H.tally(r);
  }
  HW.start({ page: 'hw1', compute: compute, renderGiven: renderGiven, steps: [
    { n: 1, pts: 10, short: 'Sales entries', render: step1, check: check1 },
    { n: 2, pts: 6, short: 'Sales calculations', render: step2, check: check2 },
    { n: 3, pts: 9, short: 'Classification and net revenues', render: step3, check: check3 }
  ] });
})();
