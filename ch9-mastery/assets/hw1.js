(function () {
  var H = HW, L = HL, esc = H.esc, fmt = H.fmt;
  var ACCTS = C9.sub(['Cash', 'Notes Payable', 'Interest Expense', 'Lease Asset', 'Lease Payable', 'Common Stock', 'Bonds Payable']);
  var FIN = ['Debt financing', 'Equity financing'];
  var POOL = [['A bank loan the company signs for five years', 0], ['Selling new shares of common stock to investors', 1], ['An installment note payable to a lender', 0], ['Issuing bonds to investors', 0], ['Obtaining cash from stockholders in exchange for ownership', 1], ['Borrowing money from creditors', 0], ['Issuing preferred stock to investors', 1], ['A mortgage on a new building', 0]];
  var REAS = [['Leasing usually requires less cash up front than buying.', 'True'], ['Leasing automatically transfers ownership of the asset to the lessee.', 'False'], ['The lessee records the lease payable at the present value of the lease payments.', 'True'], ['A lease creates an asset and a liability for the lessee.', 'True'], ['A lease has no effect on the balance sheet of the lessee.', 'False']];
  function pct(r) { return (Math.round(r * 1000) / 10) + '%'; }
  function compute(R, Y) {
    var pool = C9.shuffle(R, POOL).slice(0, 6);
    var N = R.step(200000, 800000, 100000), r = R.pick([0.05, 0.06, 0.07, 0.08]), t = R.pick([0.21, 0.25, 0.3]), I = Math.round(N * r), Tx = Math.round(I * t), AT = I - Tx;
    var sh = R.step(10000, 40000, 5000), dps = R.pick([1, 2, 3]), DV = sh * dps;
    // step 2: installment note
    var Ln = R.step(40000, 120000, 20000), rr = R.pick([0.06, 0.09, 0.12]), mi = Ln * rr / 12, PMT = R.step(1500, 3500, 100);
    var prin = PMT - Math.round(mi), bal1 = Ln - prin, bal12 = bal1 - R.step(9000, 15000, 500), cur = bal1 - bal12;
    var e0 = { label: 'Entry 1', text: 'On January 1, the company borrowed ' + fmt(Ln) + ' and signed an installment note at ' + pct(rr) + ' annual interest.', lines: [{ a: 'Cash', s: 'Dr', amt: Ln }, { a: 'Notes Payable', s: 'Cr', amt: Ln }] };
    var e1 = { label: 'Entry 2', text: 'On January 31, the company made the first monthly payment of ' + fmt(PMT) + '. The interest for the month is the balance times the annual rate times 1/12.', lines: [{ a: 'Interest Expense', s: 'Dr', amt: Math.round(mi) }, { a: 'Notes Payable', s: 'Dr', amt: prin }, { a: 'Cash', s: 'Cr', amt: PMT }] };
    // step 3: lease
    var P = R.step(20000, 90000, 5000), m = R.pick([400, 500, 600, 800, 1000]), n = R.pick([24, 36, 48, 60]), TOT = m * n;
    while (TOT <= P + 1000) { m += 100; TOT = m * n; }
    var L0 = R.step(200000, 600000, 50000);
    var reas = C9.shuffle(R, REAS).slice(0, 3);
    var l0 = { label: 'Entry 3', text: 'On the first day of the lease, the company signed a lease for equipment. The present value of the lease payments is ' + fmt(P) + '. Record the lease.', lines: [{ a: 'Lease Asset', s: 'Dr', amt: P }, { a: 'Lease Payable', s: 'Cr', amt: P }] };
    return { Y: Y, pool: pool, N: N, r: r, t: t, I: I, Tx: Tx, AT: AT, sh: sh, dps: dps, DV: DV, Ln: Ln, rr: rr, mi: Math.round(mi), PMT: PMT, prin: prin, bal1: bal1, bal12: bal12, cur: cur, e0: e0, e1: e1, P: P, m: m, n: n, TOT: TOT, L0: L0, reas: reas, l0: l0, pct: pct };
  }
  function renderGiven(D) { L.chartList(ACCTS); document.getElementById('givenBox').innerHTML = '<p class="hint-gen">All of your figures appear in the steps below.</p>'; }
  function step1(D) {
    var rows = D.pool.map(function (c, i) { return '<tr><th scope="row">' + esc(c[0]) + '</th><td data-label="Type">' + H.select('f' + i, 'Item ' + (i + 1) + ', type of financing', FIN) + '</td></tr>'; }).join('');
    return '<p>Pisgah Peak Outfitters needs ' + fmt(D.N) + ' to build a new store. It is deciding between borrowing and selling stock. First, classify each source of external financing.</p>' +
      '<table class="tb entry classify"><caption class="sr-only">Sources of financing</caption><thead><tr><th scope="col">Source</th><th scope="col">Type</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<p>If the company borrows ' + fmt(D.N) + ' at ' + D.pct(D.r) + ' interest, it pays interest for one year. The income tax rate is ' + D.pct(D.t) + '. If instead it sells ' + D.sh.toLocaleString('en-US') + ' shares and pays dividends of ' + fmt(D.dps) + ' per share, it pays dividends.</p>' +
      L.amtTable('Cost of each choice for one year', [['Interest expense on the loan', 'a0'], ['Income tax savings from the interest', 'a1'], ['After-tax cost of the interest', 'a2'], ['Dividends paid on the stock', 'a3']], 'Item') +
      '<table class="tb entry classify"><caption class="sr-only">Tax treatment</caption><thead><tr><th scope="col">Question</th><th scope="col">Answer</th></tr></thead><tbody><tr><th scope="row">Which payment reduces taxable income?</th><td data-label="Answer">' + H.select('q0', 'Which payment is tax-deductible', ['Interest', 'Dividends', 'Both', 'Neither']) + '</td></tr></tbody></table>';
  }
  function check1(D) { return H.tally(D.pool.map(function (c, i) { return H.chk.sel('f' + i, FIN[c[1]]); }).concat([H.chk.amt('a0', D.I), H.chk.amt('a1', D.Tx), H.chk.amt('a2', D.AT), H.chk.amt('a3', D.DV), H.chk.sel('q0', 'Interest')])); }
  function step2(D) {
    return '<p>Pisgah Peak Outfitters also financed a delivery truck with an installment note. Each installment payment includes interest and a reduction of the loan balance. Round to the nearest dollar.</p>' +
      L.withAnalysis(L.jeBlock('e0', D.e0.label, D.e0.text, ACCTS), 'e0', D.e0.label) +
      L.withAnalysis(L.compoundBlock('e1', D.e1.label, D.e1.text, ACCTS, D.e1.lines), 'e1', D.e1.label) +
      L.amtTable('Balance of the note', [['Balance of the note after the first payment', 'b0'], ['Principal part of the first payment', 'b1']], 'Item') +
      '<p>At year-end, the balance of the note is ' + fmt(D.bal1) + '. The balance will be ' + fmt(D.bal12) + ' after 12 more monthly payments.</p>' +
      L.amtTable('Reporting at year-end', [['Amount reported as a current liability', 'c0'], ['Amount reported as a long-term liability', 'c1']], 'Item') +
      '<table class="tb entry classify"><caption class="sr-only">Over the life of the loan</caption><thead><tr><th scope="col">Over the life of the loan, each monthly payment</th><th scope="col">Answer</th></tr></thead><tbody><tr><th scope="row">The interest part</th><td data-label="Answer">' + H.select('w0', 'Interest part over time', ['Decreases', 'Increases', 'Stays the same']) + '</td></tr><tr><th scope="row">The principal part</th><td data-label="Answer">' + H.select('w1', 'Principal part over time', ['Decreases', 'Increases', 'Stays the same']) + '</td></tr></tbody></table>';
  }
  function check2(D) { return H.tally(L.checkJe('e0', 'Cash', 'Notes Payable', D.Ln).concat(L.checkAnalysis('e0', ACCTS, D.e0.lines), L.checkCompound('e1', D.e1.lines), L.checkAnalysis('e1', ACCTS, D.e1.lines), [H.chk.amt('b0', D.bal1), H.chk.amt('b1', D.prin), H.chk.amt('c0', D.cur), H.chk.amt('c1', D.bal12), H.chk.sel('w0', 'Decreases'), H.chk.sel('w1', 'Increases')])); }
  function step3(D) {
    var rows = D.reas.map(function (c, i) { return '<tr><th scope="row">' + esc(c[0]) + '</th><td data-label="Answer">' + H.select('r' + i, 'Statement ' + (i + 1), ['True', 'False']) + '</td></tr>'; }).join('');
    return '<p>The company also leases equipment. The lease payments are ' + fmt(D.m) + ' per month for ' + D.n + ' months. The company does not own the equipment, but it has the right to use it.</p>' +
      L.withAnalysis(L.jeBlock('l0', D.l0.label, D.l0.text, ACCTS), 'l0', D.l0.label) +
      L.amtTable('Lease amounts', [['Total of all lease payments', 'p0'], ['Extra amount paid compared to the amount recorded (cost of borrowing)', 'p1'], ['Total liabilities after the lease, if total liabilities were ' + fmt(D.L0) + ' before', 'p2']], 'Item') +
      '<table class="tb entry classify"><caption class="sr-only">Leases</caption><thead><tr><th scope="col">Statement</th><th scope="col">True or false</th></tr></thead><tbody>' + rows + '</tbody></table>';
  }
  function check3(D) { return H.tally(L.checkJe('l0', 'Lease Asset', 'Lease Payable', D.P).concat(L.checkAnalysis('l0', ACCTS, D.l0.lines), [H.chk.amt('p0', D.TOT), H.chk.amt('p1', D.TOT - D.P), H.chk.amt('p2', D.L0 + D.P)], D.reas.map(function (c, i) { return H.chk.sel('r' + i, c[1]); }))); }
  HW.start({ page: 'hw1', compute: compute, renderGiven: renderGiven, steps: [
    { n: 1, pts: 10, short: 'Financing alternatives', render: step1, check: check1 },
    { n: 2, pts: 10, short: 'Installment notes', render: step2, check: check2 },
    { n: 3, pts: 10, short: 'Leases', render: step3, check: check3 }
  ] });
})();
