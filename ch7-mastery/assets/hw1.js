(function () {
  var H = HW, L = HL, esc = H.esc, fmt = H.fmt;
  var ACCTS = C7.sub(['Cash', 'Land', 'Buildings', 'Equipment', 'Patent', 'Accounts Payable', 'Repairs and Maintenance Expense', 'Legal Expense', 'Depreciation Expense']);
  var TR = ['Add to cost', 'Subtract from cost', 'Not part of the cost'];
  var CE = ['Capitalize', 'Expense'];
  function compute(R, Y) {
    var P = R.step(300000, 900000, 25000), cm = R.step(15000, 50000, 1000), bt = R.step(4000, 12000, 500), ct = R.step(2000, 6000, 500), ti = R.step(2000, 6000, 500), dm = R.step(20000, 60000, 1000), sv = R.step(2000, 9000, 500);
    var landRows = C7.shuffle(R, [
      ['Purchase price of the land and the old building on it', P, 0],
      ['Commission paid to the real estate agent', cm, 0],
      ['Property taxes the seller owed for earlier years, paid by the company', bt, 0],
      ['Property taxes for the current year, after the purchase date', ct, 2],
      ['Title insurance', ti, 0],
      ['Cost of tearing down the old building', dm, 0],
      ['Cash received from selling scrap materials from the old building', sv, 1]
    ]);
    var landTot = P + cm + bt + ti + dm - sv;
    var eq = R.step(60000, 160000, 5000), tx = R.step(3000, 9000, 250), fr = R.step(800, 3000, 100), ins = R.step(200, 900, 50), inst = R.step(1000, 4000, 250), pi = R.step(900, 2400, 100), tr = R.step(500, 1800, 100);
    var eqRows = C7.shuffle(R, [
      ['Purchase price of the new brewing equipment', eq, 0],
      ['Sales tax on the equipment', tx, 0],
      ['Freight to deliver the equipment', fr, 0],
      ['Insurance on the equipment while in transit', ins, 0],
      ['Installation and testing', inst, 0],
      ['Liability insurance for the first year of operation', pi, 2],
      ['Training for the employees who will run the equipment', tr, 2]
    ]);
    var eqTot = eq + tx + fr + ins + inst;
    // step 2: basket purchase
    var T = R.step(800000, 2000000, 100000), sL = R.pick([20, 25, 30]), sB = R.pick([50, 55, 60]), sE = 100 - sL - sB;
    var price = T * 0.9, fvL = T * sL / 100, fvB = T * sB / 100, fvE = T * sE / 100, aL = price * sL / 100, aB = price * sB / 100, aE = price * sE / 100;
    var bask = { label: 'Entry 1', text: 'The company paid ' + fmt(price) + ' in cash for the land, building, and equipment in the basket purchase.', lines: [{ a: 'Land', s: 'Dr', amt: aL }, { a: 'Buildings', s: 'Dr', amt: aB }, { a: 'Equipment', s: 'Dr', amt: aE }, { a: 'Cash', s: 'Cr', amt: price }] };
    // step 3
    var pool = [
      ['Installed a new engine in a delivery van. The new engine extends the van\u2019s life by four years.', 'Capitalize', R.step(4000, 9000, 250)],
      ['Paid for an oil change and tune-up on a delivery van.', 'Expense', R.step(200, 600, 25)],
      ['Added a refrigeration unit to a delivery van. The unit increases the van\u2019s capabilities.', 'Capitalize', R.step(3000, 8000, 250)],
      ['Paid the annual registration fee for the delivery vans.', 'Expense', R.step(300, 900, 25)],
      ['Replaced a worn belt on the bottling machine with the same type of belt.', 'Expense', R.step(300, 1200, 50)],
      ['Replaced the main conveyor of the bottling line with an upgraded conveyor.', 'Capitalize', R.step(9000, 22000, 500)],
      ['Painted the interior of the taproom as routine upkeep.', 'Expense', R.step(1000, 3500, 100)],
      ['Overhauled the brewing kettle. The overhaul extends the kettle\u2019s life by five years.', 'Capitalize', R.step(6000, 15000, 500)]
    ];
    var cpool = C7.shuffle(R, pool.filter(function (x) { return x[1] === 'Capitalize'; })).slice(0, 3), epool = C7.shuffle(R, pool.filter(function (x) { return x[1] === 'Expense'; })).slice(0, 2);
    var ex = C7.shuffle(R, cpool.concat(epool)), capT = 0, expT = 0;
    ex.forEach(function (x) { if (x[1] === 'Capitalize') capT += x[2]; else expT += x[2]; });
    var lg = R.step(8000, 30000, 500), ok = R.pick([true, false]);
    var legal = ok ? { label: 'Entry 2', text: 'The company paid ' + fmt(lg) + ' in attorney fees to defend its patent on a brewing process. The company won the lawsuit.', lines: [{ a: 'Patent', s: 'Dr', amt: lg }, { a: 'Cash', s: 'Cr', amt: lg }] }
      : { label: 'Entry 2', text: 'The company paid ' + fmt(lg) + ' in attorney fees to defend its patent on a brewing process. The company lost the lawsuit.', lines: [{ a: 'Legal Expense', s: 'Dr', amt: lg }, { a: 'Cash', s: 'Cr', amt: lg }] };
    return { Y: Y, landRows: landRows, landTot: landTot, eqRows: eqRows, eqTot: eqTot, T: T, price: price, fv: [fvL, fvB, fvE], al: [aL, aB, aE], bask: bask, ex: ex, capT: capT, expT: expT, legal: legal, ok: ok };
  }
  function renderGiven(D) { L.chartList(ACCTS); document.getElementById('givenBox').innerHTML = '<p class="hint-gen">All of your figures appear in the steps below.</p>'; }
  function costTable(pre, caption, rows) {
    var r = rows.map(function (c, i) { return '<tr><th scope="row">' + esc(c[0]) + '</th><td class="num" data-label="Amount">' + fmt(c[1]) + '</td><td data-label="Treatment">' + H.select(pre + i, c[0] + ', treatment', TR) + '</td></tr>'; }).join('');
    return '<table class="tb entry classify"><caption class="sr-only">' + esc(caption) + '</caption><thead><tr><th scope="col">Cost</th><th scope="col" class="num">Amount</th><th scope="col">Treatment</th></tr></thead><tbody>' + r + '</tbody></table>';
  }
  function checkCost(pre, rows) { return rows.map(function (c, i) { return H.chk.sel(pre + i, TR[c[2]]); }); }
  function step1(D) {
    return '<p><strong>Land.</strong> The company bought land for a new taproom. For each cost, decide whether it is added to the cost of the land, subtracted from the cost of the land, or not part of the cost of the land. Then enter the total cost of the land.</p>' + costTable('ld', 'Costs of the land', D.landRows) +
      L.amtTable('Total for the land', [['Total cost to record in the Land account', 'ltot', true]], 'Item') +
      '<p><strong>Equipment.</strong> The company also bought new brewing equipment. Decide how each cost is treated, then enter the total cost of the equipment.</p>' + costTable('eq', 'Costs of the equipment', D.eqRows) +
      L.amtTable('Total for the equipment', [['Total cost to record in the Equipment account', 'etot', true]], 'Item');
  }
  function check1(D) { return H.tally(checkCost('ld', D.landRows).concat([H.chk.amt('ltot', D.landTot)], checkCost('eq', D.eqRows), [H.chk.amt('etot', D.eqTot)])); }
  function step2(D) {
    var fv = D.fv, tot = D.T;
    var tb = '<table class="tb entry narrow"><caption class="sr-only">Estimated fair values</caption><thead><tr><th scope="col">Asset</th><th scope="col" class="num">Estimated fair value</th></tr></thead><tbody><tr><th scope="row">Land</th><td class="num" data-label="Fair value">' + fmt(fv[0]) + '</td></tr><tr><th scope="row">Building</th><td class="num" data-label="Fair value">' + fmt(fv[1]) + '</td></tr><tr><th scope="row">Equipment</th><td class="num" data-label="Fair value">' + fmt(fv[2]) + '</td></tr><tr class="total"><th scope="row">Total</th><td class="num" data-label="Fair value">' + fmt(tot) + '</td></tr></tbody></table>';
    return '<p>The company bought land, a building, and equipment together for ' + fmt(D.price) + ' in cash. An appraiser estimated the fair values below. Allocate the purchase price based on relative fair values, then record the purchase.</p>' + tb +
      L.amtTable('Allocation of the purchase price', [['Cost allocated to the land', 'al0'], ['Cost allocated to the building', 'al1'], ['Cost allocated to the equipment', 'al2']], 'Asset') +
      L.withAnalysis(L.compoundBlock('e0', D.bask.label, D.bask.text, ACCTS, D.bask.lines), 'e0', D.bask.label);
  }
  function check2(D) { return H.tally([H.chk.amt('al0', D.al[0]), H.chk.amt('al1', D.al[1]), H.chk.amt('al2', D.al[2])].concat(L.checkCompound('e0', D.bask.lines), L.checkAnalysis('e0', ACCTS, D.bask.lines))); }
  function step3(D) {
    var r = D.ex.map(function (c, i) { return '<tr><th scope="row">' + esc(c[0]) + '</th><td class="num" data-label="Amount">' + fmt(c[2]) + '</td><td data-label="Treatment">' + H.select('x' + i, 'Expenditure ' + (i + 1) + ', treatment', CE) + '</td></tr>'; }).join('');
    return '<p>For each expenditure after acquisition, decide whether the company capitalizes it or expenses it. Then enter the totals and record the legal costs.</p><table class="tb entry classify"><caption class="sr-only">Expenditures after acquisition</caption><thead><tr><th scope="col">Expenditure</th><th scope="col" class="num">Amount</th><th scope="col">Treatment</th></tr></thead><tbody>' + r + '</tbody></table>' +
      L.amtTable('Totals', [['Total capitalized to asset accounts', 'xc'], ['Total recorded as expense', 'xe']], 'Item') +
      L.withAnalysis(L.jeBlock('e1', D.legal.label, D.legal.text, ACCTS), 'e1', D.legal.label);
  }
  function check3(D) { var r = D.ex.map(function (c, i) { return H.chk.sel('x' + i, c[1]); }); r.push(H.chk.amt('xc', D.capT), H.chk.amt('xe', D.expT)); return H.tally(r.concat(L.checkJe('e1', D.legal.lines[0].a, D.legal.lines[1].a, D.legal.lines[0].amt), L.checkAnalysis('e1', ACCTS, D.legal.lines))); }
  HW.start({ page: 'hw1', compute: compute, renderGiven: renderGiven, steps: [
    { n: 1, pts: 7, short: 'Cost of land and equipment', render: step1, check: check1 },
    { n: 2, pts: 7, short: 'Basket purchase', render: step2, check: check2 },
    { n: 3, pts: 6, short: 'Expenditures after acquisition', render: step3, check: check3 }
  ] });
})();
