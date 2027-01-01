(function () {
  var H = HW, L = HL, esc = H.esc, fmt = H.fmt;
  var ACCTS = C10.sub(['Cash', 'Common Stock', 'Additional Paid-in Capital', 'Retained Earnings', 'Treasury Stock', 'Dividends']);
  function n(x) { return x.toLocaleString('en-US'); }
  function compute(R, Y) {
    var CS = R.step(100000, 500000, 50000), AP = R.step(200000, 900000, 50000), RE0 = R.step(300000, 900000, 100000), NI = R.step(100000, 400000, 50000), DV = R.step(20000, 100000, 20000), TS = R.step(20000, 100000, 20000);
    var avg = R.step(500000, 2000000, 100000), roe = R.pick([8, 10, 12, 15, 20, 25]), NI2 = avg * roe / 100, d = R.step(20000, 100000, 20000), B = avg - d, E = avg + d;
    var dps = R.pick([1, 2, 3, 4]), pr = R.pick([20, 25, 40, 50]), dy = dps / pr * 100;
    var sh = R.step(100000, 500000, 100000), eps = R.pick([1, 1.25, 1.5, 2, 2.5, 3, 4]), NI3 = sh * eps, pe = R.pick([8, 10, 12, 15, 20]), px = eps * pe;
    return { Y: Y, CS: CS, AP: AP, RE0: RE0, NI: NI, DV: DV, TS: TS, avg: avg, roe: roe, NI2: NI2, B: B, E: E, dps: dps, pr: pr, dy: dy, sh: sh, eps: eps, NI3: NI3, pe: pe, px: px };
  }
  function renderGiven(D) { document.getElementById('givenBox').innerHTML = '<p class="hint-gen">All of your figures appear in the steps below.</p>'; }
  function step1(D) {
    return '<p>Nantahala Gear Works reports these amounts at year-end. Prepare the stockholders\u2019 equity section of the balance sheet.</p>' +
      '<table class="tb"><caption>Selected amounts</caption><thead><tr><th scope="col">Item</th><th scope="col" class="num">Amount</th></tr></thead><tbody><tr><th scope="row">Common Stock</th><td class="num">' + fmt(D.CS) + '</td></tr><tr><th scope="row">Additional Paid-in Capital</th><td class="num">' + fmt(D.AP) + '</td></tr><tr><th scope="row">Retained Earnings, beginning of the year</th><td class="num">' + fmt(D.RE0) + '</td></tr><tr><th scope="row">Net income for the year</th><td class="num">' + fmt(D.NI) + '</td></tr><tr><th scope="row">Dividends declared during the year</th><td class="num">' + fmt(D.DV) + '</td></tr><tr><th scope="row">Treasury Stock, at cost</th><td class="num">' + fmt(D.TS) + '</td></tr></tbody></table>' +
      L.amtTable('Stockholders\u2019 equity section', [['Total paid-in capital', 'a0'], ['Retained earnings, end of the year', 'a1'], ['Total stockholders\u2019 equity', 'a2']], 'Item') +
      '<table class="tb entry classify"><caption class="sr-only">Equity concepts</caption><thead><tr><th scope="col">Question</th><th scope="col">Answer</th></tr></thead><tbody><tr><th scope="row">Treasury stock is reported as</th><td data-label="Answer">' + H.select('a3', 'Treasury stock presentation', ['A deduction within stockholders\u2019 equity', 'An asset', 'Paid-in capital']) + '</td></tr><tr><th scope="row">Paid-in capital is the amount</th><td data-label="Answer">' + H.select('a4', 'Paid-in capital is', ['Invested by stockholders', 'Earned by the company', 'Owed to creditors']) + '</td></tr></tbody></table>';
  }
  function check1(D) { return H.tally([H.chk.amt('a0', D.CS + D.AP), H.chk.amt('a1', D.RE0 + D.NI - D.DV), H.chk.amt('a2', D.CS + D.AP + D.RE0 + D.NI - D.DV - D.TS), H.chk.sel('a3', 'A deduction within stockholders\u2019 equity'), H.chk.sel('a4', 'Invested by stockholders')]); }
  function step2(D) {
    return '<p>A company reported net income of ' + fmt(D.NI2) + '. Stockholders\u2019 equity was ' + fmt(D.B) + ' at the beginning of the year and ' + fmt(D.E) + ' at the end of the year. Round percentages to one decimal place, such as 12.5.</p>' +
      L.amtTable('Return on equity', [['Average stockholders\u2019 equity', 'b0']], 'Item') +
      '<table class="tb entry narrow"><caption class="sr-only">Return on equity</caption><thead><tr><th scope="col">Item</th><th scope="col" class="num">Percent</th></tr></thead><tbody><tr><th scope="row">Return on equity (percent)</th><td>' + H.plain('b1', 'Return on equity percent') + '</td></tr></tbody></table>' +
      '<p>The company paid dividends of ' + fmt(D.dps) + ' per share. Its stock price is ' + fmt(D.pr) + ' per share.</p>' +
      '<table class="tb entry narrow"><caption class="sr-only">Dividend yield</caption><thead><tr><th scope="col">Item</th><th scope="col" class="num">Percent</th></tr></thead><tbody><tr><th scope="row">Dividend yield (percent)</th><td>' + H.plain('b2', 'Dividend yield percent') + '</td></tr></tbody></table>' +
      '<table class="tb entry classify"><caption class="sr-only">Interpretation</caption><thead><tr><th scope="col">Question</th><th scope="col">Answer</th></tr></thead><tbody><tr><th scope="row">Return on equity measures</th><td data-label="Answer">' + H.select('b3', 'Return on equity measures', ['Profit earned per dollar of stockholders\u2019 equity', 'Dividends relative to the stock price', 'Profit per share']) + '</td></tr><tr><th scope="row">Dividend yield measures</th><td data-label="Answer">' + H.select('b4', 'Dividend yield measures', ['Dividends relative to the stock price', 'Profit earned per dollar of stockholders\u2019 equity', 'Profit per share']) + '</td></tr></tbody></table>';
  }
  function check2(D) { return H.tally([H.chk.amt('b0', D.avg), H.chk.dec('b1', D.roe), H.chk.dec('b2', D.dy), H.chk.sel('b3', 'Profit earned per dollar of stockholders\u2019 equity'), H.chk.sel('b4', 'Dividends relative to the stock price')]); }
  function step3(D) {
    return '<p>A company reported net income of ' + fmt(D.NI3) + ' and had ' + n(D.sh) + ' shares of common stock outstanding all year. It has no preferred stock. Its stock price at year-end is $' + D.px.toFixed(2) + ' per share. Round to two decimal places for EPS and one decimal place for the price-earnings ratio.</p>' +
      '<table class="tb entry narrow"><caption class="sr-only">EPS and price-earnings ratio</caption><thead><tr><th scope="col">Item</th><th scope="col" class="num">Amount</th></tr></thead><tbody><tr><th scope="row">Earnings per share</th><td>' + H.plain('c0', 'Earnings per share') + '</td></tr><tr><th scope="row">Price-earnings ratio</th><td>' + H.plain('c1', 'Price-earnings ratio') + '</td></tr></tbody></table>' +
      '<table class="tb entry classify"><caption class="sr-only">Interpretation</caption><thead><tr><th scope="col">Question</th><th scope="col">Answer</th></tr></thead><tbody>' +
      '<tr><th scope="row">If the company buys back shares and net income does not change, earnings per share</th><td data-label="Answer">' + H.select('c2', 'Effect of a buyback on EPS', ['Increases', 'Decreases', 'Does not change']) + '</td></tr>' +
      '<tr><th scope="row">A high price-earnings ratio suggests that investors</th><td data-label="Answer">' + H.select('c3', 'A high price-earnings ratio', ['Expect higher future earnings growth', 'Expect the company to fail', 'Receive large dividends']) + '</td></tr>' +
      '<tr><th scope="row">The shares used in EPS are the shares</th><td data-label="Answer">' + H.select('c4', 'Shares used in EPS', ['Outstanding', 'Authorized', 'Held in treasury']) + '</td></tr></tbody></table>';
  }
  function check3(D) { return H.tally([H.chk.dec('c0', D.eps, 0.011), H.chk.dec('c1', D.pe), H.chk.sel('c2', 'Increases'), H.chk.sel('c3', 'Expect higher future earnings growth'), H.chk.sel('c4', 'Outstanding')]); }
  HW.start({ page: 'hw3', compute: compute, renderGiven: renderGiven, steps: [
    { n: 1, pts: 10, short: 'Equity section', render: step1, check: check1 },
    { n: 2, pts: 10, short: 'ROE and dividend yield', render: step2, check: check2 },
    { n: 3, pts: 10, short: 'EPS and price-earnings', render: step3, check: check3 }
  ] });
})();
