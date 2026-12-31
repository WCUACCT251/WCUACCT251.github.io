(function () {
  var H = HW, L = HL, esc = H.esc, fmt = H.fmt;
  var ACCTS = C6.sub(['Cash', 'Accounts Receivable', 'Inventory', 'Merchandise Inventory', 'Accounts Payable', 'Sales Revenue', 'Cost of Goods Sold', 'Cost of Sales']);
  function compute(R, Y) {
    var u = R.step(100, 300, 50), c = R.ri(18, 40), P = u * c, fr = R.step(150, 600, 50), ru = R.pick([10, 20, 25, 30]), rc = ru * c, B = P - rc, d = Math.round(B * 2 / 100), cash = B - d;
    var su = R.step(60, Math.min(u - 10, 200), 10), sp = c + R.ri(12, 25), srev = su * sp, scost = su * c;
    var beg = R.step(8000, 20000, 1000);
    var ent1 = [
      { label: 'Entry 1', text: 'Purchased ' + u + ' lanterns on account at ' + fmt(c) + ' each. Terms are 2/10, n/30.', lines: [{ a: 'Inventory', s: 'Dr', amt: P }, { a: 'Accounts Payable', s: 'Cr', amt: P }] },
      { label: 'Entry 2', text: 'Paid ' + fmt(fr) + ' in cash to the carrier for freight on the purchase. The goods were shipped FOB shipping point.', lines: [{ a: 'Inventory', s: 'Dr', amt: fr }, { a: 'Cash', s: 'Cr', amt: fr }] },
      { label: 'Entry 3', text: 'Returned ' + ru + ' of the lanterns to the supplier because they were defective. The supplier reduced the amount owed.', lines: [{ a: 'Accounts Payable', s: 'Dr', amt: rc }, { a: 'Inventory', s: 'Cr', amt: rc }] },
      { label: 'Entry 4', text: 'Paid the remaining balance owed within the discount period and took the 2% discount.', lines: [{ a: 'Accounts Payable', s: 'Dr', amt: B }, { a: 'Cash', s: 'Cr', amt: cash }, { a: 'Inventory', s: 'Cr', amt: d }] }
    ];
    var ent2 = [
      { label: 'Entry 5', text: 'Sold ' + su + ' lanterns on account at ' + fmt(sp) + ' each.', lines: [{ a: 'Accounts Receivable', s: 'Dr', amt: srev }, { a: 'Sales Revenue', s: 'Cr', amt: srev }] },
      { label: 'Entry 6', text: 'Record the cost of the ' + su + ' lanterns sold in Entry 5. Each lantern cost ' + fmt(c) + '.', lines: [{ a: 'Cost of Goods Sold', s: 'Dr', amt: scost }, { a: 'Inventory', s: 'Cr', amt: scost }] }
    ];
    var adj = R.step(900, 3000, 100);
    var ent3 = [{ label: 'Entry 7', text: 'At the end of ' + Y + ', the company reports under last-in, first-out (LIFO) for tax purposes but keeps its records under FIFO. Cost of goods sold under LIFO is ' + fmt(adj) + ' higher than under FIFO. Record the year-end adjustment.', lines: [{ a: 'Cost of Goods Sold', s: 'Dr', amt: adj }, { a: 'Inventory', s: 'Cr', amt: adj }] }];
    var invEnd = beg + P + fr - rc - d - scost;
    return { Y: Y, u: u, c: c, P: P, fr: fr, ru: ru, rc: rc, B: B, d: d, cash: cash, su: su, sp: sp, srev: srev, scost: scost, beg: beg, adj: adj, ent1: ent1, ent2: ent2, ent3: ent3, invEnd: invEnd, invAdj: invEnd - adj, gp: srev - scost, netP: P + fr - rc - d, cogsAfter: scost + adj };
  }
  function renderGiven(D) {
    L.chartList(ACCTS);
    document.getElementById('chartList').insertAdjacentHTML('afterend', '<p>' + esc(C6.ACCT_NOTE) + '</p>');
    document.getElementById('givenBox').innerHTML = '<p class="hint-gen">Purple &amp; Gold Provisions uses a perpetual inventory system. Inventory had a beginning balance of ' + fmt(D.beg) + ' in ' + D.Y + '. All of your other figures appear in the steps below.</p>';
  }
  function mk(list, start) { return list.map(function (t, i) { return L.withAnalysis(t.lines.length === 2 ? L.jeBlock('e' + (start + i), t.label, t.text, ACCTS) : L.compoundBlock('e' + (start + i), t.label, t.text, ACCTS, t.lines), 'e' + (start + i), t.label); }).join(''); }
  function chk(list, start) { var r = []; list.forEach(function (t, i) { var p = 'e' + (start + i); r = r.concat(t.lines.length === 2 ? L.checkJe(p, t.lines[0].a, t.lines[1].a, t.lines[0].amt) : L.checkCompound(p, t.lines), L.checkAnalysis(p, ACCTS, t.lines)); }); return r; }
  function step1(D) { return '<p>Purple &amp; Gold Provisions sells camping lanterns. Record each purchase event. Use the Inventory account for the cost of goods the company buys, including freight.</p>' + mk(D.ent1, 0); }
  function check1(D) { return H.tally(chk(D.ent1, 0)); }
  function step2(D) { return '<p>Now record a sale. Under the perpetual system, a sale takes two entries: one for the revenue and one for the cost.</p>' + mk(D.ent2, 4); }
  function check2(D) { return H.tally(chk(D.ent2, 4)); }
  function step3(D) {
    return '<p>Use Entries 1 through 6 to answer the questions, and then record the year-end adjustment. Enter each amount in dollars.</p>' +
      L.amtTable('Inventory and gross profit', [['Net cost of the purchase, including freight, less the return and discount', 'k_net'], ['Inventory balance after Entry 6', 'k_inv'], ['Gross profit on the sale in Entries 5 and 6', 'k_gp', true]], 'Item') +
      mk(D.ent3, 6) +
      L.amtTable('After the adjustment', [['Inventory balance after Entry 7', 'k_inv2'], ['Total cost of goods sold recorded for Entries 6 and 7', 'k_gp2', true]], 'Item');
  }
  function check3(D) { var r = [H.chk.amt('k_net', D.netP), H.chk.amt('k_inv', D.invEnd), H.chk.amt('k_gp', D.gp)].concat(chk(D.ent3, 6), [H.chk.amt('k_inv2', D.invAdj), H.chk.amt('k_gp2', D.cogsAfter)]); return H.tally(r); }
  HW.start({ page: 'hw3', compute: compute, renderGiven: renderGiven, steps: [
    { n: 1, pts: 10, short: 'Purchase entries', render: step1, check: check1 },
    { n: 2, pts: 6, short: 'Sales entries', render: step2, check: check2 },
    { n: 3, pts: 9, short: 'Balances and the year-end adjustment', render: step3, check: check3 }
  ] });
})();
