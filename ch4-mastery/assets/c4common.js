/* Shared chart of accounts and helpers for the Chapter 4 homework pages. */
window.C4 = (function () {
  var ALL = [
    ['Cash', 'A'], ['Petty Cash', 'A'], ['Accounts Receivable', 'A'], ['Notes Receivable', 'A'], ['Supplies', 'A'],
    ['Accounts Payable', 'L'],
    ['Sales Revenue', 'REV'], ['Service Revenue', 'REV'], ['Interest Revenue', 'REV'],
    ['Service Fee Expense', 'EXP'], ['Advertising Expense', 'EXP'], ['Utilities Expense', 'EXP'], ['Rent Expense', 'EXP'], ['Salaries Expense', 'EXP'],
    ['Repairs Expense', 'EXP'], ['Postage Expense', 'EXP'], ['Delivery Expense', 'EXP'], ['Entertainment Expense', 'EXP'], ['Miscellaneous Expense', 'EXP']
  ];
  function sub(names) { return ALL.filter(function (a) { return names.indexOf(a[0]) >= 0; }).map(function (a) { return { n: a[0], t: a[1] }; }); }
  function shuffle(R, arr) { var o = arr.slice(); for (var i = o.length - 1; i > 0; i--) { var j = R.ri(0, i), t = o[i]; o[i] = o[j]; o[j] = t; } return o; }
  return { sub: sub, shuffle: shuffle, ALL: ALL };
})();
