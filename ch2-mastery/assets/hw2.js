(function () {
  var H = HW, L = HL, esc = H.esc, fmt = H.fmt;
  var ACCTS = [
    { n: 'Cash', t: 'A' }, { n: 'Accounts Receivable', t: 'A' }, { n: 'Supplies', t: 'A' }, { n: 'Equipment', t: 'A' },
    { n: 'Accounts Payable', t: 'L' }, { n: 'Notes Payable', t: 'L' }, { n: 'Unearned Catering Revenue', t: 'L' },
    { n: 'Common Stock', t: 'CS' }, { n: 'Retained Earnings', t: 'RE' }, { n: 'Dividends', t: 'DIV' },
    { n: 'Catering Revenue', t: 'REV' }, { n: 'Wages Expense', t: 'EXP' }, { n: 'Rent Expense', t: 'EXP' }, { n: 'Utilities Expense', t: 'EXP' }
  ];
  var CLASS_ACCTS = ['Cash', 'Accounts Receivable', 'Unearned Catering Revenue', 'Notes Payable', 'Retained Earnings', 'Dividends', 'Catering Revenue', 'Rent Expense'];
  var TYPES = ['Asset', 'Liability', 'Equity', 'Revenue', 'Expense'], SIDES = ['Debit', 'Credit'];
  function T(date, text, dr, cr, amt) { return { date: date, text: text, dr: dr, cr: cr, amt: amt }; }

  function compute(R, Y) {
    var x = { note: R.step(8000, 15000, 500), sup: R.step(600, 1200, 50), cash1: R.step(1800, 3200, 100), rent: R.step(1200, 1800, 50), acct: R.step(2500, 4500, 100),
      wages: R.step(2400, 3600, 100), coll: R.step(1000, 2400, 100), adv: R.step(900, 2000, 100), div: R.step(1000, 2000, 250) };
    var basic = [
      T('Apr 2', 'Borrowed cash from the bank by signing a note payable, ' + fmt(x.note) + '.', 'Cash', 'Notes Payable', x.note),
      T('Apr 4', 'Purchased baking supplies on account, ' + fmt(x.sup) + '.', 'Supplies', 'Accounts Payable', x.sup),
      T('Apr 6', 'Provided catering services and received cash, ' + fmt(x.cash1) + '.', 'Cash', 'Catering Revenue', x.cash1),
      T('Apr 9', 'Paid the shop rent in cash, ' + fmt(x.rent) + '.', 'Rent Expense', 'Cash', x.rent),
      T('Apr 12', 'Catered an event for a customer on account, ' + fmt(x.acct) + '.', 'Accounts Receivable', 'Catering Revenue', x.acct),
      T('Apr 15', 'Paid employee wages in cash, ' + fmt(x.wages) + '.', 'Wages Expense', 'Cash', x.wages),
      T('Apr 19', 'Collected cash from a customer on account, ' + fmt(x.coll) + '.', 'Cash', 'Accounts Receivable', x.coll),
      T('Apr 22', 'Received cash in advance for catering to be provided next month, ' + fmt(x.adv) + '.', 'Cash', 'Unearned Catering Revenue', x.adv),
      T('Apr 26', 'Paid a cash dividend to shareholders, ' + fmt(x.div) + '.', 'Dividends', 'Cash', x.div)
    ];
    var eq = R.step(12000, 20000, 500), dp = eq / 4;
    var ev = R.step(3000, 5000, 100), evc = R.step(1000, 2000, 100), eva = ev - evc;
    var rent = R.step(1200, 1800, 50), ut = R.step(300, 600, 25);
    var comp = [
      { date: 'Apr 5', label: 'Apr 5', text: 'Purchased an oven for ' + fmt(eq) + ', paying ' + fmt(dp) + ' in cash and signing a note payable for the rest, ' + fmt(eq - dp) + '.',
        lines: [{ a: 'Equipment', s: 'Dr', amt: eq }, { a: 'Cash', s: 'Cr', amt: dp }, { a: 'Notes Payable', s: 'Cr', amt: eq - dp }] },
      { date: 'Apr 17', label: 'Apr 17', text: 'Catered a wedding for ' + fmt(ev) + '. The customer paid ' + fmt(evc) + ' in cash and owes the remaining ' + fmt(eva) + '.',
        lines: [{ a: 'Cash', s: 'Dr', amt: evc }, { a: 'Accounts Receivable', s: 'Dr', amt: eva }, { a: 'Catering Revenue', s: 'Cr', amt: ev }] },
      { date: 'Apr 30', label: 'Apr 30', text: 'Paid cash of ' + fmt(rent + ut) + ' for the month: ' + fmt(rent) + ' of rent and ' + fmt(ut) + ' of utilities.',
        lines: [{ a: 'Rent Expense', s: 'Dr', amt: rent }, { a: 'Utilities Expense', s: 'Dr', amt: ut }, { a: 'Cash', s: 'Cr', amt: rent + ut }] }
    ];
    var order = CLASS_ACCTS.slice(); for (var i = order.length - 1; i > 0; i--) { var j = R.ri(0, i), t = order[i]; order[i] = order[j]; order[j] = t; }
    return { Y: Y, basic: basic, comp: comp, order: order };
  }
  function renderGiven() { L.chartList(ACCTS); }

  function step1(D) {
    var rows = D.order.map(function (n, i) {
      return '<tr><th scope="row">' + esc(n) + '</th><td data-label="Type">' + H.select('c' + i + '_t', n + ' account type', TYPES, 'Select type…') + '</td><td data-label="Normal balance">' + H.select('c' + i + '_s', n + ' normal balance', SIDES, 'Select side…') + '</td></tr>';
    }).join('');
    return '<table class="tb entry classify"><caption class="sr-only">Account types and normal balances</caption><thead><tr><th scope="col">Account</th><th scope="col">Account type</th><th scope="col">Normal balance</th></tr></thead><tbody>' + rows + '</tbody></table>';
  }
  function check1(D) {
    var r = [];
    D.order.forEach(function (n, i) { var t = L.typeOf(ACCTS, n); r.push(H.chk.sel('c' + i + '_t', L.TYPE_LABEL[t]), H.chk.sel('c' + i + '_s', L.normal(t))); });
    return H.tally(r);
  }
  function step2(D) { return D.basic.map(function (t, i) { return L.withAnalysis(L.jeBlock('b' + i, t.date, t.text, ACCTS), 'b' + i, t.date); }).join(''); }
  function check2(D) { var r = []; D.basic.forEach(function (t, i) { r = r.concat(L.checkJe('b' + i, t.dr, t.cr, t.amt), L.checkAnalysis('b' + i, ACCTS, [{ a: t.dr, s: 'Dr', amt: t.amt }, { a: t.cr, s: 'Cr', amt: t.amt }])); }); return H.tally(r); }
  function step3(D) { return D.comp.map(function (t, i) { return L.withAnalysis(L.compoundBlock('m' + i, t.label, t.text, ACCTS, t.lines), 'm' + i, t.label); }).join(''); }
  function check3(D) { var r = []; D.comp.forEach(function (t, i) { r = r.concat(L.checkCompound('m' + i, t.lines), L.checkAnalysis('m' + i, ACCTS, t.lines)); }); return H.tally(r); }

  HW.start({ page: 'hw2', compute: compute, renderGiven: renderGiven, steps: [
    { n: 1, pts: 5, short: 'Types and normal balances', render: step1, check: check1 },
    { n: 2, pts: 12, short: 'Basic journal entries', render: step2, check: check2 },
    { n: 3, pts: 8, short: 'Compound journal entries', render: step3, check: check3 }
  ] });
})();
