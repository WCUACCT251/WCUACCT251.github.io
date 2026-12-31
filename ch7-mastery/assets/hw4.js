(function () {
  var H = HW, L = HL, esc = H.esc, fmt = H.fmt;
  var NA = 'Cullowhee Coffee Roasters', NB = 'Smoky Mountain Outfitters';
  function pct(x) { return x * 100; }
  function compute(R, Y) {
    var A, B, k = 0;
    for (; ;) {
      k++;
      var sA = R.step(2000000, 6000000, 100000), pmA = R.pick([0.08, 0.09, 0.10, 0.11, 0.12, 0.13, 0.14]), bA = R.step(1500000, 5000000, 100000), eA = bA + R.step(100000, 800000, 100000);
      var sB = R.step(3000000, 9000000, 100000), pmB = R.pick([0.03, 0.04, 0.05, 0.06, 0.07]), bB = R.step(1500000, 5000000, 100000), eB = bB + R.step(100000, 800000, 100000);
      A = { n: NA, s: sA, ni: Math.round(sA * pmA), b: bA, e: eA }; B = { n: NB, s: sB, ni: Math.round(sB * pmB), b: bB, e: eB };
      [A, B].forEach(function (c) { c.avg = (c.b + c.e) / 2; c.roa = c.ni / c.avg; c.pm = c.ni / c.s; c.at = c.s / c.avg; });
      if (Math.abs(A.roa - B.roa) >= 0.01 && Math.abs(A.at - B.at) >= 0.15 && B.at > A.at && A.pm > B.pm && A.roa < 0.4 && B.roa < 0.4 && k < 500) break;
      if (k >= 500) break;
    }
    var dc = 40000 * R.ri(6, 15), ev = 0, resv = R.step(10000, 40000, 5000);
    var depr = (dc) / 5, depr2 = dc / 8;
    var inc = depr - depr2, ni2 = A.ni + inc, roa2 = ni2 / A.avg;
    return { Y: Y, A: A, B: B, dc: dc, depr: depr, depr2: depr2, inc: inc, ni2: ni2, roa2: roa2 };
  }
  function renderGiven(D) { document.getElementById('givenBox').innerHTML = '<p class="hint-gen">All of your figures appear in the steps below.</p>'; }
  function data(D) {
    function row(c) { return '<tr><th scope="row">' + esc(c.n) + '</th><td class="num" data-label="Net sales">' + fmt(c.s) + '</td><td class="num" data-label="Net income">' + fmt(c.ni) + '</td><td class="num" data-label="Total assets, beginning">' + fmt(c.b) + '</td><td class="num" data-label="Total assets, ending">' + fmt(c.e) + '</td></tr>'; }
    return '<table class="tb entry"><caption class="sr-only">Selected financial data for ' + NA + ' and ' + NB + '</caption><thead><tr><th scope="col">Company</th><th scope="col" class="num">Net sales</th><th scope="col" class="num">Net income</th><th scope="col" class="num">Total assets, beginning</th><th scope="col" class="num">Total assets, ending</th></tr></thead><tbody>' + row(D.A) + row(D.B) + '</tbody></table>';
  }
  var WHICH = function (D) { return [NA, NB]; };
  function step1(D) {
    return '<p>Use the data below for both steps. Enter each percentage rounded to one decimal place, for example 7.9 for 7.9%.</p>' + data(D) +
      L.amtTable('Return on assets', [['Average total assets, ' + NA, 'a1'], ['Return on assets, ' + NA + ' (percent)', 'r1', false, true], ['Average total assets, ' + NB, 'a2'], ['Return on assets, ' + NB + ' (percent)', 'r2', false, true]], 'Item') +
      '<table class="tb entry classify"><caption class="sr-only">Which company is more profitable</caption><thead><tr><th scope="col">Question</th><th scope="col">Answer</th></tr></thead><tbody><tr><th scope="row">Which company earns more net income for each dollar invested in assets?</th><td data-label="Answer">' + H.select('w1', 'Company with the higher return on assets', WHICH(D)) + '</td></tr></tbody></table>';
  }
  function check1(D) { return H.tally([H.chk.amt('a1', D.A.avg), H.chk.dec('r1', pct(D.A.roa), 0.06), H.chk.amt('a2', D.B.avg), H.chk.dec('r2', pct(D.B.roa), 0.06), H.chk.sel('w1', D.A.roa > D.B.roa ? NA : NB)]); }
  function step2(D) {
    return '<p>Now separate return on assets into profit margin and asset turnover. Enter profit margin as a percent rounded to one decimal place. Enter asset turnover as a number rounded to two decimal places, for example 0.48.</p>' + data(D) +
      L.amtTable('Profit margin and asset turnover', [['Profit margin, ' + NA + ' (percent)', 'p1', false, true], ['Asset turnover, ' + NA + ' (times)', 't1', false, true], ['Profit margin, ' + NB + ' (percent)', 'p2', false, true], ['Asset turnover, ' + NB + ' (times)', 't2', false, true]], 'Item') +
      '<table class="tb entry classify"><caption class="sr-only">Comparison of the two companies</caption><thead><tr><th scope="col">Question</th><th scope="col">Answer</th></tr></thead><tbody>' +
      '<tr><th scope="row">Which company earns more net income from each dollar of sales?</th><td data-label="Answer">' + H.select('w2', 'Company with the higher profit margin', WHICH(D)) + '</td></tr>' +
      '<tr><th scope="row">Which company produces more sales from each dollar of assets?</th><td data-label="Answer">' + H.select('w3', 'Company with the higher asset turnover', WHICH(D)) + '</td></tr></tbody></table>';
  }
  function check2(D) { return H.tally([H.chk.dec('p1', pct(D.A.pm), 0.06), H.chk.dec('t1', D.A.at, 0.006), H.chk.dec('p2', pct(D.B.pm), 0.06), H.chk.dec('t2', D.B.at, 0.006), H.chk.sel('w2', D.A.pm > D.B.pm ? NA : NB), H.chk.sel('w3', D.A.at > D.B.at ? NA : NB)]); }
  function step3(D) {
    return '<p>' + NA + ' depreciates equipment that cost ' + fmt(D.dc) + '. The equipment has no residual value and uses straight-line depreciation over a five-year life. Management is considering a change in estimate that would lengthen the life to eight years. Assume that the change takes effect at the start of the year, that sales, total assets, and all other expenses stay the same, and ignore income taxes. Use the net income and average total assets of ' + NA + ' from Steps 1 and 2.</p>' +
      L.amtTable('Effect of the change in estimate', [['Annual depreciation with the five-year life', 'x1'], ['Annual depreciation with the eight-year life', 'x2'], ['Increase in net income from the change', 'x3'], ['Net income after the change', 'x4'], ['Return on assets after the change (percent)', 'x5', false, true]], 'Item') +
      '<table class="tb entry classify"><caption class="sr-only">Effect on the ratio</caption><thead><tr><th scope="col">Question</th><th scope="col">Answer</th></tr></thead><tbody><tr><th scope="row">How does the longer life affect return on assets?</th><td data-label="Answer">' + H.select('x6', 'Effect on return on assets', ['Increase', 'Decrease', 'No change']) + '</td></tr></tbody></table>';
  }
  function check3(D) { return H.tally([H.chk.amt('x1', D.depr), H.chk.amt('x2', D.depr2), H.chk.amt('x3', D.inc), H.chk.amt('x4', D.ni2), H.chk.dec('x5', pct(D.roa2), 0.06), H.chk.sel('x6', 'Increase')]); }
  HW.start({ page: 'hw4', compute: compute, renderGiven: renderGiven, steps: [
    { n: 1, pts: 7, short: 'Return on assets', render: step1, check: check1 },
    { n: 2, pts: 7, short: 'Profit margin and asset turnover', render: step2, check: check2 },
    { n: 3, pts: 6, short: 'Impact of estimates', render: step3, check: check3 }
  ] });
})();
