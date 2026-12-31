/* Shared chart of accounts and helpers for the Chapter 3 homework pages. */
window.C3 = (function () {
  var ALL = [
    ['Cash', 'A'], ['Accounts Receivable', 'A'], ['Interest Receivable', 'A'], ['Supplies', 'A'], ['Prepaid Rent', 'A'], ['Prepaid Insurance', 'A'], ['Equipment', 'A'], ['Accumulated Depreciation', 'CA'],
    ['Accounts Payable', 'L'], ['Salaries Payable', 'L'], ['Utilities Payable', 'L'], ['Interest Payable', 'L'], ['Notes Payable', 'L'], ['Deferred Revenue', 'L'], ['Unearned Revenue', 'L'],
    ['Common Stock', 'CS'], ['Retained Earnings', 'RE'], ['Dividends', 'DIV'], ['Service Revenue', 'REV'], ['Interest Revenue', 'REV'],
    ['Salaries Expense', 'EXP'], ['Rent Expense', 'EXP'], ['Insurance Expense', 'EXP'], ['Supplies Expense', 'EXP'], ['Depreciation Expense', 'EXP'], ['Utilities Expense', 'EXP'], ['Interest Expense', 'EXP']
  ];
  function sub(names) { return ALL.filter(function (a) { return names.indexOf(a[0]) >= 0; }).map(function (a) { return { n: a[0], t: a[1] }; }); }
  function shuffle(R, arr) { var o = arr.slice(); for (var i = o.length - 1; i > 0; i--) { var j = R.ri(0, i), t = o[i]; o[i] = o[j]; o[j] = t; } return o; }
  var TYPES = ['Asset', 'Contra asset', 'Liability', 'Equity', 'Revenue', 'Expense'];
  /* either name for the same liability, picked per student so the wording varies */
  function defName(R) { return R.pick(['Deferred Revenue', 'Unearned Revenue']); }
  var ACCT_NOTE = 'Deferred Revenue and Unearned Revenue are two names for the same liability account. Either one is accepted wherever it applies.';
  return { sub: sub, shuffle: shuffle, TYPES: TYPES, defName: defName, ACCT_NOTE: ACCT_NOTE, ALL: ALL };
})();
