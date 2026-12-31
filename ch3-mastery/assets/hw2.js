(function () {
  var H = HW, L = HL, esc = H.esc, fmt = H.fmt;
  var ACCTS = C3.sub(['Cash', 'Supplies', 'Prepaid Rent', 'Prepaid Insurance', 'Equipment', 'Accumulated Depreciation', 'Deferred Revenue', 'Unearned Revenue', 'Service Revenue', 'Rent Expense', 'Insurance Expense', 'Supplies Expense', 'Depreciation Expense', 'Salaries Expense', 'Utilities Expense']);
  var SIDES = ['Debit', 'Credit'];

  function compute(R, Y) {
    var rentMo = R.pick([6, 12]), rentPer = R.step(500, 900, 50), rentPaid = rentMo * rentPer, rentUsed = R.ri(2, rentMo - 2);
    var insMo = R.pick([12, 24]), insPer = R.step(100, 250, 25), insPaid = insMo * insPer, insUsed = R.ri(3, 9);
    var supBeg = R.step(2000, 3500, 100), supBuy = R.step(1500, 2800, 100), supEnd = R.step(900, 1800, 100), supUsed = supBeg + supBuy - supEnd;
    var eqCost = R.step(28000, 52000, 1000), eqSalv = R.step(2000, 6000, 1000), eqLife = R.pick([5, 8, 10]), months = R.pick([6, 12]); if (eqLife === 8) months = 12;
    var dep = (eqCost - eqSalv) / eqLife * months / 12;
    var advSess = R.pick([4, 5, 8]), advPer = R.step(150, 400, 50), advTot = advSess * advPer, advGiven = R.ri(1, advSess - 1), rev = advPer * advGiven;
    var def = C3.defName(R);
    var niBefore = R.step(30000, 60000, 500);
    var ent = [
      { k: 'rent', label: 'Adjust 1', text: 'Prepaid Rent was debited for ' + fmt(rentPaid) + ' when ' + rentMo + ' months of rent were paid in advance. ' + rentUsed + ' months have now passed.', lines: [{ a: 'Rent Expense', s: 'Dr', amt: rentPer * rentUsed }, { a: 'Prepaid Rent', s: 'Cr', amt: rentPer * rentUsed }] },
      { k: 'ins', label: 'Adjust 2', text: 'Prepaid Insurance was debited for ' + fmt(insPaid) + ' for a ' + insMo + '-month policy. ' + insUsed + ' months of coverage have now passed.', lines: [{ a: 'Insurance Expense', s: 'Dr', amt: insPer * insUsed }, { a: 'Prepaid Insurance', s: 'Cr', amt: insPer * insUsed }] },
      { k: 'sup', label: 'Adjust 3', text: 'Supplies had a balance of ' + fmt(supBeg + supBuy) + ' (' + fmt(supBeg) + ' at the start plus ' + fmt(supBuy) + ' purchased). A count shows ' + fmt(supEnd) + ' of supplies left.', lines: [{ a: 'Supplies Expense', s: 'Dr', amt: supUsed }, { a: 'Supplies', s: 'Cr', amt: supUsed }] },
      { k: 'dep', label: 'Adjust 4', text: 'Equipment cost ' + fmt(eqCost) + ' with a residual value of ' + fmt(eqSalv) + ' and a ' + eqLife + '-year life. Record depreciation for ' + months + ' months using the straight-line method.', lines: [{ a: 'Depreciation Expense', s: 'Dr', amt: dep }, { a: 'Accumulated Depreciation', s: 'Cr', amt: dep }] },
      { k: 'def', label: 'Adjust 5', text: 'Customers prepaid ' + fmt(advTot) + ' for ' + advSess + ' sessions, recorded in ' + def + '. The company has now held ' + advGiven + ' of the sessions.', lines: [{ a: 'Deferred Revenue', s: 'Dr', amt: rev }, { a: 'Service Revenue', s: 'Cr', amt: rev }] }
    ];
    var cls = C3.shuffle(R, [['Prepaid Insurance', 'Asset', 'Debit'], ['Accumulated Depreciation', 'Contra asset', 'Credit'], [def, 'Liability', 'Credit'], ['Depreciation Expense', 'Expense', 'Debit'], ['Insurance Expense', 'Expense', 'Debit'], ['Supplies', 'Asset', 'Debit']]);
    var expTot = rentPer * rentUsed + insPer * insUsed + supUsed + dep;
    return { Y: Y, ent: ent, cls: cls, def: def,
      f: { rentLeft: rentPaid - rentPer * rentUsed, insLeft: insPaid - insPer * insUsed, supEnd: supEnd, ad: dep, bv: eqCost - dep, defLeft: advTot - rev, expTot: expTot, niAfter: niBefore - expTot + rev, niBefore: niBefore, eqCost: eqCost, rentPaid: rentPaid, insPaid: insPaid, advTot: advTot, rev: rev } };
  }
  function renderGiven(D) {
    L.chartList(ACCTS);
    document.getElementById('chartList').insertAdjacentHTML('afterend', '<p>' + esc(C3.ACCT_NOTE) + ' Accumulated Depreciation is a contra asset account. It has a credit balance and reduces the Equipment it is paired with.</p>');
    document.getElementById('givenBox').innerHTML = '<p>Before the adjusting entries, net income for the period is <strong>' + fmt(D.f.niBefore) + '</strong>. Use this figure in Step 3.</p>';
  }
  function step1(D) {
    var rows = D.cls.map(function (c, i) {
      return '<tr><th scope="row">' + esc(c[0]) + '</th><td data-label="Type">' + H.select('c' + i + '_t', c[0] + ' account type', C3.TYPES, 'Select type…') + '</td><td data-label="Normal balance">' + H.select('c' + i + '_s', c[0] + ' normal balance', SIDES, 'Select side…') + '</td></tr>';
    }).join('');
    return '<table class="tb entry classify"><caption class="sr-only">Account types and normal balances</caption><thead><tr><th scope="col">Account</th><th scope="col">Account type</th><th scope="col">Normal balance</th></tr></thead><tbody>' + rows + '</tbody></table>';
  }
  function check1(D) { var r = []; D.cls.forEach(function (c, i) { r.push(H.chk.sel('c' + i + '_t', c[1]), H.chk.sel('c' + i + '_s', c[2])); }); return H.tally(r); }
  function step2(D) { return D.ent.map(function (t, i) { return L.withAnalysis(L.jeBlock('b' + i, t.label, t.text, ACCTS), 'b' + i, t.label); }).join(''); }
  function check2(D) { var r = []; D.ent.forEach(function (t, i) { r = r.concat(L.checkJe('b' + i, t.lines[0].a, t.lines[1].a, t.lines[0].amt), L.checkAnalysis('b' + i, ACCTS, t.lines)); }); return H.tally(r); }
  function step3(D) {
    var f = D.f;
    return '<p>Equipment is still shown at its cost of ' + fmt(f.eqCost) + '. Use your adjusting entries from Step 2.</p>' + L.amtTable('Balances and net income after the adjusting entries', [
      ['Prepaid Rent balance after adjusting', 'p_rent'], ['Prepaid Insurance balance after adjusting', 'p_ins'], ['Supplies balance after adjusting', 'p_sup'],
      ['Accumulated Depreciation balance after adjusting', 'p_ad'], ['Book value of the equipment (cost minus accumulated depreciation)', 'p_bv', 1],
      ['Deferred Revenue balance after adjusting', 'p_def'], ['Total expense recognized by Adjust 1 through Adjust 4', 'p_exp'], ['Net income after all five adjusting entries', 'p_ni', 1]], 'Item');
  }
  function check3(D) {
    var f = D.f; return H.tally([H.chk.amt('p_rent', f.rentLeft), H.chk.amt('p_ins', f.insLeft), H.chk.amt('p_sup', f.supEnd), H.chk.amt('p_ad', f.ad), H.chk.amt('p_bv', f.bv), H.chk.amt('p_def', f.defLeft), H.chk.amt('p_exp', f.expTot), H.chk.amt('p_ni', f.niAfter)]);
  }
  HW.start({ page: 'hw2', compute: compute, renderGiven: renderGiven, steps: [
    { n: 1, pts: 5, short: 'Account types and normal balances', render: step1, check: check1 },
    { n: 2, pts: 12, short: 'Prepaid and deferred adjusting entries', render: step2, check: check2 },
    { n: 3, pts: 8, short: 'Balances after adjusting', render: step3, check: check3 }
  ] });
})();
