(function () {
  var H = HW, L = HL, esc = H.esc, fmt = H.fmt;
  var ACCTS = C6.sub(['Cash', 'Accounts Receivable', 'Inventory', 'Merchandise Inventory', 'Accounts Payable', 'Sales Revenue', 'Cost of Goods Sold', 'Cost of Sales']);
  var PLACE = ['Current asset on the balance sheet', 'Expense deducted to find gross profit', 'Revenue at the top of the income statement', 'Operating expense below gross profit', 'Other expense below operating income'];
  function compute(R, Y) {
    var bi = R.step(40000, 90000, 5000), pu = R.step(300000, 600000, 10000), ei = R.step(35000, 95000, 5000);
    var cogs = bi + pu - ei, sales = Math.round(cogs * R.pick([1.4, 1.5, 1.6, 1.75]) / 1000) * 1000;
    var gp = sales - cogs, sell = R.step(20000, 50000, 5000), adm = R.step(15000, 40000, 5000), opex = sell + adm, oi = gp - opex;
    var intx = R.step(1000, 5000, 1000), pti = oi - intx, tax = Math.round(pti * 0.25), ni = pti - tax;
    var cls = C6.shuffle(R, [['Inventory', PLACE[0]], ['Cost of goods sold', PLACE[1]], ['Sales revenue', PLACE[2]], ['Salaries and advertising expense', PLACE[3]], ['Interest expense', PLACE[4]]]);
    var mf = C6.shuffle(R, [['Steel and aluminum in the storeroom', 'Raw materials'], ['Partially assembled kayaks on the factory floor', 'Work in process'], ['Completed kayaks waiting to ship', 'Finished goods']]);
    return { Y: Y, bi: bi, pu: pu, ei: ei, avail: bi + pu, cogs: cogs, sales: sales, gp: gp, sell: sell, adm: adm, opex: opex, oi: oi, intx: intx, pti: pti, tax: tax, ni: ni, cls: cls, mf: mf };
  }
  function renderGiven(D) {
    L.chartList(ACCTS);
    document.getElementById('chartList').insertAdjacentHTML('afterend', '<p>' + esc(C6.ACCT_NOTE) + '</p>');
    document.getElementById('givenBox').innerHTML = '<p class="hint-gen">All of your figures appear in the steps below.</p>';
  }
  function step1(D) {
    return '<p>Catamount Spirit Shop is a merchandiser. Its inventory was ' + fmt(D.bi) + ' at January 1, ' + D.Y + ' and ' + fmt(D.ei) + ' at December 31, ' + D.Y + '. During ' + D.Y + ', it purchased ' + fmt(D.pu) + ' of merchandise. Enter each amount in dollars.</p>' +
      L.amtTable('Cost of goods sold', [['Cost of goods available for sale', 'c_av'], ['Ending inventory', 'c_ei'], ['Cost of goods sold', 'c_cogs', true]], 'Item') +
      '<p>An entry in the perpetual system moves cost from Inventory to cost of goods sold each time goods are sold. Over the year, those entries total the amount you just found.</p>';
  }
  function check1(D) { return H.tally([H.chk.amt('c_av', D.avail), H.chk.amt('c_ei', D.ei), H.chk.amt('c_cogs', D.cogs)]); }
  function step2(D) {
    return '<p>Net sales for ' + D.Y + ' were ' + fmt(D.sales) + '. Selling expenses were ' + fmt(D.sell) + ', and general and administrative expenses were ' + fmt(D.adm) + '. Interest expense was ' + fmt(D.intx) + ', and the income tax rate is 25%. Use the cost of goods sold from Step 1. Enter each amount in dollars.</p>' +
      L.amtTable('Multiple-step income statement', [['Net sales', 'i_ns'], ['Cost of goods sold', 'i_cogs'], ['Gross profit', 'i_gp', true], ['Total operating expenses', 'i_opx'], ['Operating income', 'i_oi', true], ['Interest expense', 'i_int'], ['Income before income taxes', 'i_pti', true], ['Income tax expense', 'i_tax'], ['Net income', 'i_ni', true]], 'Item');
  }
  function check2(D) { return H.tally([H.chk.amt('i_ns', D.sales), H.chk.amt('i_cogs', D.cogs), H.chk.amt('i_gp', D.gp), H.chk.amt('i_opx', D.opex), H.chk.amt('i_oi', D.oi), H.chk.amt('i_int', D.intx), H.chk.amt('i_pti', D.pti), H.chk.amt('i_tax', D.tax), H.chk.amt('i_ni', D.ni)]); }
  function step3(D) {
    var r1 = D.cls.map(function (c, i) { return '<tr><th scope="row">' + esc(c[0]) + '</th><td data-label="Where it appears">' + H.select('p' + i, c[0] + ', where it appears', PLACE) + '</td></tr>'; }).join('');
    var r2 = D.mf.map(function (c, i) { return '<tr><th scope="row">' + esc(c[0]) + '</th><td data-label="Type of inventory">' + H.select('m' + i, c[0] + ', type of inventory', ['Raw materials', 'Work in process', 'Finished goods']) + '</td></tr>'; }).join('');
    return '<p>First, select where each item of a merchandiser appears in the financial statements.</p><table class="tb entry classify"><caption class="sr-only">Where items appear</caption><thead><tr><th scope="col">Item</th><th scope="col">Where it appears</th></tr></thead><tbody>' + r1 + '</tbody></table>' +
      '<p>Next, a manufacturer, Mountain Heritage Kayaks, has three kinds of inventory. Select the type for each item.</p><table class="tb entry classify"><caption class="sr-only">Types of inventory for a manufacturer</caption><thead><tr><th scope="col">Item</th><th scope="col">Type of inventory</th></tr></thead><tbody>' + r2 + '</tbody></table>';
  }
  function check3(D) { var r = []; D.cls.forEach(function (c, i) { r.push(H.chk.sel('p' + i, c[1])); }); D.mf.forEach(function (c, i) { r.push(H.chk.sel('m' + i, c[1])); }); return H.tally(r); }
  HW.start({ page: 'hw1', compute: compute, renderGiven: renderGiven, steps: [
    { n: 1, pts: 8, short: 'Cost of goods sold', render: step1, check: check1 },
    { n: 2, pts: 9, short: 'Multiple-step income statement', render: step2, check: check2 },
    { n: 3, pts: 8, short: 'Classification', render: step3, check: check3 }
  ] });
})();
