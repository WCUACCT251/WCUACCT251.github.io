(function () {
  var H = HW, L = HL, esc = H.esc, fmt = H.fmt;
  var ACCTS = C8.sub(['Cash', 'Salaries Expense', 'Payroll Tax Expense', 'Salaries Payable', 'Employee Income Tax Payable', 'FICA Tax Payable', 'Unemployment Tax Payable', 'Health Insurance Payable', 'Retirement Plan Payable', 'Accounts Payable']);
  var WHO = ['Employee only', 'Employer only', 'Both employee and employer'];
  function compute(R, Y) {
    var W = R.step(100000, 400000, 10000), it = R.pick([0.18, 0.20, 0.22, 0.24]), tax = Math.round(W * it), fica = Math.round(W * 0.0765), net = W - tax - fica;
    var hi = R.step(4000, 12000, 500), rp = R.step(6000, 20000, 1000), fr = hi + rp, ue = Math.round(W * 0.062), pt = fica + ue;
    var e0 = { label: 'Entry 1', text: 'Record the January salaries of the employees, the amounts withheld from their pay, and the salaries payable.', lines: [{ a: 'Salaries Expense', s: 'Dr', amt: W }, { a: 'Employee Income Tax Payable', s: 'Cr', amt: tax }, { a: 'FICA Tax Payable', s: 'Cr', amt: fica }, { a: 'Salaries Payable', s: 'Cr', amt: net }] };
    var e1 = { label: 'Entry 2', text: 'Record the fringe benefits that the company provides for the employees. The company has not paid the insurance company or the retirement plan.', lines: [{ a: 'Salaries Expense', s: 'Dr', amt: fr }, { a: 'Health Insurance Payable', s: 'Cr', amt: hi }, { a: 'Retirement Plan Payable', s: 'Cr', amt: rp }] };
    var e2 = { label: 'Entry 3', text: 'Record the payroll taxes that the company owes as the employer. It matches the employees\u2019 FICA tax and also owes unemployment tax.', lines: [{ a: 'Payroll Tax Expense', s: 'Dr', amt: pt }, { a: 'FICA Tax Payable', s: 'Cr', amt: fica }, { a: 'Unemployment Tax Payable', s: 'Cr', amt: ue }] };
    // step 3
    var B = R.step(120000, 180000, 10000), S = R.step(200000, 600000, 20000), ss = Math.round(B * 0.062), md = Math.round(S * 0.0145), ef = ss + md, N = R.step(20, 60, 5), uePer = 434, ueTot = N * uePer;
    var who = C8.shuffle(R, [['FICA taxes (Social Security and Medicare)', 2], ['Federal and state income taxes withheld from pay', 0], ['Federal and state unemployment taxes', 1], ['Employer contributions to the retirement plan', 1]]);
    return { Y: Y, W: W, it: it, tax: tax, fica: fica, net: net, hi: hi, rp: rp, fr: fr, ue: ue, pt: pt, e0: e0, e1: e1, e2: e2, B: B, S: S, ss: ss, md: md, ef: ef, N: N, ueTot: ueTot, who: who, tot: fr + pt };
  }
  function renderGiven(D) { L.chartList(ACCTS); document.getElementById('givenBox').innerHTML = '<p class="hint-gen">All of your figures appear in the steps below.</p>'; }
  function facts(rows) { return '<table class="tb entry narrow"><caption class="sr-only">Payroll facts for January</caption><thead><tr><th scope="col">Fact</th><th scope="col" class="num">Amount</th></tr></thead><tbody>' + rows.map(function (r) { return '<tr><th scope="row">' + esc(r[0]) + '</th><td class="num" data-label="Amount">' + r[1] + '</td></tr>'; }).join('') + '</tbody></table>'; }
  function allFacts(D) { return facts([['Gross salaries for January', fmt(D.W)], ['Federal and state income tax withheld', fmt(D.tax)], ['FICA tax rate, Social Security and Medicare, employee and employer', '7.65%'], ['Health insurance premiums paid by the employer', fmt(D.hi)], ['Contribution to the retirement plan paid by the employer', fmt(D.rp)], ['Unemployment tax rate paid by the employer', '6.2%']]); }
  function step1(D) {
    return '<p>Mount Pisgah Guide Service has a January payroll. No employee has reached any wage limit this year. Use the facts below for Steps 1 and 2.</p>' + allFacts(D) +
      L.withAnalysis(L.compoundBlock('e0', D.e0.label, D.e0.text, ACCTS, D.e0.lines), 'e0', D.e0.label) +
      L.amtTable('Employee pay', [['Total withheld from the employees\u2019 pay', 'p0'], ['Amount the employees take home', 'p1']], 'Item');
  }
  function check1(D) { return H.tally(L.checkCompound('e0', D.e0.lines).concat(L.checkAnalysis('e0', ACCTS, D.e0.lines), [H.chk.amt('p0', D.tax + D.fica), H.chk.amt('p1', D.net)])); }
  function step2(D) {
    return '<p>Record the employer\u2019s costs for January. Use the facts from Step 1. Employees\u2019 salaries are already recorded in Entry 1.</p>' + allFacts(D) +
      L.withAnalysis(L.compoundBlock('e1', D.e1.label, D.e1.text, ACCTS, D.e1.lines), 'e1', D.e1.label) +
      L.withAnalysis(L.compoundBlock('e2', D.e2.label, D.e2.text, ACCTS, D.e2.lines), 'e2', D.e2.label) +
      L.amtTable('Total cost to the employer', [['Employer costs beyond the gross salaries (fringe benefits and payroll taxes)', 'c0'], ['Total expense for January including the gross salaries', 'c1']], 'Item');
  }
  function check2(D) { return H.tally(L.checkCompound('e1', D.e1.lines).concat(L.checkAnalysis('e1', ACCTS, D.e1.lines), L.checkCompound('e2', D.e2.lines), L.checkAnalysis('e2', ACCTS, D.e2.lines), [H.chk.amt('c0', D.tot), H.chk.amt('c1', D.W + D.tot)])); }
  function step3(D) {
    var r = D.who.map(function (c, i) { return '<tr><th scope="row">' + esc(c[0]) + '</th><td data-label="Who pays">' + H.select('q' + i, c[0] + ', who pays', WHO) + '</td></tr>'; }).join('');
    return '<p><strong>Annual FICA.</strong> One manager earns ' + fmt(D.S) + ' for the year. Social Security tax is 6.2% of the first ' + fmt(D.B) + ' earned. Medicare tax is 1.45% of all earnings. The employer matches both taxes.</p>' +
      L.amtTable('FICA for the manager', [['Social Security tax withheld from the manager', 'f0'], ['Medicare tax withheld from the manager', 'f1'], ['Total FICA tax withheld from the manager', 'f2', true], ['Total FICA tax the government collects for the manager, employee and employer', 'f3', true]], 'Item') +
      '<p><strong>Unemployment tax.</strong> The company has ' + D.N + ' employees. Each employee earns more than $7,000 for the year. The federal rate is 0.8% and the state rate is 5.4%, and both apply to the first $7,000 earned by each employee.</p>' +
      L.amtTable('Unemployment tax', [['Total unemployment tax the company pays for the year', 'u0']], 'Item') +
      '<p><strong>Who pays?</strong> Select who bears each cost.</p><table class="tb entry classify"><caption class="sr-only">Who pays each payroll cost</caption><thead><tr><th scope="col">Payroll item</th><th scope="col">Who pays</th></tr></thead><tbody>' + r + '</tbody></table>';
  }
  function check3(D) { return H.tally([H.chk.amt('f0', D.ss), H.chk.amt('f1', D.md), H.chk.amt('f2', D.ef), H.chk.amt('f3', D.ef * 2), H.chk.amt('u0', D.ueTot)].concat(D.who.map(function (c, i) { return H.chk.sel('q' + i, WHO[c[1]]); }))); }
  HW.start({ page: 'hw2', compute: compute, renderGiven: renderGiven, steps: [
    { n: 1, pts: 10, short: 'Employee salaries and withholdings', render: step1, check: check1 },
    { n: 2, pts: 10, short: 'Employer costs', render: step2, check: check2 },
    { n: 3, pts: 10, short: 'FICA limits and unemployment tax', render: step3, check: check3 }
  ] });
})();
