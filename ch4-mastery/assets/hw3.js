(function () {
  var H = HW, L = HL, esc = H.esc, fmt = H.fmt;
  var ACCTS = C4.sub(['Cash', 'Accounts Receivable', 'Notes Receivable', 'Interest Revenue', 'Service Revenue', 'Utilities Expense', 'Service Fee Expense', 'Advertising Expense', 'Rent Expense', 'Supplies', 'Salaries Expense', 'Accounts Payable']);
  var MN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var MS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var ML = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  var SIDEOPT = ['Add to the bank balance', 'Deduct from the bank balance', 'Add to the company balance', 'Deduct from the company balance'];
  var CLR = ['Cleared the bank this month', 'Still outstanding'];
  var PAYEES = ['Cullowhee Paper Supply', 'Smoky Mountain Ink Co.', 'Western Office Equipment', 'Sylva Shipping Services', 'Tuckasegee Insurance Agency', 'Mountain Press Parts', 'Blue Ridge Maintenance', 'Hunter Hall Printing Plates'];
  var CUST = ['Smoky Mountain Chorale', 'Cullowhee Dance Collective', 'Jackson County Robotics Club', 'Mountain Heritage Alumni Group'];

  function compute(R, Y) {
    var mi = R.ri(3, 10), M = MN[mi], P = MN[mi - 1], L0 = ML[mi - 1], L1 = ML[mi], last4 = R.ri(1000, 9999), base = R.ri(2101, 2480);
    var B0 = R.step(15000, 38000, 100), dp0 = R.step(1500, 4500, 100), pc1 = R.step(300, 1800, 50), pc2 = R.step(200, 1500, 50);
    var A0 = B0 + dp0 - pc1 - pc2, pf = R.pick([25, 30, 35, 40]), pi = R.pick([8, 10, 12, 14]), G0 = A0 + pf - pi;
    var scen = R.ri(0, 2), prior = [{ n: base, a: pc1 }, { n: base + 1, a: pc2 }];
    prior[0].clr = scen === 0; prior[1].clr = scen === 1;
    // books: deposits and checks
    var dd = [R.ri(3, 6), R.ri(10, 13), R.ri(17, 20), R.ri(24, 26), L1], dam = [], i;
    for (i = 0; i < 5; i++) dam.push(R.step(2500, 7000, 100));
    var pay = C4.shuffle(R, PAYEES), ck = [], cd = [R.ri(4, 9), R.ri(10, 14), R.ri(15, 19), R.ri(20, L1 - 6)];
    cd.sort(function (a, b) { return a - b; });
    cd = cd.concat([R.ri(L1 - 4, L1 - 3), R.ri(L1 - 2, L1 - 1)]);
    for (i = 0; i < 6; i++) ck.push({ n: base + 2 + i, day: cd[i], a: R.step(250, 2600, 50), p: pay[i] });
    var rent = R.step(1200, 2400, 50), dcd = R.ri(8, 20);
    var x = R.ri(1, 2), h = R.ri(5, 9), u = R.ri(1, 4), z = R.pick([0, 5]);
    var big = 1000 * x + 100 * h + 10 * u + z, small = 1000 * x + 100 * u + 10 * h + z, ce = big - small, ceDir = R.pick(['Add', 'Deduct']);
    var dcTrue = ceDir === 'Deduct' ? big : small, dcBook = ceDir === 'Deduct' ? small : big;
    // bank-only items
    var np = R.step(1000, 5000, 500), rt = R.pick([2, 3, 4]), ni = np * rt / 100, ic = R.pick([6, 8, 9, 11, 12, 14]), ut = R.step(150, 700, 25), ns = R.step(200, 900, 25), sf = R.pick([25, 30, 35, 40, 45]);
    var cust = R.pick(CUST), noteDay = R.ri(8, 18), utDay = R.ri(10, 22), nsDay = R.ri(12, 24), er = R.ri(0, 2), err = R.step(100, 500, 50), ext = R.step(500, 1500, 100), ci = R.ri(0, 3), di = R.ri(0, 3);
    var ref = R.ri(300, 360);
    // books ledger
    var bl = [];
    for (i = 0; i < 5; i++) bl.push({ day: dd[i], ref: 'CR-' + (ref + i), desc: 'Customer receipts deposited', dr: dam[i], cr: 0, o: 0 });
    ck.forEach(function (c) { bl.push({ day: c.day, ref: 'CK ' + c.n, desc: c.p, dr: 0, cr: c.a, o: 1 }); });
    bl.push({ day: 1, ref: 'EFT', desc: 'Rent, Mill Street studio', dr: 0, cr: rent, o: 1 });
    bl.push({ day: dcd, ref: 'DC', desc: 'Blue Ridge Media, advertising', dr: 0, cr: dcBook, o: 1 });
    bl.sort(function (a, b) { return a.day - b.day || a.o - b.o; });
    var bal = A0, G1;
    bl.forEach(function (e) { bal += e.dr - e.cr; e.bal = bal; }); G1 = bal;
    // bank statement
    var bk = [];
    bk.push({ day: 2, desc: 'Deposit', chk: '', wd: 0, dep: dp0, o: 0 });
    prior.forEach(function (p, k) { if (p.clr) bk.push({ day: R.ri(3, 10), desc: 'Check paid', chk: p.n, wd: p.a, dep: 0, o: 1 }); });
    for (i = 0; i < 4; i++) bk.push({ day: dd[i] + 1, desc: 'Deposit', chk: '', wd: 0, dep: dam[i] - (er === 1 && di === i ? err : 0), o: 0 });
    for (i = 0; i < 4; i++) bk.push({ day: ck[i].day + R.ri(1, 4), desc: 'Check paid', chk: ck[i].n, wd: ck[i].a + (er === 0 && ci === i ? err : 0), dep: 0, o: 1 });
    bk.push({ day: 1, desc: 'EFT payment: Mill Street Properties, rent', chk: '', wd: rent, dep: 0, o: 1 });
    bk.push({ day: dcd, desc: 'Debit card purchase: Blue Ridge Media', chk: '', wd: dcTrue, dep: 0, o: 1 });
    bk.push({ day: noteDay, desc: 'Note collection: principal', chk: '', wd: 0, dep: np, o: 0 });
    bk.push({ day: noteDay, desc: 'Note collection: interest', chk: '', wd: 0, dep: ni, o: 0 });
    bk.push({ day: L1, desc: 'Interest earned', chk: '', wd: 0, dep: ic, o: 0 });
    bk.push({ day: utDay, desc: 'EFT payment: Jackson County Utilities', chk: '', wd: ut, dep: 0, o: 1 });
    bk.push({ day: nsDay, desc: 'Returned deposited item (NSF): ' + cust, chk: '', wd: ns, dep: 0, o: 1 });
    bk.push({ day: L1, desc: 'Monthly service fee', chk: '', wd: sf, dep: 0, o: 1 });
    var extDay = R.ri(12, 22);
    if (er === 2) bk.push({ day: extDay, desc: 'Deposit: ref 88412', chk: '', wd: 0, dep: ext, o: 0 });
    bk.sort(function (a, b) { return a.day - b.day || a.o - b.o; });
    var b = B0, tdep = 0, twd = 0, ndep = 0, nwd = 0;
    bk.forEach(function (e) { b += e.dep - e.wd; e.bal = b; if (e.dep) { tdep += e.dep; ndep++; } if (e.wd) { twd += e.wd; nwd++; } });
    var Eb = b;
    // bank message
    var msg;
    if (er === 0) msg = 'On ' + MS[mi] + ' ' + (ck[ci].day) + ', our records show check no. ' + ck[ci].n + ' was paid for ' + fmt(ck[ci].a + err) + '. The check was written for ' + fmt(ck[ci].a) + '. We made an error and will correct it on next month\u2019s statement.';
    else if (er === 1) msg = 'The deposit of ' + fmt(dam[di]) + ' that you made on ' + MS[mi] + ' ' + dd[di] + ' was entered by us as ' + fmt(dam[di] - err) + '. We made an error and will correct it on next month\u2019s statement.';
    else msg = 'The deposit of ' + fmt(ext) + ' on ' + MS[mi] + ' ' + extDay + ' (ref 88412) belongs to another customer. We credited it to your account by mistake and will remove it on next month\u2019s statement.';
    var bankAdd = er !== 2, bankAmt = er === 2 ? ext : err;
    var out = [];
    prior.forEach(function (p) { if (!p.clr) out.push({ n: p.n, a: p.a, prior: true }); });
    ck.slice(4).forEach(function (c) { out.push({ n: c.n, a: c.a, prior: false }); });
    out.sort(function (a, b2) { return a.n - b2.n; });
    var totOut = 0; out.forEach(function (o) { totOut += o.a; });
    var dpT = dam[4], adjBank = Eb + dpT - totOut + (bankAdd ? bankAmt : -bankAmt);
    var ceAmt = ce, adjBook = G1 + np + ni + ic - ns - ut - sf + (ceDir === 'Add' ? ceAmt : -ceAmt);
    if (adjBank !== adjBook) throw new Error('Reconciliation does not balance: ' + adjBank + ' vs ' + adjBook);
    var ent1 = { label: 'Entry 1', text: 'Record the note the bank collected for the company (' + fmt(np) + ' of principal plus ' + fmt(ni) + ' of interest) and the interest the bank paid on the checking account (' + fmt(ic) + ').', lines: [{ a: 'Cash', s: 'Dr', amt: np + ni + ic }, { a: 'Notes Receivable', s: 'Cr', amt: np }, { a: 'Interest Revenue', s: 'Cr', amt: ni + ic }] };
    var ent2 = { label: 'Entry 2', text: 'Record the payments and charges that the bank made but the company has not recorded: the utilities EFT, the NSF check from the customer, and the service fee. Record all three in one entry.', lines: [{ a: 'Utilities Expense', s: 'Dr', amt: ut }, { a: 'Accounts Receivable', s: 'Dr', amt: ns }, { a: 'Service Fee Expense', s: 'Dr', amt: sf }, { a: 'Cash', s: 'Cr', amt: ut + ns + sf }] };
    var ent3 = { label: 'Entry 3', text: 'Correct the company\u2019s error in recording the debit card payment for advertising. The company recorded ' + fmt(dcBook) + '. The invoice and the bank show ' + fmt(dcTrue) + '.', lines: ceDir === 'Add' ? [{ a: 'Cash', s: 'Dr', amt: ce }, { a: 'Advertising Expense', s: 'Cr', amt: ce }] : [{ a: 'Advertising Expense', s: 'Dr', amt: ce }, { a: 'Cash', s: 'Cr', amt: ce }] };
    // step 1 items
    var items = [];
    items.push({ t: 'Deposit of ' + fmt(dpT) + ' recorded in the books on ' + MS[mi] + ' ' + L1 + ' that is not on the bank statement', a: SIDEOPT[0] });
    out.filter(function (o) { return !o.prior; }).forEach(function (o) { items.push({ t: 'Check no. ' + o.n + ' for ' + fmt(o.a) + ' recorded in the books that has not cleared the bank', a: SIDEOPT[1] }); });
    items.push({ t: 'The bank\u2019s message about its own error (see the bank statement)', a: bankAdd ? SIDEOPT[0] : SIDEOPT[1] });
    items.push({ t: 'Note collected by the bank: ' + fmt(np) + ' principal and ' + fmt(ni) + ' interest', a: SIDEOPT[2] });
    items.push({ t: 'Interest earned on the checking account, ' + fmt(ic), a: SIDEOPT[2] });
    items.push({ t: 'EFT payment for utilities, ' + fmt(ut), a: SIDEOPT[3] });
    items.push({ t: 'NSF check from ' + cust + ', ' + fmt(ns), a: SIDEOPT[3] });
    items.push({ t: 'Monthly bank service fee, ' + fmt(sf), a: SIDEOPT[3] });
    items.push({ t: 'Debit card payment for advertising: the books show ' + fmt(dcBook) + ' and the invoice shows ' + fmt(dcTrue), a: ceDir === 'Add' ? SIDEOPT[2] : SIDEOPT[3] });
    return { Y: Y, mi: mi, M: M, P: P, L0: L0, L1: L1, last4: last4, base: base, B0: B0, dp0: dp0, pc1: pc1, pc2: pc2, A0: A0, pf: pf, pi: pi, G0: G0, prior: prior, bl: bl, bk: bk, G1: G1, Eb: Eb, tdep: tdep, twd: twd, ndep: ndep, nwd: nwd, msg: msg, er: er, bankAdd: bankAdd, bankAmt: bankAmt,
      out: out, totOut: totOut, dpT: dpT, adjBank: adjBank, adjBook: adjBook, np: np, ni: ni, ic: ic, ut: ut, ns: ns, sf: sf, ce: ce, ceDir: ceDir, dcBook: dcBook, dcTrue: dcTrue, cust: cust, ent1: ent1, ent2: ent2, ent3: ent3, items: items };
  }

  /* ---------- formal documents ---------- */
  function n2(v) { return fmt(v).replace('$', ''); }
  function dl(D, d) { return MS[D.mi] + ' ' + d; }
  function priorDoc(D) {
    var dt = D.P + ' ' + D.L0 + ', ' + D.Y, c1 = D.prior[0], c2 = D.prior[1];
    function r(l, v, cls) { return '<tr' + (cls ? ' class="' + cls + '"' : '') + '><th scope="row">' + l + '</th><td class="num">' + (v === '' ? '' : n2(v)) + '</td></tr>'; }
    var bank = r('Balance per bank statement', D.B0) + r('Add: Deposit in transit, ' + D.P.slice(0, 3) + ' ' + D.L0, D.dp0) + r('Deduct: Outstanding check no. ' + c1.n, '(' + n2(c1.a) + ')').replace('<td class="num">((', '<td class="num">(').replace('))', ')') + '';
    bank = '<tr><th scope="row">Balance per bank statement</th><td class="num">$' + n2(D.B0) + '</td></tr><tr><th scope="row">Add: Deposit in transit, ' + D.P.slice(0, 3) + ' ' + D.L0 + '</th><td class="num">' + n2(D.dp0) + '</td></tr><tr><th scope="row">Deduct: Outstanding check no. ' + c1.n + '</th><td class="num">(' + n2(c1.a) + ')</td></tr><tr><th scope="row">Deduct: Outstanding check no. ' + c2.n + '</th><td class="num">(' + n2(c2.a) + ')</td></tr><tr class="tot"><th scope="row">Adjusted bank balance</th><td class="num">$' + n2(D.A0) + '</td></tr>';
    var book = '<tr><th scope="row">Balance per books (general ledger)</th><td class="num">$' + n2(D.G0) + '</td></tr><tr><th scope="row">Add: Interest earned on checking account</th><td class="num">' + n2(D.pi) + '</td></tr><tr><th scope="row">Deduct: Bank service fee</th><td class="num">(' + n2(D.pf) + ')</td></tr><tr class="tot"><th scope="row">Adjusted book balance</th><td class="num">$' + n2(D.A0) + '</td></tr>';
    return '<div class="docwrap" tabindex="0" role="region" aria-label="Last month\u2019s bank reconciliation"><div class="doc"><div class="dochead"><p class="docco">Purple Mountain Print Studio</p><h3 class="doctitle">Bank Reconciliation</h3><p class="docsub">Tuckasegee Valley Bank, business checking account ending in ' + D.last4 + '<br>As of ' + dt + '</p></div>' +
      '<table class="dt"><caption>Bank side</caption><thead><tr><th scope="col">Item</th><th scope="col" class="num">Amount</th></tr></thead><tbody>' + bank + '</tbody></table>' +
      '<table class="dt"><caption>Book side</caption><thead><tr><th scope="col">Item</th><th scope="col" class="num">Amount</th></tr></thead><tbody>' + book + '</tbody></table>' +
      '<p class="docfoot">The adjusted bank balance equals the adjusted book balance. The adjusting entries for the interest and service fee were recorded on ' + dt + '.<br>Prepared by: A. Rivera, Staff Accountant &nbsp;&middot;&nbsp; Reviewed by: M. Chen, Controller</p></div></div>';
  }
  function ledgerDoc(D) {
    var rows = '<tr><td>' + dl(D, 1) + '</td><td></td><td>Balance forward</td><td class="num"></td><td class="num"></td><td class="num">' + n2(D.A0) + '</td></tr>';
    D.bl.forEach(function (e) { rows += '<tr><td>' + dl(D, e.day) + '</td><td>' + esc(e.ref) + '</td><td>' + esc(e.desc) + '</td><td class="num">' + (e.dr ? n2(e.dr) : '') + '</td><td class="num">' + (e.cr ? n2(e.cr) : '') + '</td><td class="num">' + n2(e.bal) + '</td></tr>'; });
    return '<div class="docwrap" tabindex="0" role="region" aria-label="Company cash ledger"><div class="doc"><div class="dochead"><p class="docco">Purple Mountain Print Studio</p><h3 class="doctitle">General Ledger: Cash</h3><p class="docsub">Account 101, Cash (Tuckasegee Valley Bank checking)<br>' + D.M + ' 1, ' + D.Y + ' to ' + D.M + ' ' + D.L1 + ', ' + D.Y + '</p></div>' +
      '<table class="dt"><caption>Cash account activity for ' + D.M + '</caption><thead><tr><th scope="col">Date</th><th scope="col">Reference</th><th scope="col">Description</th><th scope="col" class="num">Debit</th><th scope="col" class="num">Credit</th><th scope="col" class="num">Balance</th></tr></thead><tbody>' + rows + '</tbody><tfoot><tr><th scope="row" colspan="5">Ending cash balance per general ledger, ' + D.M + ' ' + D.L1 + '</th><td class="num">$' + n2(D.G1) + '</td></tr></tfoot></table>' +
      '<p class="docfoot">Supporting document: the invoice from Blue Ridge Media for the advertising paid by debit card on ' + dl(D, 0).replace(' 0', '') + ' shows a total of <strong>' + fmt(D.dcTrue) + '</strong>.</p></div></div>';
  }
  function bankDoc(D) {
    var rows = '';
    D.bk.forEach(function (e) { rows += '<tr><td>' + dl(D, e.day) + '</td><td>' + esc(e.desc) + '</td><td>' + (e.chk || '') + '</td><td class="num">' + (e.wd ? n2(e.wd) : '') + '</td><td class="num">' + (e.dep ? n2(e.dep) : '') + '</td><td class="num">' + n2(e.bal) + '</td></tr>'; });
    return '<div class="docwrap" tabindex="0" role="region" aria-label="Bank statement"><div class="doc bank"><div class="dochead"><p class="docco bankname">Tuckasegee Valley Bank</p><h3 class="doctitle">Business Checking Statement</h3><p class="docsub">Statement period: ' + D.M + ' 1, ' + D.Y + ' to ' + D.M + ' ' + D.L1 + ', ' + D.Y + '<br>Account ending in ' + D.last4 + '<br>Purple Mountain Print Studio, 100 Mill Street, Cullowhee, NC 28723</p></div>' +
      '<table class="dt"><caption>Account summary</caption><thead><tr><th scope="col">Summary</th><th scope="col" class="num">Amount</th></tr></thead><tbody><tr><th scope="row">Beginning balance, ' + D.M + ' 1</th><td class="num">$' + n2(D.B0) + '</td></tr><tr><th scope="row">Deposits and other credits (' + D.ndep + ')</th><td class="num">' + n2(D.tdep) + '</td></tr><tr><th scope="row">Checks and other debits (' + D.nwd + ')</th><td class="num">(' + n2(D.twd) + ')</td></tr><tr class="tot"><th scope="row">Ending balance, ' + D.M + ' ' + D.L1 + '</th><td class="num">$' + n2(D.Eb) + '</td></tr></tbody></table>' +
      '<table class="dt"><caption>Account activity</caption><thead><tr><th scope="col">Date</th><th scope="col">Description</th><th scope="col">Check no.</th><th scope="col" class="num">Withdrawals</th><th scope="col" class="num">Deposits</th><th scope="col" class="num">Balance</th></tr></thead><tbody><tr><td>' + dl(D, 1) + '</td><td>Beginning balance</td><td></td><td class="num"></td><td class="num"></td><td class="num">' + n2(D.B0) + '</td></tr>' + rows + '</tbody></table>' +
      '<div class="docnote"><p><strong>Message from the bank:</strong> ' + esc(D.msg) + '</p></div></div></div>';
  }
  function renderGiven(D) {
    L.chartList(ACCTS);
    document.getElementById('givenBox').innerHTML = '<h3>Your document packet</h3><p>Use the three documents below. Dollar amounts are in whole dollars.</p><h4>Document 1: Last month\u2019s bank reconciliation</h4>' + priorDoc(D) + '<h4>Document 2: This month\u2019s cash records (company books)</h4>' + ledgerDoc(D) + '<h4>Document 3: This month\u2019s bank statement</h4>' + bankDoc(D);
  }

  /* ---------- steps ---------- */
  function step1(D) {
    var a = [['Deposit in transit of ' + fmt(D.dp0) + ' from last month\u2019s reconciliation', 'pd0', CLR[0]]].concat(D.prior.map(function (p, i) { return ['Outstanding check no. ' + p.n + ' for ' + fmt(p.a) + ' from last month\u2019s reconciliation', 'pc' + i, p.clr ? CLR[0] : CLR[1]]; }));
    var ra = a.map(function (x) { return '<tr><th scope="row">' + esc(x[0]) + '</th><td data-label="Status">' + H.select(x[1], x[0], CLR) + '</td></tr>'; }).join('');
    var rb = D.items.map(function (x, i) { return '<tr><th scope="row">' + esc(x.t) + '</th><td data-label="How to handle it">' + H.select('it' + i, 'Item ' + (i + 1) + ', how to handle it', SIDEOPT) + '</td></tr>'; }).join('');
    return '<p><strong>Part A.</strong> Compare Document 1 with Document 3. For each item that was outstanding at the end of ' + D.P + ', select whether it cleared the bank during ' + D.M + '.</p><table class="tb entry classify"><caption class="sr-only">Last month\u2019s outstanding items</caption><thead><tr><th scope="col">Item</th><th scope="col">Status</th></tr></thead><tbody>' + ra + '</tbody></table>' +
      '<p><strong>Part B.</strong> Compare Document 2 with Document 3. For each difference, select how it is handled in this month\u2019s bank reconciliation.</p><table class="tb entry classify"><caption class="sr-only">Differences between the books and the bank statement</caption><thead><tr><th scope="col">Difference</th><th scope="col">How to handle it</th></tr></thead><tbody>' + rb + '</tbody></table>';
  }
  function check1(D) {
    var r = [H.chk.sel('pd0', CLR[0])]; D.prior.forEach(function (p, i) { r.push(H.chk.sel('pc' + i, p.clr ? CLR[0] : CLR[1])); });
    D.items.forEach(function (x, i) { r.push(H.chk.sel('it' + i, x.a)); }); return H.tally(r);
  }
  function row(label, id, lab2) { return '<tr><th scope="row">' + label + '</th><td>' + H.money(id, lab2 || label) + '</td></tr>'; }
  function signRow(label, sid, aid) { return '<tr><th scope="row">' + label + ' ' + H.select(sid, label + ', add or deduct', ['Add', 'Deduct']) + '</th><td>' + H.money(aid, label + ', amount') + '</td></tr>'; }
  function step2(D) {
    var d1 = D.M + ' ' + D.L1 + ', ' + D.Y;
    var oc = D.out.map(function (o, i) { return '<tr><th scope="row">Deduct: Outstanding check ' + (i + 1) + ', check number ' + H.plain('on' + i, 'Outstanding check ' + (i + 1) + ', check number') + '</th><td>' + H.money('oa' + i, 'Outstanding check ' + (i + 1) + ', amount') + '</td></tr>'; }).join('');
    var bank = '<table class="tb entry recform"><caption>Bank side</caption><thead><tr><th scope="col">Item</th><th scope="col" class="num">Amount</th></tr></thead><tbody>' +
      row('Balance per bank statement, ' + d1, 'bs') + row('Add: Deposit in transit', 'dp') + row('Total deposits in transit', 'dpt') + oc + row('Total outstanding checks', 'oct') + signRow('Bank error:', 'bes', 'bea') + row('Adjusted bank balance', 'abb') + '</tbody></table>';
    var book = '<table class="tb entry recform"><caption>Book side</caption><thead><tr><th scope="col">Item</th><th scope="col" class="num">Amount</th></tr></thead><tbody>' +
      row('Balance per books, ' + d1, 'gb') + row('Add: Note receivable collected by the bank', 'nt') + row('Add: Interest earned on the note', 'ni') + row('Add: Interest earned on the checking account', 'ic') + row('Deduct: NSF check', 'ns') + row('Deduct: EFT payment for utilities', 'ut') + row('Deduct: Bank service fee', 'sf') + signRow('Company error:', 'ces', 'cea') + row('Adjusted book balance', 'abk') + row('Difference between the adjusted balances', 'dif') + '</tbody></table>';
    return '<p>Complete the formal reconciliation as of ' + d1 + '. Enter every amount as a positive number. For the two errors, select whether the amount is added or deducted. List each outstanding check, including any from last month that has not cleared. Enter 0 for the difference if the balances agree.</p>' + bank + book;
  }
  function check2(D) {
    var r = [H.chk.amt('bs', D.Eb), H.chk.amt('dp', D.dpT), H.chk.amt('dpt', D.dpT)], used = {}, i;
    D.out.forEach(function (o, k) {
      var en = H.$('on' + k), ea = H.$('oa' + k), nv = String(en.value).replace(/[^0-9]/g, ''), av = parseFloat(String(ea.value).replace(/,/g, '')), m = -1, j;
      for (j = 0; j < D.out.length; j++) if (!used[j] && String(D.out[j].n) === nv) { m = j; break; }
      if (m >= 0) used[m] = true;
      r.push(H.mark(en, m >= 0), H.mark(ea, m >= 0 && !isNaN(av) && Math.round(av) === D.out[m].a));
    });
    r.push(H.chk.amt('oct', D.totOut), H.chk.sel('bes', D.bankAdd ? 'Add' : 'Deduct'), H.chk.amt('bea', D.bankAmt), H.chk.amt('abb', D.adjBank));
    r.push(H.chk.amt('gb', D.G1), H.chk.amt('nt', D.np), H.chk.amt('ni', D.ni), H.chk.amt('ic', D.ic), H.chk.amt('ns', D.ns), H.chk.amt('ut', D.ut), H.chk.amt('sf', D.sf), H.chk.sel('ces', D.ceDir), H.chk.amt('cea', D.ce), H.chk.amt('abk', D.adjBook), H.chk.amt0('dif', 0));
    return H.tally(r);
  }
  function one(t, i) { var p = 'e' + i; return L.withAnalysis(t.lines.length === 2 ? L.jeBlock(p, t.label, t.text, ACCTS) : L.compoundBlock(p, t.label, t.text, ACCTS, t.lines), p, t.label); }
  function chk(t, i) { var p = 'e' + i; return (t.lines.length === 2 ? L.checkJe(p, t.lines[0].a, t.lines[1].a, t.lines[0].amt) : L.checkCompound(p, t.lines)).concat(L.checkAnalysis(p, ACCTS, t.lines)); }
  function step3(D) {
    return '<p>The company must record every item on the book side of the reconciliation. It does not record deposits in transit, outstanding checks, or bank errors, because the company\u2019s books are already correct for those items.</p>' + one(D.ent1, 1) + one(D.ent2, 2) + one(D.ent3, 3) +
      L.amtTable('After the entries', [['Cash balance in the general ledger after you post Entries 1 through 3', 'k_gl', true]], 'Item') +
      '<p>Do the adjusted bank balance and the cash balance in the general ledger now agree? ' + H.select('k_agree', 'Do the balances agree', ['Yes', 'No']) + '</p>';
  }
  function check3(D) { return H.tally(chk(D.ent1, 1).concat(chk(D.ent2, 2), chk(D.ent3, 3), [H.chk.amt('k_gl', D.adjBook), H.chk.sel('k_agree', 'Yes')])); }
  HW.start({ page: 'hw3', compute: compute, renderGiven: renderGiven, steps: [
    { n: 1, pts: 10, short: 'Compare the documents', render: step1, check: check1 },
    { n: 2, pts: 16, short: 'Prepare the bank reconciliation', render: step2, check: check2 },
    { n: 3, pts: 14, short: 'Adjusting entries and the cash balance', render: step3, check: check3 }
  ] });
})();
