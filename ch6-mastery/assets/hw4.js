(function () {
  var H = HW, L = HL, esc = H.esc, fmt = H.fmt;
  var ACCTS = C6.sub(['Cash', 'Accounts Receivable', 'Inventory', 'Merchandise Inventory', 'Sales Revenue', 'Cost of Goods Sold', 'Cost of Sales']);
  var ITEMS = [['Trail tents', 'tents'], ['Hiking boots', 'pairs of boots'], ['Camp stoves', 'stoves'], ['Hydration packs', 'packs'], ['Rain jackets', 'jackets'], ['Sleeping bags', 'bags']];
  function compute(R, Y) {
    var items = [], pool = C6.shuffle(R, ITEMS).slice(0, 4);
    pool.forEach(function (it, i) {
      var cost = R.step(8000, 24000, 1000), sell = 0, comp = 0;
      var fall = i === 0 ? 1 : i === 3 ? 0 : R.ri(0, 1);
      var nrv;
      if (fall) { nrv = cost - R.step(500, 4000, 500); } else { nrv = cost + R.step(1000, 5000, 500); }
      comp = R.step(500, 2500, 500); sell = nrv + comp;
      items.push({ name: it[0], cost: cost, sell: sell, comp: comp, nrv: nrv, wd: Math.max(0, cost - nrv) });
    });
    var wdTot = items.reduce(function (a, b) { return a + b.wd; }, 0), costTot = items.reduce(function (a, b) { return a + b.cost; }, 0);
    var k = R.pick([4, 5, 6, 7, 8]), avg = R.step(40000, 90000, 5000), beg = avg - R.step(2000, 8000, 1000), end = 2 * avg - beg;
    var cogs = k * avg, gpr = R.pick([30, 35, 40, 45]), sales = Math.round(cogs / (1 - gpr / 100) / 100) * 100;
    var gp = sales - cogs;
    return { Y: Y, items: items, wdTot: wdTot, costTot: costTot, carry: costTot - wdTot, k: k, avg: avg, beg: beg, end: end, cogs: cogs, sales: sales, gp: gp, turn: cogs / avg, days: 365 / (cogs / avg), gpr: gp / sales * 100,
      ent: [{ label: 'Entry 1', text: 'At December 31, ' + Y + ', record the write-down of inventory to the lower of cost and net realizable value for the items in Step 1.', lines: [{ a: 'Cost of Goods Sold', s: 'Dr', amt: wdTot }, { a: 'Inventory', s: 'Cr', amt: wdTot }] }] };
  }
  function renderGiven(D) {
    L.chartList(ACCTS);
    document.getElementById('chartList').insertAdjacentHTML('afterend', '<p>' + esc(C6.ACCT_NOTE) + '</p>');
    document.getElementById('givenBox').innerHTML = '<p class="hint-gen">All of your figures appear in the steps below.</p>';
  }
  function step1(D) {
    var rows = D.items.map(function (it, i) {
      return '<tr><th scope="row">' + esc(it.name) + '</th><td class="num">' + fmt(it.cost) + '</td><td class="num">' + fmt(it.sell) + '</td><td class="num">' + fmt(it.comp) + '</td><td>' + H.money('n' + i, it.name + ', net realizable value') + '</td><td>' + H.money('w' + i, it.name + ', write-down (enter 0 if none)') + '</td></tr>';
    }).join('');
    return '<p>Cullowhee Trailhead Outfitters applies the lower of cost and net realizable value to each item of inventory at December 31, ' + D.Y + '. The company uses FIFO. Net realizable value is the estimated selling price minus the costs to complete and sell the item. Enter each amount in dollars, and enter 0 if no write-down is needed.</p>' +
      '<table class="tb entry"><caption>Inventory at December 31, ' + D.Y + '</caption><thead><tr><th scope="col">Item</th><th scope="col" class="num">Cost</th><th scope="col" class="num">Estimated selling price</th><th scope="col" class="num">Costs to complete and sell</th><th scope="col" class="num">Net realizable value</th><th scope="col" class="num">Write-down</th></tr></thead><tbody>' + rows + '</tbody><tfoot><tr class="total"><th scope="row">Total write-down</th><td></td><td></td><td></td><td></td><td>' + H.money('wt', 'Total write-down') + '</td></tr></tfoot></table>';
  }
  function check1(D) { var r = []; D.items.forEach(function (it, i) { r.push(H.chk.amt('n' + i, it.nrv), H.chk.amt('w' + i, it.wd)); }); r.push(H.chk.amt('wt', D.wdTot)); return H.tally(r); }
  function step2(D) {
    return '<p>The items in Step 1 had a total cost of ' + fmt(D.costTot) + ' before any write-down.</p>' + L.withAnalysis(L.jeBlock('e0', D.ent[0].label, D.ent[0].text, ACCTS), 'e0', D.ent[0].label) +
      L.amtTable('Inventory on the balance sheet', [['Inventory reported on the balance sheet after the write-down', 'r_inv', true]], 'Item') +
      '<table class="tb entry narrow"><caption class="sr-only">Effect and reason</caption><tbody><tr><th scope="row">Writing inventory down to net realizable value is an example of…</th><td>' + H.select('r_why', 'Writing inventory down is an example of', ['Conservatism', 'The revenue recognition principle', 'The cost principle', 'Materiality']) + '</td></tr></tbody></table>';
  }
  function check2(D) { return H.tally([H.chk.amt('r_inv', D.carry), H.chk.sel('r_why', 'Conservatism')].concat(L.checkJe('e0', 'Cost of Goods Sold', 'Inventory', D.wdTot), L.checkAnalysis('e0', ACCTS, D.ent[0].lines))); }
  function step3(D) {
    return '<p>During ' + D.Y + ', the company had net sales of ' + fmt(D.sales) + ' and cost of goods sold of ' + fmt(D.cogs) + '. Inventory was ' + fmt(D.beg) + ' at the beginning of the year and ' + fmt(D.end) + ' at the end of the year. Round ratios to one decimal place, and round the days to the nearest whole day.</p>' +
      L.amtTable('Inventory ratios', [['Gross profit', 's_gp'], ['Gross profit ratio (percent)', 's_gpr', false, 1], ['Average inventory', 's_avg'], ['Inventory turnover (times per year)', 's_turn', false, 1], ['Average days in inventory', 's_days', true, 1]], 'Item') +
      '<table class="tb entry narrow"><caption class="sr-only">Interpretation</caption><tbody><tr><th scope="row">If the company sells its inventory faster, the inventory turnover will…</th><td>' + H.select('s_dir', 'If inventory sells faster, the turnover will', ['Increase', 'Decrease', 'Stay the same']) + '</td></tr>' +
      '<tr><th scope="row">Using ending inventory instead of average inventory to find turnover is…</th><td>' + H.select('s_err', 'Using ending inventory instead of average inventory', ['A common mistake', 'The correct method', 'Required by GAAP']) + '</td></tr></tbody></table>';
  }
  function check3(D) { return H.tally([H.chk.amt('s_gp', D.gp), H.chk.dec('s_gpr', D.gpr, 0.06), H.chk.amt('s_avg', D.avg), H.chk.dec('s_turn', D.turn, 0.06), H.chk.dec('s_days', D.days, 1.01), H.chk.sel('s_dir', 'Increase'), H.chk.sel('s_err', 'A common mistake')]); }
  HW.start({ page: 'hw4', compute: compute, renderGiven: renderGiven, steps: [
    { n: 1, pts: 9, short: 'Net realizable value of each item', render: step1, check: check1 },
    { n: 2, pts: 8, short: 'Write-down entry and reporting', render: step2, check: check2 },
    { n: 3, pts: 8, short: 'Inventory ratios', render: step3, check: check3 }
  ] });
})();
