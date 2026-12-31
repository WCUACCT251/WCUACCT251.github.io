(function () {
  var H = HW, L = HL, esc = H.esc, fmt = H.fmt;
  var TYPES = ['Prepaid expense', 'Deferred (unearned) revenue', 'Accrued expense', 'Accrued revenue'];
  var DEBITS = ['Accounts Receivable', 'Depreciation Expense', 'Deferred Revenue', 'Interest Expense', 'Rent Expense', 'Salaries Expense', 'Supplies Expense', 'Utilities Expense'];
  var MONTHS = ['March', 'April'];

  function compute(R, Y) {
    /* Step 1: accrual-basis versus cash-basis months */
    var amt = function () { return R.step(1200, 4800, 100); };
    var ev = [
      ['Provides lessons in April to customers who paid in March.', 'revenue', 1, 0],
      ['Provides lessons in March to customers who pay in April.', 'revenue', 0, 1],
      ['Provides lessons and collects cash from the customers in April.', 'revenue', 1, 1],
      ['Pays in March for insurance coverage that applies to April.', 'expense', 1, 0],
      ['Employees earn wages in March, and the company pays them in April.', 'expense', 0, 1],
      ['Uses in April supplies that it paid for in March.', 'expense', 1, 0]
    ];
    ev = C3.shuffle(R, ev);
    /* Step 2: eight end-of-period situations */
    var rentMo = R.pick([6, 12]), rentPaid = rentMo * R.step(600, 1200, 50), rentUsed = R.ri(1, 3);
    var supBeg = R.step(300, 700, 50), supBuy = R.step(900, 1500, 50), supEnd = R.step(400, 900, 50);
    var eqCost = R.step(24000, 48000, 1000), eqSalv = R.step(2000, 6000, 1000), eqLife = R.pick([5, 8, 10]);
    var advSess = R.pick([4, 5, 8]), advPer = R.step(150, 400, 50), advGiven = R.ri(1, advSess - 1);
    var dailyPay = R.step(200, 400, 20), days = R.ri(2, 4);
    var utilBill = R.step(300, 700, 25);
    var notePrin = R.step(20000, 60000, 5000), noteRate = R.pick([6, 8, 9, 12]), noteMo = R.ri(1, 3);
    var arHrs = R.ri(6, 14), arRate = R.step(40, 90, 5);
    var def = C3.defName(R);
    var sc = [
      ['Paid ' + fmt(rentPaid) + ' for ' + rentMo + ' months of rent in advance. ' + rentUsed + (rentUsed === 1 ? ' month has' : ' months have') + ' passed.', TYPES[0], 'Rent Expense'],
      ['Supplies on hand were ' + fmt(supBeg) + ' at the start of the period. The company bought ' + fmt(supBuy) + ' more and counted ' + fmt(supEnd) + ' left at the end.', TYPES[0], 'Supplies Expense'],
      ['Equipment cost ' + fmt(eqCost) + ' with a residual value of ' + fmt(eqSalv) + ' and a ' + eqLife + '-year life. A full year of use has passed.', TYPES[0], 'Depreciation Expense'],
      ['Customers prepaid ' + fmt(advSess * advPer) + ' for ' + advSess + ' sessions, which were recorded in ' + def + '. The company has held ' + advGiven + ' of the sessions.', TYPES[1], 'Deferred Revenue'],
      ['Employees earn ' + fmt(dailyPay) + ' per day. They worked ' + days + ' days after the last payday. The next payday is in the following period.', TYPES[2], 'Salaries Expense'],
      ['The company used utilities and received the bill, ' + fmt(utilBill) + ', on the last day of the period. It will pay the bill next period.', TYPES[2], 'Utilities Expense'],
      ['The company owes interest on a ' + fmt(notePrin) + ' note at ' + noteRate + '% per year. ' + noteMo + (noteMo === 1 ? ' month' : ' months') + ' of interest has built up and is not yet paid.', TYPES[2], 'Interest Expense'],
      ['The company guided ' + arHrs + ' hours of trips at ' + fmt(arRate) + ' per hour that it has not yet billed or recorded.', TYPES[3], 'Accounts Receivable']
    ];
    sc = C3.shuffle(R, sc);
    var rentExp = rentPaid / rentMo * rentUsed, supUsed = supBeg + supBuy - supEnd, dep = (eqCost - eqSalv) / eqLife, rev = advPer * advGiven;
    var sal = dailyPay * days, intr = Math.round(notePrin * noteRate / 100 * noteMo / 12), acr = arHrs * arRate;
    var totExp = rentExp + supUsed + dep + sal + intr;
    return { Y: Y, ev: ev, sc: sc, rentExp: rentExp, supUsed: supUsed, dep: dep, rev: rev, sal: sal, intr: intr, acr: acr, totExp: totExp,
      facts: { rentPaid: rentPaid, rentMo: rentMo, rentUsed: rentUsed, supBeg: supBeg, supBuy: supBuy, supEnd: supEnd, eqCost: eqCost, eqSalv: eqSalv, eqLife: eqLife, advSess: advSess, advPer: advPer, advGiven: advGiven, dailyPay: dailyPay, days: days, notePrin: notePrin, noteRate: noteRate, noteMo: noteMo, arHrs: arHrs, arRate: arRate }, def: def };
  }
  function renderGiven(D) {
    var ul = document.getElementById('chartList');
    ul.innerHTML = DEBITS.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '<li>Unearned Revenue</li>';
    ul.insertAdjacentHTML('afterend', '<p>' + esc(C3.ACCT_NOTE) + '</p>');
    document.getElementById('givenBox').innerHTML = '<p class="hint-gen">All of your figures appear in the steps below.</p>';
  }
  function step1(D) {
    var rows = D.ev.map(function (e, i) {
      return '<tr><th scope="row">' + (i + 1) + '. ' + esc(e[0]) + '</th><td data-label="Accrual basis: month recorded">' + H.select('a' + i, 'Event ' + (i + 1) + ', accrual-basis month', MONTHS, 'Select month…') + '</td><td data-label="Cash basis: month recorded">' + H.select('c' + i, 'Event ' + (i + 1) + ', cash-basis month', MONTHS, 'Select month…') + '</td></tr>';
    }).join('');
    return '<p>Each event below involves one revenue or one expense. Choose the month in which it is recorded under each method.</p><table class="tb entry classify"><caption class="sr-only">Month recorded under accrual-basis and cash-basis accounting</caption><thead><tr><th scope="col">Event</th><th scope="col">Accrual basis</th><th scope="col">Cash basis</th></tr></thead><tbody>' + rows + '</tbody></table>';
  }
  function check1(D) {
    var r = []; D.ev.forEach(function (e, i) { r.push(H.chk.sel('a' + i, MONTHS[e[2]]), H.chk.sel('c' + i, MONTHS[e[3]])); }); return H.tally(r);
  }
  function step2(D) {
    var rows = D.sc.map(function (s, i) {
      return '<tr><th scope="row">' + (i + 1) + '. ' + esc(s[0]) + '</th><td data-label="Type of adjustment">' + H.select('t' + i, 'Situation ' + (i + 1) + ', type of adjustment', TYPES, 'Select type…') + '</td><td data-label="Account debited">' + H.select('d' + i, 'Situation ' + (i + 1) + ', account debited in the adjusting entry', C3.sub(DEBITS.concat(['Unearned Revenue'])).map(function (a) { return a.n; }).sort(), 'Select account…') + '</td></tr>';
    }).join('');
    return '<p>Each situation needs an adjusting entry at the end of the period. Choose the type of adjustment and the account that is debited. ' + esc(C3.ACCT_NOTE) + '</p><table class="tb entry classify"><caption class="sr-only">Type of adjustment and account debited</caption><thead><tr><th scope="col">Situation</th><th scope="col">Type of adjustment</th><th scope="col">Account debited</th></tr></thead><tbody>' + rows + '</tbody></table>';
  }
  function check2(D) { var r = []; D.sc.forEach(function (s, i) { r.push(H.chk.sel('t' + i, s[1]), H.chk.sel('d' + i, s[2])); }); return H.tally(r); }
  function step3(D) {
    var f = D.facts;
    return '<p>Use the situations from Step 2. Enter the amount of each adjustment. Interest is calculated as principal × annual rate × time.</p>' + L.amtTable('Adjustment amounts', [
      ['Rent expense for the period', 'k_rent'], ['Supplies expense for the period', 'k_sup'], ['Depreciation expense for the year', 'k_dep'],
      ['Revenue earned from the customer prepayments', 'k_rev'], ['Salaries expense to accrue', 'k_sal'], ['Interest expense to accrue', 'k_int'],
      ['Revenue to accrue for unbilled trips', 'k_acr'], ['Total expense recognized by the rent, supplies, depreciation, salaries, and interest entries', 'k_tot', 1]], 'Adjustment');
  }
  function check3(D) {
    return H.tally([H.chk.amt('k_rent', D.rentExp), H.chk.amt('k_sup', D.supUsed), H.chk.amt('k_dep', D.dep), H.chk.amt('k_rev', D.rev), H.chk.amt('k_sal', D.sal), H.chk.amt('k_int', D.intr), H.chk.amt('k_acr', D.acr), H.chk.amt('k_tot', D.totExp)]);
  }
  HW.start({ page: 'hw1', compute: compute, renderGiven: renderGiven, steps: [
    { n: 1, pts: 8, short: 'Accrual basis versus cash basis', render: step1, check: check1 },
    { n: 2, pts: 9, short: 'Types of adjusting entries', render: step2, check: check2 },
    { n: 3, pts: 8, short: 'Adjustment amounts', render: step3, check: check3 }
  ] });
})();
