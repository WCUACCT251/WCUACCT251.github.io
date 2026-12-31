/* Shared chart of accounts and helpers for the Chapter 5 homework pages. */
window.C5 = (function () {
  var ALL = [
    ['Cash', 'A'], ['Accounts Receivable', 'A'], ['Notes Receivable', 'A'], ['Interest Receivable', 'A'],
    ['Allowance for Uncollectible Accounts', 'CA'], ['Allowance for Doubtful Accounts', 'CA'],
    ['Deferred Revenue', 'L'], ['Unearned Revenue', 'L'],
    ['Common Stock', 'CS'], ['Retained Earnings', 'RE'],
    ['Sales Revenue', 'REV'], ['Service Revenue', 'REV'], ['Interest Revenue', 'REV'],
    ['Sales Returns', 'CR'], ['Sales Allowances', 'CR'], ['Sales Discounts', 'CR'],
    ['Bad Debt Expense', 'EXP'], ['Uncollectible Accounts Expense', 'EXP']
  ];
  function sub(names) { return ALL.filter(function (a) { return names.indexOf(a[0]) >= 0; }).map(function (a) { return { n: a[0], t: a[1] }; }); }
  function shuffle(R, arr) { var o = arr.slice(); for (var i = o.length - 1; i > 0; i--) { var j = R.ri(0, i), t = o[i]; o[i] = o[j]; o[j] = t; } return o; }
  var TYPES = ['Asset', 'Contra asset', 'Liability', 'Equity', 'Revenue', 'Contra revenue', 'Expense'];
  var ACCT_NOTE = 'Some accounts have two accepted names. Deferred Revenue and Unearned Revenue are the same liability. Allowance for Uncollectible Accounts and Allowance for Doubtful Accounts are the same contra asset. Bad Debt Expense and Uncollectible Accounts Expense are the same expense. Either name is accepted wherever it applies.';
  return { sub: sub, shuffle: shuffle, TYPES: TYPES, ACCT_NOTE: ACCT_NOTE, ALL: ALL };
})();
