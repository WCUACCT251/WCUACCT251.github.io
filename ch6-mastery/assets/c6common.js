/* Shared chart of accounts and helpers for the Chapter 6 homework pages. */
window.C6 = (function () {
  var ALL = [
    ['Cash', 'A'], ['Accounts Receivable', 'A'], ['Inventory', 'A'], ['Merchandise Inventory', 'A'],
    ['Accounts Payable', 'L'], ['Deferred Revenue', 'L'], ['Unearned Revenue', 'L'],
    ['Common Stock', 'CS'], ['Retained Earnings', 'RE'],
    ['Sales Revenue', 'REV'], ['Service Revenue', 'REV'],
    ['Cost of Goods Sold', 'EXP'], ['Cost of Sales', 'EXP'], ['Salaries Expense', 'EXP'], ['Utilities Expense', 'EXP']
  ];
  function sub(names) { return ALL.filter(function (a) { return names.indexOf(a[0]) >= 0; }).map(function (a) { return { n: a[0], t: a[1] }; }); }
  function shuffle(R, arr) { var o = arr.slice(); for (var i = o.length - 1; i > 0; i--) { var j = R.ri(0, i), t = o[i]; o[i] = o[j]; o[j] = t; } return o; }
  var ACCT_NOTE = 'Some accounts have two accepted names. Inventory and Merchandise Inventory are the same asset. Cost of Goods Sold and Cost of Sales are the same expense. Deferred Revenue and Unearned Revenue are the same liability. Either name is accepted wherever it applies.';
  return { sub: sub, shuffle: shuffle, ACCT_NOTE: ACCT_NOTE, ALL: ALL };
})();
