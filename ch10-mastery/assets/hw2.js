(function () {
  var H = HW, L = HL, esc = H.esc, fmt = H.fmt;
  var ACCTS = C10.sub(['Cash', 'Dividends Payable', 'Common Stock', 'Additional Paid-in Capital', 'Retained Earnings', 'Treasury Stock', 'Dividends', 'Stock Dividends']);
  function n(x) { return x.toLocaleString('en-US'); }
  function compute(R, Y) {
    var A = R.step(200000, 500000, 50000), I = R.step(100000, 180000, 20000), T = R.step(4000, 12000, 4000), O = I - T;
    var dps = R.pick([0.25, 0.5, 0.75, 1]), DV = O * dps, RE0 = R.step(200000, 900000, 100000), NI = R.step(100000, 400000, 50000);
    var e0 = { label: 'Entry 1', text: '', lines: [{ a: 'Dividends', s: 'Dr', amt: DV }, { a: 'Dividends Payable', s: 'Cr', amt: DV }] };
    e0.text = 'On March 1, the board declared a cash dividend of $' + dps.toFixed(2) + ' per share on all shares outstanding. Record the declaration.';
    var e1 = { label: 'Entry 2', text: 'On April 1, the company paid the dividend to stockholders. Record the payment.', lines: [{ a: 'Dividends Payable', s: 'Dr', amt: DV }, { a: 'Cash', s: 'Cr', amt: DV }] };
    var pct = R.pick([5, 10, 15]), m = R.pick([20, 25, 30, 40]), par = R.pick([1, 2, 5]), NS = O * pct / 100;
    var s0 = { label: 'Entry 3', text: 'The company distributed a ' + pct + '% stock dividend on its ' + n(O) + ' common shares outstanding. The market price was $' + m + ' per share and the par value is $' + par + ' per share. Record the small stock dividend.', lines: [{ a: 'Stock Dividends', s: 'Dr', amt: NS * m }, { a: 'Common Stock', s: 'Cr', amt: NS * par }, { a: 'Additional Paid-in Capital', s: 'Cr', amt: NS * (m - par) }] };
    return { Y: Y, A: A, I: I, T: T, O: O, dps: dps, DV: DV, RE0: RE0, NI: NI, e0: e0, e1: e1, pct: pct, m: m, par: par, NS: NS, s0: s0 };
  }
  function renderGiven(D) { L.chartList(ACCTS); document.getElementById('givenBox').innerHTML = '<p class="hint-gen">All of your figures appear in the steps below.</p>'; }
  function step1(D) {
    return '<p>Highlands Mountain Brewing is authorized to issue ' + n(D.A) + ' shares of common stock. It has issued ' + n(D.I) + ' shares, and it holds ' + n(D.T) + ' of them as treasury stock.</p>' +
      L.amtTable('Share counts', [['Shares authorized but not yet issued', 's0', false, true], ['Shares outstanding', 's1', false, true]], 'Item') +
      '<table class="tb entry classify"><caption class="sr-only">Share concepts</caption><thead><tr><th scope="col">Question</th><th scope="col">Answer</th></tr></thead><tbody>' +
      '<tr><th scope="row">Dividends are paid on</th><td data-label="Answer">' + H.select('s2', 'Dividends are paid on', ['Outstanding shares', 'Issued shares', 'Authorized shares']) + '</td></tr>' +
      '<tr><th scope="row">Shares outstanding equal</th><td data-label="Answer">' + H.select('s3', 'Shares outstanding equal', ['Issued shares minus treasury shares', 'Authorized shares minus issued shares', 'Issued shares plus treasury shares']) + '</td></tr>' +
      '<tr><th scope="row">The number of authorized shares is stated in the</th><td data-label="Answer">' + H.select('s4', 'Where authorized shares are stated', ['Articles of incorporation', 'Income statement', 'Cash flow statement']) + '</td></tr></tbody></table>';
  }
  function check1(D) { return H.tally([H.chk.amt('s0', D.A - D.I), H.chk.amt('s1', D.O), H.chk.sel('s2', 'Outstanding shares'), H.chk.sel('s3', 'Issued shares minus treasury shares'), H.chk.sel('s4', 'Articles of incorporation')]); }
  function step2(D) {
    return '<p>The board of directors declares dividends. A dividend becomes a liability on the declaration date. Use the shares outstanding from Step 1.</p>' +
      L.withAnalysis(L.jeBlock('e0', D.e0.label, D.e0.text, ACCTS), 'e0', D.e0.label) +
      '<table class="tb entry classify"><caption class="sr-only">Record date</caption><thead><tr><th scope="col">Question</th><th scope="col">Answer</th></tr></thead><tbody><tr><th scope="row">On the record date (March 15), the company records</th><td data-label="Answer">' + H.select('g0', 'Entry on the record date', ['No entry', 'A debit to Dividends', 'A credit to Cash']) + '</td></tr></tbody></table>' +
      L.withAnalysis(L.jeBlock('e1', D.e1.label, D.e1.text, ACCTS), 'e1', D.e1.label) +
      '<p>Before the dividend, Retained Earnings was ' + fmt(D.RE0) + '. The company earned net income of ' + fmt(D.NI) + ' for the year and declared only the dividend above.</p>' +
      L.amtTable('Retained earnings', [['Dividends payable after the declaration (before payment)', 'g1'], ['Retained earnings at the end of the year', 'g2']], 'Item') +
      '<table class="tb entry classify"><caption class="sr-only">Dividend concepts</caption><thead><tr><th scope="col">Question</th><th scope="col">Answer</th></tr></thead><tbody><tr><th scope="row">Dividends payable is reported as</th><td data-label="Answer">' + H.select('g3', 'How dividends payable is reported', ['A current liability', 'An expense', 'Stockholders\u2019 equity']) + '</td></tr><tr><th scope="row">Declaring a cash dividend reduces</th><td data-label="Answer">' + H.select('g4', 'What a dividend reduces', ['Retained earnings', 'Net income', 'Common stock']) + '</td></tr></tbody></table>';
  }
  function check2(D) { return H.tally(L.checkJe('e0', 'Dividends', 'Dividends Payable', D.DV).concat(L.checkAnalysis('e0', ACCTS, D.e0.lines), [H.chk.sel('g0', 'No entry')], L.checkJe('e1', 'Dividends Payable', 'Cash', D.DV), L.checkAnalysis('e1', ACCTS, D.e1.lines), [H.chk.amt('g1', D.DV), H.chk.amt('g2', D.RE0 + D.NI - D.DV), H.chk.sel('g3', 'A current liability'), H.chk.sel('g4', 'Retained earnings')])); }
  function step3(D) {
    return '<p>A small stock dividend (less than about 20% to 25%) is recorded at the market value of the shares distributed. The debit goes to Stock Dividends, which reduces retained earnings.</p>' +
      L.withAnalysis(L.compoundBlock('s0', D.s0.label, D.s0.text, ACCTS, D.s0.lines), 's0', D.s0.label) +
      L.amtTable('Shares', [['New shares distributed', 'h0', false, true], ['Shares outstanding after the stock dividend', 'h1', false, true]], 'Item') +
      '<table class="tb entry classify"><caption class="sr-only">Effects of a stock dividend</caption><thead><tr><th scope="col">Effect of the stock dividend</th><th scope="col">Answer</th></tr></thead><tbody>' +
      '<tr><th scope="row">Total stockholders\u2019 equity</th><td data-label="Answer">' + H.select('h2', 'Total stockholders equity', ['No change', 'Increases', 'Decreases']) + '</td></tr>' +
      '<tr><th scope="row">Total assets</th><td data-label="Answer">' + H.select('h3', 'Total assets', ['No change', 'Increases', 'Decreases']) + '</td></tr>' +
      '<tr><th scope="row">Retained earnings</th><td data-label="Answer">' + H.select('h4', 'Retained earnings', ['Decreases', 'Increases', 'No change']) + '</td></tr>' +
      '<tr><th scope="row">Each stockholder\u2019s percentage ownership</th><td data-label="Answer">' + H.select('h5', 'Percentage ownership', ['No change', 'Increases', 'Decreases']) + '</td></tr></tbody></table>';
  }
  function check3(D) { return H.tally(L.checkCompound('s0', D.s0.lines).concat(L.checkAnalysis('s0', ACCTS, D.s0.lines), [H.chk.amt('h0', D.NS), H.chk.amt('h1', D.O + D.NS), H.chk.sel('h2', 'No change'), H.chk.sel('h3', 'No change'), H.chk.sel('h4', 'Decreases'), H.chk.sel('h5', 'No change')])); }
  HW.start({ page: 'hw2', compute: compute, renderGiven: renderGiven, steps: [
    { n: 1, pts: 12, short: 'Share counts', render: step1, check: check1 },
    { n: 2, pts: 12, short: 'Cash dividends', render: step2, check: check2 },
    { n: 3, pts: 11, short: 'Small stock dividends', render: step3, check: check3 }
  ] });
})();
