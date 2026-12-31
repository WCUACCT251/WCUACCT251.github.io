(function () {
  var H = HW, L = HL, esc = H.esc, fmt = H.fmt;
  var ACCTS = C6.sub(['Cash', 'Inventory', 'Merchandise Inventory', 'Sales Revenue', 'Cost of Goods Sold', 'Cost of Sales']);
  var METHODS = ['FIFO', 'LIFO', 'Weighted-average'];
  function compute(R, Y) {
    var D, tries = 0;
    while (true) {
      tries++;
      var u0 = R.step(100, 300, 50), u1 = R.step(200, 400, 50), u2 = R.step(200, 400, 50), c0 = R.ri(8, 12), d1 = R.ri(1, 2), d2 = R.ri(1, 2), c1 = c0 + d1, c2 = c1 + d2;
      var ua = u0 + u1 + u2, tot = u0 * c0 + u1 * c1 + u2 * c2, sold = R.step(Math.floor(ua * 0.5 / 50) * 50, Math.floor(ua * 0.8 / 50) * 50, 50);
      if ((tot % ua === 0 && sold < ua && sold > u0 + 50) || tries > 4000) {
        D = { Y: Y, u: [u0, u1, u2], c: [c0, c1, c2], ua: ua, tot: tot, sold: sold }; break;
      }
    }
    var price = D.c[2] + R.ri(6, 9), tax = R.pick([20, 25, 30]);
    var wa = D.tot / D.ua, endU = D.ua - D.sold;
    function layers(order) { var need = D.sold, cogs = 0; order.forEach(function (i) { var t = Math.min(need, D.u[i]); cogs += t * D.c[i]; need -= t; }); return cogs; }
    var fifoC = layers([0, 1, 2]), lifoC = layers([2, 1, 0]), waC = Math.round(D.sold * wa);
    D.price = price; D.tax = tax; D.wa = wa; D.endU = endU;
    D.cogs = { 'FIFO': fifoC, 'LIFO': lifoC, 'Weighted-average': waC };
    D.end = { 'FIFO': D.tot - fifoC, 'LIFO': D.tot - lifoC, 'Weighted-average': D.tot - waC };
    D.sales = D.sold * price;
    D.gp = {}; METHODS.forEach(function (m) { D.gp[m] = D.sales - D.cogs[m]; });
    D.reserve = D.end['FIFO'] - D.end['LIFO'];
    D.taxSave = Math.round((D.cogs['LIFO'] - D.cogs['FIFO']) * tax / 100);
    return D;
  }
  function renderGiven(D) {
    L.chartList(ACCTS);
    document.getElementById('chartList').insertAdjacentHTML('afterend', '<p>' + esc(C6.ACCT_NOTE) + '</p>');
    document.getElementById('givenBox').innerHTML = '<p class="hint-gen">All of your figures appear in the steps below.</p>';
  }
  function layerTable(D, withFields) {
    var lab = ['Beginning inventory', 'First purchase', 'Second purchase'];
    var rows = lab.map(function (l, i) { return '<tr><th scope="row">' + l + '</th><td class="num">' + H.commas(D.u[i]) + '</td><td class="num">' + fmt(D.c[i]) + '</td><td class="num">' + fmt(D.u[i] * D.c[i]) + '</td></tr>'; }).join('');
    return '<table class="tb entry"><caption>Goods available for sale, ' + D.Y + '</caption><thead><tr><th scope="col">Layer</th><th scope="col" class="num">Units</th><th scope="col" class="num">Cost per unit</th><th scope="col" class="num">Total cost</th></tr></thead><tbody>' + rows + '</tbody></table>';
  }
  function step1(D) {
    return '<p>Mountain Heritage Cycles sells bike helmets. Its goods available for sale in ' + D.Y + ' are shown below. The company sold ' + H.commas(D.sold) + ' helmets during the year for ' + fmt(D.price) + ' each. The cost of each purchase is higher than the one before. Enter each amount in dollars, except the cost per unit, which is a decimal amount.</p>' + layerTable(D) +
      L.amtTable('Goods available and first-in, first-out', [['Units available for sale', 'a_ua', false, 1], ['Cost of goods available for sale', 'a_tot'], ['Units in ending inventory', 'a_eu', false, 1], ['FIFO: cost of goods sold', 'a_fc'], ['FIFO: ending inventory', 'a_fe', true]], 'Item');
  }
  function check1(D) { return H.tally([H.chk.amt('a_ua', D.ua), H.chk.amt('a_tot', D.tot), H.chk.amt('a_eu', D.endU), H.chk.amt('a_fc', D.cogs['FIFO']), H.chk.amt('a_fe', D.end['FIFO'])]); }
  function step2(D) {
    return '<p>Use the same goods available for sale. Assume the company computes cost of goods sold and ending inventory from the layers of cost at the end of the year. Enter each amount in dollars.</p>' +
      L.amtTable('Last-in, first-out and weighted-average', [['Weighted-average cost per unit (cost of goods available divided by units available)', 'b_wa', false, 1], ['LIFO: cost of goods sold', 'b_lc'], ['LIFO: ending inventory', 'b_le'], ['Weighted-average: cost of goods sold', 'b_wc'], ['Weighted-average: ending inventory', 'b_we', true]], 'Item');
  }
  function check2(D) { return H.tally([H.chk.dec('b_wa', D.wa, 0.011), H.chk.amt('b_lc', D.cogs['LIFO']), H.chk.amt('b_le', D.end['LIFO']), H.chk.amt('b_wc', D.cogs['Weighted-average']), H.chk.amt('b_we', D.end['Weighted-average'])]); }
  function step3(D) {
    var high = function (o, hi) { var best = null; METHODS.forEach(function (m) { if (best === null || (hi ? o[m] > o[best] : o[m] < o[best])) best = m; }); return best; };
    D._hiEnd = high(D.end, true); D._hiNi = high(D.gp, true); D._loTax = high(D.gp, false);
    return '<p>Net sales are ' + H.commas(D.sold) + ' units at ' + fmt(D.price) + '. The income tax rate is ' + D.tax + '%. Compare the three methods. Enter each amount in dollars.</p>' +
      L.amtTable('Gross profit by method', [['Net sales', 'g_s'], ['FIFO: gross profit', 'g_f'], ['LIFO: gross profit', 'g_l'], ['Weighted-average: gross profit', 'g_w']], 'Item') +
      L.amtTable('LIFO reserve and tax effect', [['LIFO reserve (FIFO ending inventory minus LIFO ending inventory)', 'g_r'], ['Income taxes saved by using LIFO instead of FIFO', 'g_t', true]], 'Item') +
      '<table class="tb entry narrow"><caption class="sr-only">Which method</caption><thead><tr><th scope="col">Question</th><th scope="col">Answer</th></tr></thead><tbody>' +
      '<tr><th scope="row">Which method reports the highest ending inventory?</th><td>' + H.select('w1', 'Which method reports the highest ending inventory', METHODS) + '</td></tr>' +
      '<tr><th scope="row">Which method reports the highest net income?</th><td>' + H.select('w2', 'Which method reports the highest net income', METHODS) + '</td></tr>' +
      '<tr><th scope="row">Which method results in the lowest income taxes?</th><td>' + H.select('w3', 'Which method results in the lowest income taxes', METHODS) + '</td></tr>' +
      '<tr><th scope="row">A company that uses LIFO to figure its income taxes…</th><td>' + H.select('w4', 'LIFO conformity rule', ['May use FIFO in its financial statements', 'Must also use LIFO in its financial statements', 'Must use FIFO on its tax return']) + '</td></tr></tbody></table>';
  }
  function check3(D) {
    var hiE = 'FIFO', hiN = 'FIFO', loT = 'LIFO';
    return H.tally([H.chk.amt('g_s', D.sales), H.chk.amt('g_f', D.gp['FIFO']), H.chk.amt('g_l', D.gp['LIFO']), H.chk.amt('g_w', D.gp['Weighted-average']), H.chk.amt('g_r', D.reserve), H.chk.amt('g_t', D.taxSave), H.chk.sel('w1', hiE), H.chk.sel('w2', hiN), H.chk.sel('w3', loT), H.chk.sel('w4', 'Must also use LIFO in its financial statements')]);
  }
  HW.start({ page: 'hw2', compute: compute, renderGiven: renderGiven, steps: [
    { n: 1, pts: 8, short: 'Units available and FIFO', render: step1, check: check1 },
    { n: 2, pts: 8, short: 'LIFO and weighted-average', render: step2, check: check2 },
    { n: 3, pts: 9, short: 'Comparing the methods', render: step3, check: check3 }
  ] });
})();
