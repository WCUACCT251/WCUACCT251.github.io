(function () {
  var H = HW, L = HL, esc = H.esc, fmt = H.fmt;
  var ACT = ['Separation of duties', 'Physical controls', 'Proper authorization', 'Reconciliations', 'Performance reviews', 'Employee management'];
  var SW = ['Strong control', 'Weakness'];
  var PD = ['Preventive control', 'Detective control'];
  var ELEM = ['Opportunity', 'Motivation', 'Rationalization'];
  var COSO = ['Control environment', 'Risk assessment', 'Control activities', 'Information and communication', 'Monitoring'];
  function compute(R, Y) {
    var lim = R.step(300, 1000, 100), chk2 = R.step(1000, 5000, 500);
    var pool = [
      ['The employee who sells tickets at the box office also collects the tickets at the door.', 0, 'Weakness'],
      ['Concession supplies are kept in a locked room, and only the manager has a key.', 1, 'Strong control'],
      ['Any employee may refund a customer\u2019s money without asking anyone for approval.', 2, 'Weakness'],
      ['Each month, the accountant compares the cash records to the bank statement and follows up on every difference.', 3, 'Strong control'],
      ['Each week, the manager compares concession sales to the number of tickets sold and investigates large gaps.', 4, 'Strong control'],
      ['New employees receive the written cash-handling rules and sign that they understand them.', 5, 'Strong control'],
      ['Only the manager may approve a purchase over ' + fmt(lim) + '.', 2, 'Strong control'],
      ['The employee who records the cash receipts also makes the daily bank deposit.', 0, 'Weakness'],
      ['The safe is left unlocked during the day so that employees have easy access to cash.', 1, 'Weakness'],
      ['The cash records are compared to the bank statement only once each year.', 3, 'Weakness']
    ];
    var sc = C4.shuffle(R, pool).slice(0, 6).map(function (p) { return { t: p[0], a: ACT[p[1]], s: p[2] }; });
    var pd = C4.shuffle(R, [['A locked storage room for concession supplies', 'Preventive control'], ['A monthly bank reconciliation', 'Detective control'], ['Separation of duties between ticket sales and ticket collection', 'Preventive control'], ['A weekly comparison of concession sales to tickets sold', 'Detective control'], ['Passwords on the point-of-sale system', 'Preventive control'], ['An audit of the cash records by an outside accounting firm', 'Detective control']]).slice(0, 4);
    var mot = R.pick([['A box office employee has large credit card debt and needs money quickly.'], ['A manager\u2019s bonus depends on a profit target that the theatre is unlikely to reach.']])[0];
    var rat = R.pick([['The employee tells himself, \u201CI will pay it back next month, and no one will miss it.\u201D'], ['A manager thinks, \u201CThe owner underpays everyone, so I deserve a little extra.\u201D']])[0];
    var opp = R.pick([['One employee counts the cash, makes the deposit, and records the receipts, and no one reviews the work.'], ['No one ever compares the nightly cash count to the number of tickets sold.']])[0];
    var fr = C4.shuffle(R, [[mot, 'Motivation'], [rat, 'Rationalization'], [opp, 'Opportunity']]);
    var rev = R.step(2000000, 9000000, 500000), loss = Math.round(rev * 0.05), ni0 = loss + R.step(150000, 600000, 50000);
    var ex = C4.shuffle(R, [
      ['The owner insists that every employee follow the ethics policy, and she follows it herself.', 'Control environment'],
      ['The manager lists the ways a ticket could be given away without payment and ranks which risk is greatest.', 'Risk assessment'],
      ['Checks over ' + fmt(chk2) + ' need two signatures.', 'Control activities'],
      ['Employees can report suspected theft to an anonymous hotline, and the manager reports results to the owner each month.', 'Information and communication'],
      ['The manager reviews each day\u2019s cash count and fixes any problems right away.', 'Monitoring']
    ]);
    return { Y: Y, sc: sc, pd: pd, fr: fr, rev: rev, ni0: ni0, loss: loss, ni1: ni0 - loss, ex: ex };
  }
  function renderGiven(D) { document.getElementById('givenBox').innerHTML = '<p class="hint-gen">All of your situations appear in the steps below.</p>'; }
  function step1(D) {
    var r = D.sc.map(function (c, i) { return '<tr><th scope="row">' + esc(c.t) + '</th><td data-label="Control activity">' + H.select('a' + i, 'Situation ' + (i + 1) + ', control activity', ACT) + '</td><td data-label="Strong or weak">' + H.select('s' + i, 'Situation ' + (i + 1) + ', strong control or weakness', SW) + '</td></tr>'; }).join('');
    var r2 = D.pd.map(function (c, i) { return '<tr><th scope="row">' + esc(c[0]) + '</th><td data-label="Type of control">' + H.select('d' + i, c[0] + ', type of control', PD) + '</td></tr>'; }).join('');
    return '<p>Catamount Campus Cinema reviews its procedures. For each situation, choose the control activity involved and whether it is a strong control or a weakness.</p><table class="tb entry classify"><caption class="sr-only">Situations at the cinema</caption><thead><tr><th scope="col">Situation</th><th scope="col">Control activity</th><th scope="col">Strong or weak</th></tr></thead><tbody>' + r + '</tbody></table>' +
      '<p>Next, choose whether each control is designed to prevent a problem or to detect a problem that already happened.</p><table class="tb entry classify"><caption class="sr-only">Preventive and detective controls</caption><thead><tr><th scope="col">Control</th><th scope="col">Type of control</th></tr></thead><tbody>' + r2 + '</tbody></table>';
  }
  function check1(D) { var r = []; D.sc.forEach(function (c, i) { r.push(H.chk.sel('a' + i, c.a), H.chk.sel('s' + i, c.s)); }); D.pd.forEach(function (c, i) { r.push(H.chk.sel('d' + i, c[1])); }); return H.tally(r); }
  function step2(D) {
    var r = D.fr.map(function (c, i) { return '<tr><th scope="row">' + esc(c[0]) + '</th><td data-label="Element">' + H.select('f' + i, 'Situation ' + (i + 1) + ', element of the fraud triangle', ELEM) + '</td></tr>'; }).join('');
    return '<p>Every fraud has three elements. Select the element that each situation shows.</p><table class="tb entry classify"><caption class="sr-only">Fraud triangle</caption><thead><tr><th scope="col">Situation</th><th scope="col">Element of the fraud triangle</th></tr></thead><tbody>' + r + '</tbody></table>' +
      '<p>Which of the three elements can a company control the most by using internal controls? ' + H.select('fbest', 'Element a company can control the most', ELEM) + '</p>' +
      '<p>The Association of Certified Fraud Examiners estimates that a typical organization loses about 5% of its revenues to fraud each year. Catamount Campus Cinema expects revenues of ' + fmt(D.rev) + ' for ' + D.Y + ' and net income of ' + fmt(D.ni0) + ' before any fraud losses. Enter each amount in dollars.</p>' +
      L.amtTable('Estimated fraud loss', [['Estimated fraud loss at 5% of revenues', 'fl'], ['Net income after the estimated fraud loss', 'fni', true]], 'Item');
  }
  function check2(D) { var r = []; D.fr.forEach(function (c, i) { r.push(H.chk.sel('f' + i, c[1])); }); r.push(H.chk.sel('fbest', 'Opportunity'), H.chk.amt('fl', D.loss), H.chk.amt('fni', D.ni1)); return H.tally(r); }
  function step3(D) {
    var r = D.ex.map(function (c, i) { return '<tr><th scope="row">' + esc(c[0]) + '</th><td data-label="Component">' + H.select('c' + i, 'Example ' + (i + 1) + ', component of internal control', COSO) + '</td></tr>'; }).join('');
    return '<p>The Committee of Sponsoring Organizations (COSO) describes five components of internal control. Select the component that each example shows.</p><table class="tb entry classify"><caption class="sr-only">Components of internal control</caption><thead><tr><th scope="col">Example</th><th scope="col">Component</th></tr></thead><tbody>' + r + '</tbody></table>' +
      '<p>Who has the final responsibility for establishing internal control? ' + H.select('who', 'Who is responsible for internal control', ['Top executives, such as the CEO and CFO', 'The external auditor', 'The cashiers', 'The Securities and Exchange Commission']) + '</p>' +
      '<p>A ticket seller and a ticket taker work together to steal cash, so the separation of duties no longer protects the cinema. What is this limitation of internal control called? ' + H.select('lim', 'Limitation of internal control', ['Collusion', 'Preventive control', 'Monitoring', 'Reconciliation']) + '</p>';
  }
  function check3(D) { var r = []; D.ex.forEach(function (c, i) { r.push(H.chk.sel('c' + i, c[1])); }); r.push(H.chk.sel('who', 'Top executives, such as the CEO and CFO'), H.chk.sel('lim', 'Collusion')); return H.tally(r); }
  HW.start({ page: 'hw1', compute: compute, renderGiven: renderGiven, steps: [
    { n: 1, pts: 7, short: 'Control activities', render: step1, check: check1 },
    { n: 2, pts: 6, short: 'Fraud triangle and fraud losses', render: step2, check: check2 },
    { n: 3, pts: 7, short: 'Components of internal control', render: step3, check: check3 }
  ] });
})();
