(function () {
  var H = HW, L = HL, esc = H.esc, fmt = H.fmt;
  var ACCTS = C10.sub(['Cash', 'Common Stock', 'Additional Paid-in Capital', 'Treasury Stock']);
  var AD = ['Advantage', 'Disadvantage'];
  var POOL = [['Stockholders can lose no more than the amount they invested', 0], ['Corporate earnings are taxed, and then dividends are taxed again', 1], ['Ownership can be transferred easily by selling shares', 0], ['The company must meet extensive government reporting requirements', 1], ['It is easier to raise money from many outside investors', 0], ['The owners pay tax a second time on the dividends they receive', 1], ['Owners are not personally responsible for the company\u2019s debts', 0], ['The company must file more paperwork than a sole proprietorship', 1]];
  function compute(R, Y) {
    var pool = C10.shuffle(R, POOL).slice(0, 6);
    var P = R.step(100000, 500000, 100000), ct = R.pick([20, 25]), sv = R.pick([10, 15, 20]);
    var CT = P * ct / 100, DV = P - CT, ST = DV * sv / 100, TT = CT + ST, INV = R.step(10000, 50000, 10000);
    var s1 = R.step(1000, 5000, 1000), p1 = R.pick([10, 12, 15, 20, 25]);
    var s2 = R.step(1000, 5000, 1000), par = R.pick([1, 2, 5]), p2 = par + R.pick([3, 5, 8, 10, 12]);
    var e0 = { label: 'Entry 1', text: 'The company issued ' + s1.toLocaleString('en-US') + ' shares of no-par common stock for ' + fmt(p1) + ' per share in cash.', lines: [{ a: 'Cash', s: 'Dr', amt: s1 * p1 }, { a: 'Common Stock', s: 'Cr', amt: s1 * p1 }] };
    var e1 = { label: 'Entry 2', text: 'The company issued ' + s2.toLocaleString('en-US') + ' shares of ' + fmt(par) + ' par value common stock for ' + fmt(p2) + ' per share in cash.', lines: [{ a: 'Cash', s: 'Dr', amt: s2 * p2 }, { a: 'Common Stock', s: 'Cr', amt: s2 * par }, { a: 'Additional Paid-in Capital', s: 'Cr', amt: s2 * (p2 - par) }] };
    var I0 = R.step(20000, 60000, 10000), nb = R.step(1000, 4000, 1000), c = R.pick([20, 25, 30, 40]), d = R.pick([2, 3, 4, 5]);
    var t0 = { label: 'Entry 3', text: 'The company purchased ' + nb.toLocaleString('en-US') + ' shares of its own common stock for ' + fmt(c) + ' per share in cash.', lines: [{ a: 'Treasury Stock', s: 'Dr', amt: nb * c }, { a: 'Cash', s: 'Cr', amt: nb * c }] };
    var t1 = { label: 'Entry 4', text: 'The company later resold all ' + nb.toLocaleString('en-US') + ' of the treasury shares for ' + fmt(c + d) + ' per share in cash.', lines: [{ a: 'Cash', s: 'Dr', amt: nb * (c + d) }, { a: 'Treasury Stock', s: 'Cr', amt: nb * c }, { a: 'Additional Paid-in Capital', s: 'Cr', amt: nb * d }] };
    return { Y: Y, pool: pool, P: P, ct: ct, sv: sv, CT: CT, DV: DV, ST: ST, TT: TT, INV: INV, s1: s1, p1: p1, s2: s2, par: par, p2: p2, e0: e0, e1: e1, I0: I0, nb: nb, c: c, d: d, t0: t0, t1: t1 };
  }
  function renderGiven(D) { L.chartList(ACCTS); document.getElementById('givenBox').innerHTML = '<p class="hint-gen">All of your figures appear in the steps below.</p>'; }
  function step1(D) {
    var rows = D.pool.map(function (c, i) { return '<tr><th scope="row">' + esc(c[0]) + '</th><td data-label="Type">' + H.select('f' + i, 'Statement ' + (i + 1) + ', advantage or disadvantage', AD) + '</td></tr>'; }).join('');
    return '<p>Smoky Mountain Trail Supply is deciding whether to operate as a corporation. Classify each feature of the corporate form as an advantage or a disadvantage.</p>' +
      '<table class="tb entry classify"><caption class="sr-only">Features of a corporation</caption><thead><tr><th scope="col">Feature</th><th scope="col">Type</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<p>The corporation earns ' + fmt(D.P) + ' before income taxes. The corporate tax rate is ' + D.ct + '%. It pays all of its after-tax earnings to stockholders as dividends, and the stockholders pay tax of ' + D.sv + '% on the dividends they receive.</p>' +
      L.amtTable('Double taxation', [['Income tax paid by the corporation', 'a0'], ['Dividends paid to stockholders', 'a1'], ['Tax paid by the stockholders on the dividends', 'a2'], ['Total tax paid on the earnings', 'a3']], 'Item') +
      '<p>A stockholder invested ' + fmt(D.INV) + ' in the corporation. The corporation fails and owes creditors far more than its assets are worth.</p>' +
      L.amtTable('Limited liability', [['Most that the stockholder can lose', 'a4']], 'Item');
  }
  function check1(D) { return H.tally(D.pool.map(function (c, i) { return H.chk.sel('f' + i, AD[c[1]]); }).concat([H.chk.amt('a0', D.CT), H.chk.amt('a1', D.DV), H.chk.amt('a2', D.ST), H.chk.amt('a3', D.TT), H.chk.amt('a4', D.INV)])); }
  function step2(D) {
    return '<p>Smoky Mountain Trail Supply issues common stock. If the stock has a par value, the company records the par value in Common Stock and the rest in Additional Paid-in Capital. Stock with no par value is recorded entirely in Common Stock.</p>' +
      L.withAnalysis(L.jeBlock('e0', D.e0.label, D.e0.text, ACCTS), 'e0', D.e0.label) +
      L.withAnalysis(L.compoundBlock('e1', D.e1.label, D.e1.text, ACCTS, D.e1.lines), 'e1', D.e1.label) +
      L.amtTable('Paid-in capital', [['Total Common Stock after both entries', 'b0'], ['Additional Paid-in Capital after both entries', 'b1'], ['Total paid-in capital after both entries', 'b2']], 'Item') +
      '<table class="tb entry classify"><caption class="sr-only">Concepts</caption><thead><tr><th scope="col">Question</th><th scope="col">Answer</th></tr></thead><tbody><tr><th scope="row">Stated value is recorded the same way as</th><td data-label="Answer">' + H.select('b3', 'Stated value is treated like', ['Par value', 'No-par value', 'Treasury stock']) + '</td></tr><tr><th scope="row">Issuing stock reports a gain or loss in the income statement</th><td data-label="Answer">' + H.select('b4', 'Gain or loss on issuing stock', ['Never', 'Always', 'Only above par']) + '</td></tr></tbody></table>';
  }
  function check2(D) { return H.tally(L.checkJe('e0', 'Cash', 'Common Stock', D.s1 * D.p1).concat(L.checkAnalysis('e0', ACCTS, D.e0.lines), L.checkCompound('e1', D.e1.lines), L.checkAnalysis('e1', ACCTS, D.e1.lines), [H.chk.amt('b0', D.s1 * D.p1 + D.s2 * D.par), H.chk.amt('b1', D.s2 * (D.p2 - D.par)), H.chk.amt('b2', D.s1 * D.p1 + D.s2 * D.p2), H.chk.sel('b3', 'Par value'), H.chk.sel('b4', 'Never')])); }
  function step3(D) {
    return '<p>The company has ' + D.I0.toLocaleString('en-US') + ' shares issued and outstanding. It buys back some shares and later resells them. Treasury stock is recorded at cost.</p>' +
      L.withAnalysis(L.jeBlock('t0', D.t0.label, D.t0.text, ACCTS), 't0', D.t0.label) +
      L.amtTable('After the purchase', [['Shares outstanding after the purchase', 'c0', false, true], ['Total stockholders\u2019 equity changes by (enter the decrease as a positive number)', 'c1']], 'Item') +
      L.withAnalysis(L.compoundBlock('t1', D.t1.label, D.t1.text, ACCTS, D.t1.lines), 't1', D.t1.label) +
      '<table class="tb entry classify"><caption class="sr-only">Treasury stock concepts</caption><thead><tr><th scope="col">Question</th><th scope="col">Answer</th></tr></thead><tbody>' +
      '<tr><th scope="row">Treasury stock is reported as</th><td data-label="Answer">' + H.select('d0', 'Treasury stock is reported as', ['A reduction of stockholders\u2019 equity', 'An asset', 'A liability']) + '</td></tr>' +
      '<tr><th scope="row">The extra amount received when treasury stock is resold above cost is</th><td data-label="Answer">' + H.select('d1', 'Extra amount from resale', ['Added to Additional Paid-in Capital', 'A gain in the income statement', 'Added to Treasury Stock']) + '</td></tr>' +
      '<tr><th scope="row">Treasury shares receive dividends</th><td data-label="Answer">' + H.select('d2', 'Treasury shares and dividends', ['No', 'Yes']) + '</td></tr></tbody></table>';
  }
  function check3(D) { return H.tally(L.checkJe('t0', 'Treasury Stock', 'Cash', D.nb * D.c).concat(L.checkAnalysis('t0', ACCTS, D.t0.lines), [H.chk.amt('c0', D.I0 - D.nb), H.chk.amt('c1', D.nb * D.c)], L.checkCompound('t1', D.t1.lines), L.checkAnalysis('t1', ACCTS, D.t1.lines), [H.chk.sel('d0', 'A reduction of stockholders\u2019 equity'), H.chk.sel('d1', 'Added to Additional Paid-in Capital'), H.chk.sel('d2', 'No')])); }
  HW.start({ page: 'hw1', compute: compute, renderGiven: renderGiven, steps: [
    { n: 1, pts: 12, short: 'The corporate form', render: step1, check: check1 },
    { n: 2, pts: 12, short: 'Issuing common stock', render: step2, check: check2 },
    { n: 3, pts: 11, short: 'Treasury stock', render: step3, check: check3 }
  ] });
})();
