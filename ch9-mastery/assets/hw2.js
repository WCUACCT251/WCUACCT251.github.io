(function () {
  var H = HW, L = HL, esc = H.esc, fmt = H.fmt;
  var ACCTS = C9.sub(['Cash', 'Bonds Payable', 'Discount on Bonds Payable', 'Premium on Bonds Payable', 'Interest Expense', 'Interest Payable', 'Notes Payable']);
  var PRICE = ['Discount', 'Face amount', 'Premium'];
  var TERMS = ['Secured bond', 'Unsecured bond', 'Term bond', 'Serial bond', 'Callable bond', 'Convertible bond'];
  var DEFS = [['Backed by specific assets that the issuer pledges as collateral', 'Secured bond'], ['The principal is repaid in installments over a series of years', 'Serial bond'], ['The issuer may repay the bonds early at a set price', 'Callable bond'], ['The investor may exchange each bond for shares of common stock', 'Convertible bond'], ['The full principal is repaid on a single maturity date', 'Term bond'], ['Not backed by specific assets, only the issuer\u2019s general credit', 'Unsecured bond']];
  var PAIRS = [[8, 6], [9, 8], [7, 5], [10, 8], [7, 7], [6, 6], [9, 9], [6, 7], [5, 7], [6, 8], [7, 9]];
  function pct(x) { return x + '%'; }
  function compute(R, Y) {
    // step 1
    var all = C9.shuffle(R, PAIRS).map(function (p) { var mk = p[0], st = p[1]; return [st, mk, st < mk ? 0 : st === mk ? 1 : 2]; });
    var pick = [];
    [0, 1, 2].forEach(function (k) { all.filter(function (p) { return p[2] === k; }).slice(0, 2).forEach(function (p) { pick.push(p); }); });
    var sc = C9.shuffle(R, pick);
    var defs = C9.shuffle(R, DEFS).slice(0, 4);
    // step 2
    var F = R.step(200000, 900000, 100000), rs = R.pick([6, 7, 8, 9]), Yr = R.pick([5, 10, 15, 20]), IP = Math.round(F * rs / 200), NP = Yr * 2, TI = IP * NP;
    var e0 = { label: 'Entry 1', text: 'On January 1, the company issued ' + fmt(F) + ' of ' + rs + '% bonds for ' + fmt(F) + ' in cash. The bonds mature in ' + Yr + ' years. Interest is paid every six months.', lines: [{ a: 'Cash', s: 'Dr', amt: F }, { a: 'Bonds Payable', s: 'Cr', amt: F }] };
    var e1 = { label: 'Entry 2', text: 'On June 30, the company paid the first semiannual interest payment on the bonds.', lines: [{ a: 'Interest Expense', s: 'Dr', amt: IP }, { a: 'Cash', s: 'Cr', amt: IP }] };
    var e2 = { label: 'Entry 3', text: 'At the end of the ' + Yr + ' years, the company repaid the bonds at maturity. Ignore the final interest payment.', lines: [{ a: 'Bonds Payable', s: 'Dr', amt: F }, { a: 'Cash', s: 'Cr', amt: F }] };
    // step 3
    var F2 = R.step(300000, 900000, 100000), d = R.pick([0.04, 0.05, 0.06, 0.07]), D2 = Math.round(F2 * d), C2 = F2 - D2;
    var F3 = R.step(300000, 900000, 100000), pp = R.pick([0.04, 0.05, 0.06, 0.07]), P3 = Math.round(F3 * pp), C3 = F3 + P3;
    var d0 = { label: 'Entry 4', text: 'The company issued ' + fmt(F2) + ' of bonds for ' + fmt(C2) + ' in cash. Record the issuance of the bonds at a discount.', lines: [{ a: 'Cash', s: 'Dr', amt: C2 }, { a: 'Discount on Bonds Payable', s: 'Dr', amt: D2 }, { a: 'Bonds Payable', s: 'Cr', amt: F2 }] };
    var p0 = { label: 'Entry 5', text: 'A second bond issue of ' + fmt(F3) + ' was sold for ' + fmt(C3) + ' in cash. Record the issuance of the bonds at a premium.', lines: [{ a: 'Cash', s: 'Dr', amt: C3 }, { a: 'Bonds Payable', s: 'Cr', amt: F3 }, { a: 'Premium on Bonds Payable', s: 'Cr', amt: P3 }] };
    return { Y: Y, sc: sc, defs: defs, F: F, rs: rs, Yr: Yr, IP: IP, NP: NP, TI: TI, e0: e0, e1: e1, e2: e2, F2: F2, D2: D2, C2: C2, F3: F3, P3: P3, C3: C3, d0: d0, p0: p0 };
  }
  function renderGiven(D) { L.chartList(ACCTS); document.getElementById('givenBox').innerHTML = '<p class="hint-gen">All of your figures appear in the steps below.</p>'; }
  function step1(D) {
    var r = D.sc.map(function (c, i) { return '<tr><th scope="row">The bond has a stated rate of ' + c[0] + '%. The market rate is ' + c[1] + '%.</th><td data-label="Issue price">' + H.select('s' + i, 'Bond ' + (i + 1) + ', issue price', PRICE) + '</td></tr>'; }).join('');
    var d = D.defs.map(function (c, i) { return '<tr><th scope="row">' + esc(c[0]) + '</th><td data-label="Bond type">' + H.select('d' + i, 'Description ' + (i + 1) + ', bond type', TERMS) + '</td></tr>'; }).join('');
    return '<p>Blue Ridge Rail Excursions issues bonds to pay for a new train. Compare the stated rate in the bond contract with the market rate. Select whether each bond issues at a discount, at the face amount, or at a premium.</p>' +
      '<table class="tb entry classify"><caption class="sr-only">Bond issue prices</caption><thead><tr><th scope="col">Situation</th><th scope="col">Issue price</th></tr></thead><tbody>' + r + '</tbody></table>' +
      '<p>Match each description to the type of bond.</p><table class="tb entry classify"><caption class="sr-only">Bond types</caption><thead><tr><th scope="col">Description</th><th scope="col">Bond type</th></tr></thead><tbody>' + d + '</tbody></table>';
  }
  function check1(D) { return H.tally(D.sc.map(function (c, i) { return H.chk.sel('s' + i, PRICE[c[2]]); }).concat(D.defs.map(function (c, i) { return H.chk.sel('d' + i, c[1]); }))); }
  function step2(D) {
    return '<p>Blue Ridge Rail Excursions issues bonds at the face amount. The interest on bonds is always the face amount times the <strong>stated</strong> rate.</p>' +
      L.withAnalysis(L.jeBlock('e0', D.e0.label, D.e0.text, ACCTS), 'e0', D.e0.label) +
      L.withAnalysis(L.jeBlock('e1', D.e1.label, D.e1.text, ACCTS), 'e1', D.e1.label) +
      L.withAnalysis(L.jeBlock('e2', D.e2.label, D.e2.text, ACCTS), 'e2', D.e2.label) +
      L.amtTable('Bond totals', [['Number of interest payments over the life of the bonds', 'n0', false, true], ['Total interest paid over the life of the bonds', 'n1'], ['Total cash paid to investors over the life of the bonds', 'n2'], ['Interest expense for the first full year', 'n3']], 'Item');
  }
  function check2(D) { return H.tally(L.checkJe('e0', 'Cash', 'Bonds Payable', D.F).concat(L.checkAnalysis('e0', ACCTS, D.e0.lines), L.checkJe('e1', 'Interest Expense', 'Cash', D.IP), L.checkAnalysis('e1', ACCTS, D.e1.lines), L.checkJe('e2', 'Bonds Payable', 'Cash', D.F), L.checkAnalysis('e2', ACCTS, D.e2.lines), [H.chk.amt('n0', D.NP), H.chk.amt('n1', D.TI), H.chk.amt('n2', D.F + D.TI), H.chk.amt('n3', D.IP * 2)])); }
  function step3(D) {
    var sel = function (id, lab, opts) { return H.select(id, lab, opts); };
    return '<p>When the stated rate and the market rate are different, the bonds issue for more or less than the face amount. The company always records <strong>Bonds Payable at the face amount</strong>, and the difference goes in a separate account.</p>' +
      L.withAnalysis(L.compoundBlock('d0', D.d0.label, D.d0.text, ACCTS, D.d0.lines), 'd0', D.d0.label) +
      L.withAnalysis(L.compoundBlock('p0', D.p0.label, D.p0.text, ACCTS, D.p0.lines), 'p0', D.p0.label) +
      L.amtTable('Carrying value', [['Carrying value of the discount bonds on the issue date', 'v0'], ['Carrying value of the premium bonds on the issue date', 'v1'], ['Carrying value of the discount bonds on the maturity date', 'v2']], 'Item') +
      '<table class="tb entry classify"><caption class="sr-only">Discount and premium concepts</caption><thead><tr><th scope="col">Statement</th><th scope="col">Answer</th></tr></thead><tbody>' +
      '<tr><th scope="row">The stated rate on the discount bonds is ______ the market rate.</th><td data-label="Answer">' + sel('k0', 'Stated rate on discount bonds', ['Lower than', 'Equal to', 'Higher than']) + '</td></tr>' +
      '<tr><th scope="row">The stated rate on the premium bonds is ______ the market rate.</th><td data-label="Answer">' + sel('k1', 'Stated rate on premium bonds', ['Lower than', 'Equal to', 'Higher than']) + '</td></tr>' +
      '<tr><th scope="row">Over time, the carrying value of the discount bonds</th><td data-label="Answer">' + sel('k2', 'Carrying value of discount bonds over time', ['Increases toward face', 'Decreases toward face', 'Does not change']) + '</td></tr>' +
      '<tr><th scope="row">Over time, the carrying value of the premium bonds</th><td data-label="Answer">' + sel('k3', 'Carrying value of premium bonds over time', ['Increases toward face', 'Decreases toward face', 'Does not change']) + '</td></tr>' +
      '<tr><th scope="row">Each period, interest expense on the discount bonds is ______ the cash paid for interest.</th><td data-label="Answer">' + sel('k4', 'Interest expense compared to cash paid, discount bonds', ['Higher than', 'Equal to', 'Lower than']) + '</td></tr>' +
      '<tr><th scope="row">When the bonds are repaid at maturity, the company records</th><td data-label="Answer">' + sel('k5', 'Result at maturity', ['A gain', 'A loss', 'No gain or loss']) + '</td></tr></tbody></table>';
  }
  function check3(D) { return H.tally(L.checkCompound('d0', D.d0.lines).concat(L.checkAnalysis('d0', ACCTS, D.d0.lines), L.checkCompound('p0', D.p0.lines), L.checkAnalysis('p0', ACCTS, D.p0.lines), [H.chk.amt('v0', D.C2), H.chk.amt('v1', D.C3), H.chk.amt('v2', D.F2), H.chk.sel('k0', 'Lower than'), H.chk.sel('k1', 'Higher than'), H.chk.sel('k2', 'Increases toward face'), H.chk.sel('k3', 'Decreases toward face'), H.chk.sel('k4', 'Higher than'), H.chk.sel('k5', 'No gain or loss')])); }
  HW.start({ page: 'hw2', compute: compute, renderGiven: renderGiven, steps: [
    { n: 1, pts: 13, short: 'Premium, discount, or face amount', render: step1, check: check1 },
    { n: 2, pts: 14, short: 'Bonds issued at face amount', render: step2, check: check2 },
    { n: 3, pts: 13, short: 'Bonds issued at a discount or premium', render: step3, check: check3 }
  ] });
})();
