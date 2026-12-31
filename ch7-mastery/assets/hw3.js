(function () {
  var H = HW, L = HL, esc = H.esc, fmt = H.fmt;
  var ACCTS = C7.sub(['Cash', 'Equipment', 'Accumulated Depreciation', 'Depreciation Expense', 'Gain on Disposal', 'Loss on Disposal', 'Accounts Receivable', 'Repairs and Maintenance Expense']);
  var SIDES = [{ s: 'Dr' }, { s: 'Dr' }, { s: 'Dr' }, { s: 'Cr' }, { s: 'Cr' }];
  var MD = { 3: 'March 31', 6: 'June 30', 9: 'September 30' };
  function compute(R, Y) {
    var N = R.pick([5, 6, 8]), A = R.step(6000, 14000, 1000), V = R.step(4000, 10000, 1000), C = V + A * N, m = R.pick([3, 6, 9]), y = R.pick([2, 3, 4]);
    var part = A * m / 12, acc = y * A + part, bv = C - acc, sign = R.pick([-1, 1]), delta = R.step(1000, 5000, 500), S = bv + sign * delta;
    var e1 = { label: 'Entry 1', text: 'Update depreciation on the mower truck from January 1 to the date of the sale.', lines: [{ a: 'Depreciation Expense', s: 'Dr', amt: part }, { a: 'Accumulated Depreciation', s: 'Cr', amt: part }] };
    var lines = [{ a: 'Cash', s: 'Dr', amt: S }, { a: 'Accumulated Depreciation', s: 'Dr', amt: acc }];
    if (sign < 0) lines.push({ a: 'Loss on Disposal', s: 'Dr', amt: delta });
    lines.push({ a: 'Equipment', s: 'Cr', amt: C });
    if (sign > 0) lines.push({ a: 'Gain on Disposal', s: 'Cr', amt: delta });
    var e2 = { label: 'Entry 2', text: 'The company sold the mower truck for ' + fmt(S) + ' in cash on ' + MD[m] + '.', lines: lines };
    // step 3: two retirements
    var c1 = R.step(8000, 30000, 1000), c2 = R.step(20000, 60000, 1000), ac2 = c2 - R.step(3000, 12000, 1000);
    var e3 = { label: 'Entry 3', text: 'The company retired a fully depreciated trimmer that cost ' + fmt(c1) + '. The trimmer has no residual value, and the company received nothing for it.', lines: [{ a: 'Accumulated Depreciation', s: 'Dr', amt: c1 }, { a: 'Equipment', s: 'Cr', amt: c1 }] };
    var e4 = { label: 'Entry 4', text: 'A storm destroyed a chipper that cost ' + fmt(c2) + '. Accumulated depreciation was ' + fmt(ac2) + ' at the date of the storm. The company has no insurance and received nothing.', lines: [{ a: 'Accumulated Depreciation', s: 'Dr', amt: ac2 }, { a: 'Loss on Disposal', s: 'Dr', amt: c2 - ac2 }, { a: 'Equipment', s: 'Cr', amt: c2 }] };
    return { Y: Y, N: N, A: A, V: V, C: C, m: m, y: y, part: part, acc: acc, bv: bv, sign: sign, delta: delta, S: S, e1: e1, e2: e2, e3: e3, e4: e4 };
  }
  function renderGiven(D) { L.chartList(ACCTS); document.getElementById('givenBox').innerHTML = '<p class="hint-gen">All of your figures appear in the steps below.</p>'; }
  function facts(rows) { return '<table class="tb entry narrow"><caption class="sr-only">Facts about the asset</caption><thead><tr><th scope="col">Fact</th><th scope="col" class="num">Amount</th></tr></thead><tbody>' + rows.map(function (r) { return '<tr><th scope="row">' + esc(r[0]) + '</th><td class="num" data-label="Amount">' + r[1] + '</td></tr>'; }).join('') + '</tbody></table>'; }
  function step1(D) {
    return '<p>Western Ridge Landscaping bought a mower truck on January 1, ' + (H.YEAR - D.y) + '. It uses straight-line depreciation with a December 31 year-end, and it has recorded depreciation for ' + D.y + ' full years. The company sold the truck on ' + MD[D.m] + ', ' + H.YEAR + '.</p>' +
      facts([['Cost of the truck', fmt(D.C)], ['Estimated residual value', fmt(D.V)], ['Estimated service life', D.N + ' years']]) +
      L.withAnalysis(L.jeBlock('e0', D.e1.label, D.e1.text, ACCTS), 'e0', D.e1.label) +
      L.amtTable('At the date of the sale', [['Accumulated depreciation after Entry 1', 'b1'], ['Book value of the truck at the date of the sale', 'b2']], 'Item');
  }
  function check1(D) { return H.tally(L.checkJe('e0', D.e1.lines[0].a, D.e1.lines[1].a, D.part).concat(L.checkAnalysis('e0', ACCTS, D.e1.lines), [H.chk.amt('b1', D.acc), H.chk.amt('b2', D.bv)])); }
  function step2(D) {
    return '<p>Use the truck from Step 1. Decide whether the sale produced a gain or a loss, find the amount, and record the sale. The entry may need three, four, or five lines, so use only the rows you need and leave the others blank.</p>' +
      '<table class="tb entry classify"><caption class="sr-only">Gain or loss</caption><thead><tr><th scope="col">Question</th><th scope="col">Answer</th></tr></thead><tbody><tr><th scope="row">Did the sale produce a gain or a loss?</th><td data-label="Answer">' + H.select('gl', 'Gain or loss on the sale', ['Gain', 'Loss']) + '</td></tr></tbody></table>' +
      L.amtTable('Gain or loss', [['Amount of the gain or loss', 'gla']], 'Item') +
      L.withAnalysis(L.compoundBlock('e1', D.e2.label, D.e2.text, ACCTS, SIDES), 'e1', D.e2.label);
  }
  function check2(D) {
    var lines = D.e2.lines;
    return H.tally([H.chk.sel('gl', D.sign > 0 ? 'Gain' : 'Loss'), H.chk.amt('gla', D.delta)].concat(checkFlex('e1', SIDES, lines), L.checkAnalysis('e1', ACCTS, lines)));
  }
  /* compound check with spare rows: each row has a fixed side; a blank row is correct only when no expected line on that side is still missing */
  function checkFlex(p, sides, lines) {
    var used = {}, res = [], blanks = { Dr: [], Cr: [] }, matched = { Dr: 0, Cr: 0 }, want = { Dr: 0, Cr: 0 }, out = [];
    lines.forEach(function (l) { want[l.s]++; });
    sides.forEach(function (sd, i) {
      var side = sd.s, el = H.$(p + '_a' + i), v = el.value, amtId = side === 'Dr' ? p + '_d' + i : p + '_c' + i, otherId = side === 'Dr' ? p + '_c' + i : p + '_d' + i;
      var elA = H.$(amtId), elO = H.$(otherId), n = parseFloat(String(elA.value).replace(/,/g, '')), no = parseFloat(String(elO.value).replace(/,/g, ''));
      if (v === '' && isNaN(n) && isNaN(no)) { blanks[side].push([el, elA, elO]); return; }
      var match = null;
      lines.forEach(function (e, j) { if (match === null && !used[j] && e.s === side && H.canon(e.a) === H.canon(v)) match = j; });
      if (match !== null) { used[match] = true; matched[side]++; }
      res.push(H.mark(el, match !== null), H.mark(elA, match !== null && !isNaN(n) && Math.round(n) === Math.round(lines[match].amt)), H.mark(elO, isNaN(no) || Math.round(no) === 0));
    });
    ['Dr', 'Cr'].forEach(function (side) {
      var missing = want[side] - matched[side];
      blanks[side].forEach(function (b, k) { var bad = k < missing; b.forEach(function (e) { res.push(H.mark(e, !bad)); }); });
    });
    return res;
  }
  function step3(D) {
    return '<p>Record each retirement. A retirement is a disposal in which the company receives no cash.</p>' +
      L.withAnalysis(L.jeBlock('e2', D.e3.label, D.e3.text, ACCTS), 'e2', D.e3.label) +
      L.withAnalysis(L.compoundBlock('e3', D.e4.label, D.e4.text, ACCTS, D.e4.lines), 'e3', D.e4.label);
  }
  function check3(D) { return H.tally(L.checkJe('e2', D.e3.lines[0].a, D.e3.lines[1].a, D.e3.lines[0].amt).concat(L.checkAnalysis('e2', ACCTS, D.e3.lines), L.checkCompound('e3', D.e4.lines), L.checkAnalysis('e3', ACCTS, D.e4.lines))); }
  HW.start({ page: 'hw3', compute: compute, renderGiven: renderGiven, steps: [
    { n: 1, pts: 10, short: 'Update depreciation and find book value', render: step1, check: check1 },
    { n: 2, pts: 10, short: 'Sale of the truck', render: step2, check: check2 },
    { n: 3, pts: 10, short: 'Retirements', render: step3, check: check3 }
  ] });
})();
