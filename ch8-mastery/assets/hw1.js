(function () {
  var H = HW, L = HL, esc = H.esc, fmt = H.fmt;
  var ACCTS = C8.sub(['Cash', 'Notes Payable', 'Long-Term Notes Payable', 'Interest Payable', 'Interest Expense', 'Accounts Payable', 'Deferred Revenue', 'Sales Tax Payable']);
  var MN = ['', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var CLS = ['Current liability', 'Long-term liability', 'Not reported as a liability'];
  function pctTxt(r) { return (Math.round(r * 1000) / 10) + '%'; }
  function compute(R, Y) {
    var m = R.pick([8, 9, 10, 11]), n = R.pick([6, 8, 9, 12]), F = R.step(120000, 600000, 60000), r = R.pick([0.06, 0.07, 0.08, 0.09, 0.10]);
    var k = 13 - m, k2 = n - k, mi = Math.round(F * r / 12), I = mi * n, I1 = mi * k, I2 = mi * k2, mm = m + n - 12;
    var e0 = { label: 'Entry 1', text: 'On ' + MN[m] + ' 1, ' + Y + ', the company borrowed ' + fmt(F) + ' from a bank and signed a ' + n + '-month, ' + pctTxt(r) + ' note payable for the amount borrowed plus interest, due at maturity.', lines: [{ a: 'Cash', s: 'Dr', amt: F }, { a: 'Notes Payable', s: 'Cr', amt: F }] };
    var e1 = { label: 'Entry 2', text: 'Record the adjusting entry for interest on the note at December 31, ' + Y + '. The company has paid no interest yet.', lines: [{ a: 'Interest Expense', s: 'Dr', amt: I1 }, { a: 'Interest Payable', s: 'Cr', amt: I1 }] };
    var e2 = { label: 'Entry 3', text: 'On ' + MN[mm] + ' 1, ' + (Y + 1) + ', the company paid the note and all of the interest.', lines: [{ a: 'Notes Payable', s: 'Dr', amt: F }, { a: 'Interest Payable', s: 'Dr', amt: I1 }, { a: 'Interest Expense', s: 'Dr', amt: I2 }, { a: 'Cash', s: 'Cr', amt: F + I1 + I2 }] };
    // independent notes with different year-ends
    var F2 = R.step(120000, 480000, 60000), r2 = R.pick([0.06, 0.07, 0.08, 0.09]), ye = [['December 31', 6], ['September 30', 3], ['January 31', 7]];
    var ye2 = ye.map(function (y) { return [y[0], y[1], Math.round(F2 * r2 * y[1] / 12)]; });
    // current portion
    var P = R.step(40000, 120000, 10000), kk = R.pick([4, 5, 6, 8]), T = P * kk;
    var e3 = { label: 'Entry 4', text: 'At December 31, ' + Y + ', the company reclassifies the part of the long-term note that is due next year.', lines: [{ a: 'Long-Term Notes Payable', s: 'Dr', amt: P }, { a: 'Notes Payable', s: 'Cr', amt: P }] };
    var cl = C8.shuffle(R, [
      ['Accounts payable to suppliers, due in 30 days', 0], ['A note payable due in two years', 1], ['Commercial paper that matures in 90 days', 0],
      ['Advance payments from customers for trips next month', 0], ['An unused line of credit with a bank', 2], ['Sales tax collected from customers and not yet sent to the state', 0]]);
    return { Y: Y, m: m, n: n, F: F, r: r, k: k, k2: k2, I: I, I1: I1, I2: I2, mm: mm, e0: e0, e1: e1, e2: e2, F2: F2, r2: r2, ye2: ye2, P: P, kk: kk, T: T, e3: e3, cl: cl };
  }
  function renderGiven(D) { L.chartList(ACCTS); document.getElementById('givenBox').innerHTML = '<p class="hint-gen">All of your figures appear in the steps below.</p>'; }
  function step1(D) {
    return '<p>The company\u2019s year-end is December 31. Record the issuance of the note and the year-end adjusting entry, then find the interest for the note.</p>' +
      L.withAnalysis(L.jeBlock('e0', D.e0.label, D.e0.text, ACCTS), 'e0', D.e0.label) +
      L.withAnalysis(L.jeBlock('e1', D.e1.label, D.e1.text, ACCTS), 'e1', D.e1.label) +
      L.amtTable('Interest on the note', [['Total interest for the full term of the note', 'i0'], ['Interest expense reported in ' + D.Y, 'i1'], ['Interest expense reported in ' + (D.Y + 1), 'i2']], 'Item');
  }
  function check1(D) { return H.tally(L.checkJe('e0', 'Cash', 'Notes Payable', D.F).concat(L.checkAnalysis('e0', ACCTS, D.e0.lines), L.checkJe('e1', 'Interest Expense', 'Interest Payable', D.I1), L.checkAnalysis('e1', ACCTS, D.e1.lines), [H.chk.amt('i0', D.I), H.chk.amt('i1', D.I1), H.chk.amt('i2', D.I2)])); }
  function step2(D) {
    var rows = D.ye2.map(function (y, i) { return ['Fiscal year-end of ' + y[0], 'y' + i]; });
    return '<p>Record the payment of the note from Step 1. Use all four rows: debit three accounts and credit one.</p>' +
      L.withAnalysis(L.compoundBlock('e2', D.e2.label, D.e2.text, ACCTS, D.e2.lines), 'e2', D.e2.label) +
      '<table class="tb entry classify"><caption class="sr-only">When interest expense is reported</caption><thead><tr><th scope="col">Question</th><th scope="col">Answer</th></tr></thead><tbody><tr><th scope="row">In which period does the company report interest expense on a note payable?</th><td data-label="Answer">' + H.select('w1', 'Period for interest expense', ['In the period the interest is incurred', 'In the period the interest is paid']) + '</td></tr></tbody></table>' +
      '<p>A different company issued a one-year, ' + pctTxt(D.r2) + ' note for ' + fmt(D.F2) + ' on July 1, ' + D.Y + '. Interest is payable at maturity. Find the interest expense that the company reports in its income statement for the year that ends on each date below.</p>' +
      L.amtTable('Interest expense by fiscal year-end', rows, 'Year-end');
  }
  function check2(D) { return H.tally(L.checkCompound('e2', D.e2.lines).concat(L.checkAnalysis('e2', ACCTS, D.e2.lines), [H.chk.sel('w1', 'In the period the interest is incurred')], D.ye2.map(function (y, i) { return H.chk.amt('y' + i, y[2]); }))); }
  function step3(D) {
    var r = D.cl.map(function (c, i) { return '<tr><th scope="row">' + esc(c[0]) + '</th><td data-label="Classification">' + H.select('c' + i, c[0] + ', classification', CLS) + '</td></tr>'; }).join('');
    return '<p>On December 31, ' + D.Y + ', the company owes ' + fmt(D.T) + ' on a long-term note. The company repays the note in ' + D.kk + ' equal annual principal payments of ' + fmt(D.P) + '. The first payment is due next year. Record the reclassification, then classify each item for the balance sheet.</p>' +
      L.withAnalysis(L.jeBlock('e3', D.e3.label, D.e3.text, ACCTS), 'e3', D.e3.label) +
      L.amtTable('Balance sheet amounts after the reclassification', [['Current portion reported in current liabilities', 'p0'], ['Long-term portion that remains in long-term liabilities', 'p1']], 'Item') +
      '<table class="tb entry classify"><caption class="sr-only">Classification of liabilities</caption><thead><tr><th scope="col">Item</th><th scope="col">Classification</th></tr></thead><tbody>' + r + '</tbody></table>';
  }
  function check3(D) { return H.tally(L.checkJe('e3', 'Long-Term Notes Payable', 'Notes Payable', D.P).concat(L.checkAnalysis('e3', ACCTS, D.e3.lines), [H.chk.amt('p0', D.P), H.chk.amt('p1', D.T - D.P)], D.cl.map(function (c, i) { return H.chk.sel('c' + i, CLS[c[1]]); }))); }
  HW.start({ page: 'hw1', compute: compute, renderGiven: renderGiven, steps: [
    { n: 1, pts: 7, short: 'Issue a note and accrue interest', render: step1, check: check1 },
    { n: 2, pts: 7, short: 'Pay the note and compare year-ends', render: step2, check: check2 },
    { n: 3, pts: 6, short: 'Current portion and classification', render: step3, check: check3 }
  ] });
})();
