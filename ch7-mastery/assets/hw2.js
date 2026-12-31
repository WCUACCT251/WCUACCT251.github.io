(function () {
  var H = HW, L = HL, esc = H.esc, fmt = H.fmt;
  var ACCTS = C7.sub(['Cash', 'Land', 'Buildings', 'Equipment', 'Patent', 'Franchise', 'Accumulated Depreciation', 'Depreciation Expense', 'Amortization Expense']);
  var YN = ['Yes', 'No'];
  var MON = { 3: 'October 1', 6: 'July 1', 9: 'April 1' };
  function compute(R, Y) {
    /* step 1: straight-line, partial first year, change in estimate */
    var N = R.pick([5, 8, 10]), A = R.step(8000, 18000, 1000), V = R.step(5000, 15000, 1000), C = V + A * N, m = R.pick([3, 6, 9]);
    var d1 = A * m / 12, d2 = A, acc2 = d1 + d2, bv2 = C - acc2, last = A * (12 - m) / 12, bv3 = C - d1 - 2 * A;
    var r = R.pick([3, 4, 5]), q = R.step(4000, 9000, 500), V2;
    for (; ;) { V2 = bv3 - r * q; if (V2 >= 1000) break; q -= 500; }
    var dep = C7.shuffle(R, [['Land', 'No'], ['Buildings', 'Yes'], ['Equipment', 'Yes'], ['Land Improvements', 'Yes']]);
    /* step 2: DDB (life 5) and activity-based */
    var C2 = 625 * R.ri(80, 180), Vr = R.step(2000, 6000, 500), bv = C2, dd = [], i, x;
    for (i = 1; i <= 5; i++) { x = (i === 5) ? bv - Vr : Math.min(bv * 0.4, bv - Vr); dd.push(x); bv -= x; }
    var M = R.step(80000, 200000, 20000), rate = R.pick([0.25, 0.30, 0.35, 0.40, 0.45, 0.50, 0.55]), D3 = Math.round(rate * M), V3 = R.step(4000, 10000, 1000), C3 = D3 + V3;
    var y1 = R.step(10000, 30000, 1000), y2 = R.step(10000, 30000, 1000), a1 = Math.round(y1 * rate), a2 = Math.round(y2 * rate);
    /* step 3: entries */
    var fa = R.step(8000, 30000, 1000), ft = R.pick([8, 10, 12, 15, 20]), pa = R.step(3000, 12000, 500), pu = R.pick([5, 6, 8]);
    var e1 = { label: 'Entry 1', text: 'Record depreciation for Year 2 on the equipment from Step 1 (straight-line, December 31 year-end).', lines: [{ a: 'Depreciation Expense', s: 'Dr', amt: A }, { a: 'Accumulated Depreciation', s: 'Cr', amt: A }] };
    var e2 = { label: 'Entry 2', text: 'On January 2, the company paid ' + fmt(fa * ft) + ' cash for a ' + ft + '-year franchise. Record the amortization at December 31 of the first year. Credit the intangible asset account.', lines: [{ a: 'Amortization Expense', s: 'Dr', amt: fa }, { a: 'Franchise', s: 'Cr', amt: fa }] };
    var e3 = { label: 'Entry 3', text: 'On January 2, the company paid ' + fmt(pa * pu) + ' cash for a patent with 12 years of legal life remaining. The company estimates that the patent will be useful for only ' + pu + ' years. Record the amortization at December 31 of the first year. Credit the intangible asset account.', lines: [{ a: 'Amortization Expense', s: 'Dr', amt: pa }, { a: 'Patent', s: 'Cr', amt: pa }] };
    var am = C7.shuffle(R, [['A registered trademark with an indefinite useful life', 'Not amortized'], ['A copyright with an estimated useful life of ' + R.pick([6, 8, 10]) + ' years', 'Amortized'], ['Goodwill from the purchase of another business', 'Not amortized']]);
    return { Y: Y, N: N, A: A, V: V, C: C, m: m, d1: d1, d2: d2, acc2: acc2, bv2: bv2, last: last, bv3: bv3, r: r, q: q, V2: V2, dep: dep,
      C2: C2, Vr: Vr, dd: dd, M: M, rate: rate, D3: D3, V3: V3, C3: C3, y1: y1, y2: y2, a1: a1, a2: a2, ents: [e1, e2, e3], am: am };
  }
  function renderGiven(D) { L.chartList(ACCTS); document.getElementById('givenBox').innerHTML = '<p class="hint-gen">All of your figures appear in the steps below.</p>'; }
  function facts(rows) { return '<table class="tb entry narrow"><caption class="sr-only">Facts about the asset</caption><thead><tr><th scope="col">Fact</th><th scope="col" class="num">Amount</th></tr></thead><tbody>' + rows.map(function (r) { return '<tr><th scope="row">' + esc(r[0]) + '</th><td class="num" data-label="Amount">' + r[1] + '</td></tr>'; }).join('') + '</tbody></table>'; }
  function step1(D) {
    var dt = D.dep.map(function (c, i) { return '<tr><th scope="row">' + esc(c[0]) + '</th><td data-label="Depreciated?">' + H.select('dp' + i, c[0] + ', depreciated', YN) + '</td></tr>'; }).join('');
    return '<p>Tuckasegee Trail Tours bought a shuttle van on ' + MON[D.m] + ' of Year 1. The company uses straight-line depreciation and a December 31 year-end. Record depreciation for whole months.</p>' +
      facts([['Cost of the van', fmt(D.C)], ['Estimated residual value', fmt(D.V)], ['Estimated service life', D.N + ' years']]) +
      L.amtTable('Straight-line depreciation', [['Annual depreciation for a full year', 'sa'], ['Depreciation expense in Year 1', 's1'], ['Depreciation expense in Year 2', 's2'], ['Accumulated depreciation at the end of Year 2', 's3'], ['Book value at the end of Year 2', 's4'], ['Depreciation expense in Year ' + (D.N + 1), 's5']], 'Item') +
      '<p>At the end of Year 3, management changes its estimates. The van now has ' + D.r + ' more years of service life, and the new residual value is ' + fmt(D.V2) + '.</p>' +
      L.amtTable('Change in estimate', [['Book value at the end of Year 3', 'c1'], ['New annual depreciation for Years 4 through ' + (3 + D.r), 'c2']], 'Item') +
      '<p>Select Yes if the company records depreciation on the asset, and No if it does not.</p><table class="tb entry classify"><caption class="sr-only">Which assets are depreciated</caption><thead><tr><th scope="col">Asset</th><th scope="col">Depreciated?</th></tr></thead><tbody>' + dt + '</tbody></table>';
  }
  function check1(D) {
    var r = [H.chk.amt('sa', D.A), H.chk.amt('s1', D.d1), H.chk.amt('s2', D.d2), H.chk.amt('s3', D.acc2), H.chk.amt('s4', D.bv2), H.chk.amt('s5', D.last), H.chk.amt('c1', D.bv3), H.chk.amt('c2', D.q)];
    D.dep.forEach(function (c, i) { r.push(H.chk.sel('dp' + i, c[1])); });
    return H.tally(r);
  }
  function step2(D) {
    var rows = [1, 2, 3, 4, 5].map(function (k) { return ['Depreciation expense in Year ' + k, 'd' + k]; });
    return '<p>A machine costs ' + fmt(D.C2) + ', has a residual value of ' + fmt(D.Vr) + ', and a five-year service life. The company uses double-declining-balance depreciation and bought the machine on the first day of Year 1. Enter the rate as a percent, for example 25 for 25%.</p>' +
      L.amtTable('Double-declining-balance depreciation', [['Double-declining-balance rate (percent)', 'rt', false, true]].concat(rows, [['Total depreciation over the five years', 'dtot', true]]), 'Item') +
      '<p>A delivery truck costs ' + fmt(D.C3) + ' and has a residual value of ' + fmt(D.V3) + '. The company expects to drive it ' + H.commas(D.M) + ' miles. It drove the truck ' + H.commas(D.y1) + ' miles in Year 1 and ' + H.commas(D.y2) + ' miles in Year 2. Enter the rate per mile in dollars and cents, for example 0.35.</p>' +
      L.amtTable('Activity-based depreciation', [['Depreciation rate per mile', 'ar', false, true], ['Depreciation expense in Year 1', 'a1'], ['Depreciation expense in Year 2', 'a2'], ['Accumulated depreciation at the end of Year 2', 'a3'], ['Book value at the end of Year 2', 'a4']], 'Item');
  }
  function check2(D) {
    var r = [H.chk.dec('rt', 40, 0.06)];
    D.dd.forEach(function (x, i) { r.push(H.chk.amt('d' + (i + 1), x)); });
    r.push(H.chk.amt('dtot', D.C2 - D.Vr), H.chk.dec('ar', D.rate, 0.006), H.chk.amt('a1', D.a1), H.chk.amt('a2', D.a2), H.chk.amt('a3', D.a1 + D.a2), H.chk.amt('a4', D.C3 - D.a1 - D.a2));
    return H.tally(r);
  }
  function step3(D) {
    var h = D.ents.map(function (t, i) { return L.withAnalysis(L.jeBlock('e' + i, t.label, t.text, ACCTS), 'e' + i, t.label); }).join('');
    var am = D.am.map(function (c, i) { return '<tr><th scope="row">' + esc(c[0]) + '</th><td data-label="Treatment">' + H.select('am' + i, c[0] + ', treatment', ['Amortized', 'Not amortized']) + '</td></tr>'; }).join('');
    return '<p>Record each December 31 entry. Then decide whether each intangible asset is amortized.</p>' + h +
      '<table class="tb entry classify"><caption class="sr-only">Which intangible assets are amortized</caption><thead><tr><th scope="col">Intangible asset</th><th scope="col">Treatment</th></tr></thead><tbody>' + am + '</tbody></table>';
  }
  function check3(D) {
    var r = [];
    D.ents.forEach(function (t, i) { r = r.concat(L.checkJe('e' + i, t.lines[0].a, t.lines[1].a, t.lines[0].amt), L.checkAnalysis('e' + i, ACCTS, t.lines)); });
    D.am.forEach(function (c, i) { r.push(H.chk.sel('am' + i, c[1])); });
    return H.tally(r);
  }
  HW.start({ page: 'hw2', compute: compute, renderGiven: renderGiven, steps: [
    { n: 1, pts: 10, short: 'Straight-line depreciation', render: step1, check: check1 },
    { n: 2, pts: 10, short: 'Declining-balance and activity-based', render: step2, check: check2 },
    { n: 3, pts: 10, short: 'Depreciation and amortization entries', render: step3, check: check3 }
  ] });
})();
