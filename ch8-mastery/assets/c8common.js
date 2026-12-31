/* Shared chart of accounts and helpers for the Chapter 8 homework pages. */
window.C8 = (function () {
  var ALL = [
    ['Cash', 'A'], ['Accounts Receivable', 'A'],
    ['Accounts Payable', 'L'], ['Notes Payable', 'L'], ['Long-Term Notes Payable', 'L'], ['Interest Payable', 'L'], ['Salaries Payable', 'L'],
    ['Employee Income Tax Payable', 'L'], ['FICA Tax Payable', 'L'], ['Unemployment Tax Payable', 'L'], ['Health Insurance Payable', 'L'], ['Retirement Plan Payable', 'L'],
    ['Deferred Revenue', 'L'], ['Sales Tax Payable', 'L'], ['Warranty Liability', 'L'], ['Contingent Liability', 'L'],
    ['Sales Revenue', 'REV'], ['Service Revenue', 'REV'],
    ['Interest Expense', 'EXP'], ['Salaries Expense', 'EXP'], ['Payroll Tax Expense', 'EXP'], ['Warranty Expense', 'EXP'], ['Loss on Lawsuit', 'EXP']
  ];
  function sub(names) { return ALL.filter(function (a) { return names.indexOf(a[0]) >= 0; }).map(function (a) { return { n: a[0], t: a[1] }; }); }
  function shuffle(R, arr) { var o = arr.slice(); for (var i = o.length - 1; i > 0; i--) { var j = R.ri(0, i), t = o[i]; o[i] = o[j]; o[j] = t; } return o; }
  return { sub: sub, shuffle: shuffle, ALL: ALL };
})();
