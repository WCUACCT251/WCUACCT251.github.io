(function () {
  var H = HW, L = HL, esc = H.esc, fmt = H.fmt;
  var ACCTS = C8.sub(['Cash', 'Accounts Receivable', 'Deferred Revenue', 'Service Revenue', 'Sales Revenue', 'Sales Tax Payable', 'Notes Payable', 'Accounts Payable']);
  function pctTxt(r) { return (Math.round(r * 1000) / 10) + '%'; }
  function compute(R, Y) {
    var N = R.step(200, 800, 100), g = R.pick([5, 6, 8, 10]), q = R.step(40, 100, 10), p = g * q, tot = N * p, j = R.pick([2, 3]), per = tot / g;
    var e0 = { label: 'Entry 1', text: 'Before the season, the lodge sold ' + N + ' season passes at ' + fmt(p) + ' each, and collected the cash.', lines: [{ a: 'Cash', s: 'Dr', amt: tot }, { a: 'Deferred Revenue', s: 'Cr', amt: tot }] };
    var e1 = { label: 'Entry 2', text: 'The lodge completed the first ski weekend. Record the revenue earned from the season passes for one weekend.', lines: [{ a: 'Deferred Revenue', s: 'Dr', amt: per }, { a: 'Service Revenue', s: 'Cr', amt: per }] };
    // step 2: gift cards with sales tax
    var s = R.step(4000, 9000, 500), t = R.pick([0.04, 0.05, 0.06, 0.08]), sm = R.step(1000, 3000, 100), tax = Math.round(sm * t), X = sm + tax;
    var g0 = { label: 'Entry 3', text: 'The lodge sold gift cards for ' + fmt(s) + ' in cash during the year.', lines: [{ a: 'Cash', s: 'Dr', amt: s }, { a: 'Deferred Revenue', s: 'Cr', amt: s }] };
    var g1 = { label: 'Entry 4', text: 'Customers redeemed gift cards worth ' + fmt(X) + ' for meals. The amount includes ' + pctTxt(t) + ' sales tax on the meals. The lodge will send the tax to the state later.', lines: [{ a: 'Deferred Revenue', s: 'Dr', amt: X }, { a: 'Sales Revenue', s: 'Cr', amt: sm }, { a: 'Sales Tax Payable', s: 'Cr', amt: tax }] };
    // step 3: sales tax on account and gross-up
    var S1 = R.step(2000, 9000, 100), t1 = R.pick([0.04, 0.05, 0.06]), t2 = R.pick([0.01, 0.02, 0.03]), tt = Math.round(S1 * (t1 + t2)), A1 = S1 + tt;
    var h0 = { label: 'Entry 5', text: 'The lodge made rentals of ' + fmt(S1) + ' on account, before sales tax. The state sales tax rate is ' + pctTxt(t1) + ' and the local sales tax rate is ' + pctTxt(t2) + '.', lines: [{ a: 'Accounts Receivable', s: 'Dr', amt: A1 }, { a: 'Sales Revenue', s: 'Cr', amt: S1 }, { a: 'Sales Tax Payable', s: 'Cr', amt: tt }] };
    var s2 = R.step(2000, 9000, 100), t3 = R.pick([0.04, 0.05, 0.06, 0.08]), tx2 = Math.round(s2 * t3), T2 = s2 + tx2;
    var h1 = { label: 'Entry 6', text: 'The shop collected ' + fmt(T2) + ' in cash from customers for the week. This total includes sales tax at ' + pctTxt(t3) + '. Record the sales and the sales tax.', lines: [{ a: 'Cash', s: 'Dr', amt: T2 }, { a: 'Sales Revenue', s: 'Cr', amt: s2 }, { a: 'Sales Tax Payable', s: 'Cr', amt: tx2 }] };
    return { Y: Y, N: N, g: g, q: q, p: p, tot: tot, j: j, per: per, e0: e0, e1: e1, s: s, t: t, sm: sm, tax: tax, X: X, g0: g0, g1: g1, S1: S1, t1: t1, t2: t2, tt: tt, A1: A1, h0: h0, s2: s2, t3: t3, tx2: tx2, T2: T2, h1: h1 };
  }
  function renderGiven(D) { L.chartList(ACCTS); document.getElementById('givenBox').innerHTML = '<p class="hint-gen">All of your figures appear in the steps below.</p>'; }
  function step1(D) {
    return '<p>Sylva Summit Ski Lodge sells season passes that cover ' + D.g + ' ski weekends. The lodge earns the revenue evenly across the weekends.</p>' +
      L.withAnalysis(L.jeBlock('e0', D.e0.label, D.e0.text, ACCTS), 'e0', D.e0.label) +
      L.withAnalysis(L.jeBlock('e1', D.e1.label, D.e1.text, ACCTS), 'e1', D.e1.label) +
      L.amtTable('Season pass amounts', [['Revenue earned from each pass for each weekend', 'a0'], ['Balance in Deferred Revenue after the first ' + D.j + ' weekends', 'a1'], ['Total revenue recognized after the first ' + D.j + ' weekends', 'a2']], 'Item') +
      '<table class="tb entry classify"><caption class="sr-only">Account type</caption><thead><tr><th scope="col">Question</th><th scope="col">Answer</th></tr></thead><tbody><tr><th scope="row">What type of account is Deferred Revenue?</th><td data-label="Answer">' + H.select('t0', 'Type of Deferred Revenue', ['Liability', 'Revenue', 'Asset']) + '</td></tr></tbody></table>';
  }
  function check1(D) { return H.tally(L.checkJe('e0', 'Cash', 'Deferred Revenue', D.tot).concat(L.checkAnalysis('e0', ACCTS, D.e0.lines), L.checkJe('e1', 'Deferred Revenue', 'Service Revenue', D.per), L.checkAnalysis('e1', ACCTS, D.e1.lines), [H.chk.amt('a0', D.q), H.chk.amt('a1', D.tot - D.per * D.j), H.chk.amt('a2', D.per * D.j), H.chk.sel('t0', 'Liability')])); }
  function step2(D) {
    return '<p>The lodge also sells gift cards that customers use for meals. The gift cards do not expire this year. Record the sale and the redemption of the gift cards, then find the amounts that the lodge reports.</p>' +
      L.withAnalysis(L.jeBlock('g0', D.g0.label, D.g0.text, ACCTS), 'g0', D.g0.label) +
      L.withAnalysis(L.compoundBlock('g1', D.g1.label, D.g1.text, ACCTS, D.g1.lines), 'g1', D.g1.label) +
      L.amtTable('Reported amounts at year-end', [['Sales revenue recognized from the redemptions', 'k0'], ['Sales tax payable from the redemptions', 'k1'], ['Balance in Deferred Revenue for gift cards', 'k2']], 'Item');
  }
  function check2(D) { return H.tally(L.checkJe('g0', 'Cash', 'Deferred Revenue', D.s).concat(L.checkAnalysis('g0', ACCTS, D.g0.lines), L.checkCompound('g1', D.g1.lines), L.checkAnalysis('g1', ACCTS, D.g1.lines), [H.chk.amt('k0', D.sm), H.chk.amt('k1', D.tax), H.chk.amt('k2', D.s - D.X)])); }
  function step3(D) {
    return '<p>Record each sale with sales tax. For the second entry, find the sales and the sales tax from the total cash collected.</p>' +
      L.withAnalysis(L.compoundBlock('h0', D.h0.label, D.h0.text, ACCTS, D.h0.lines), 'h0', D.h0.label) +
      L.withAnalysis(L.compoundBlock('h1', D.h1.label, D.h1.text, ACCTS, D.h1.lines), 'h1', D.h1.label) +
      '<table class="tb entry classify"><caption class="sr-only">Sales tax treatment</caption><thead><tr><th scope="col">Question</th><th scope="col">Answer</th></tr></thead><tbody><tr><th scope="row">How does the seller report the sales tax it collects from customers?</th><td data-label="Answer">' + H.select('w0', 'Seller\u2019s treatment of sales tax', ['As an expense', 'As revenue', 'As a liability to the government']) + '</td></tr></tbody></table>';
  }
  function check3(D) { return H.tally(L.checkCompound('h0', D.h0.lines).concat(L.checkAnalysis('h0', ACCTS, D.h0.lines), L.checkCompound('h1', D.h1.lines), L.checkAnalysis('h1', ACCTS, D.h1.lines), [H.chk.sel('w0', 'As a liability to the government')])); }
  HW.start({ page: 'hw3', compute: compute, renderGiven: renderGiven, steps: [
    { n: 1, pts: 8, short: 'Deferred revenue from season passes', render: step1, check: check1 },
    { n: 2, pts: 9, short: 'Gift cards and sales tax', render: step2, check: check2 },
    { n: 3, pts: 8, short: 'Recording sales tax', render: step3, check: check3 }
  ] });
})();
