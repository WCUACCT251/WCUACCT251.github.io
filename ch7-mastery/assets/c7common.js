/* Shared chart of accounts and helpers for the Chapter 7 homework pages. */
window.C7 = (function () {
  var ALL = [
    ['Cash', 'A'], ['Accounts Receivable', 'A'], ['Prepaid Insurance', 'A'],
    ['Land', 'A'], ['Land Improvements', 'A'], ['Buildings', 'A'], ['Equipment', 'A'], ['Patent', 'A'], ['Franchise', 'A'],
    ['Accumulated Depreciation', 'CA'],
    ['Accounts Payable', 'L'], ['Notes Payable', 'L'],
    ['Gain on Disposal', 'REV'],
    ['Depreciation Expense', 'EXP'], ['Amortization Expense', 'EXP'], ['Repairs and Maintenance Expense', 'EXP'], ['Insurance Expense', 'EXP'], ['Legal Expense', 'EXP'], ['Research and Development Expense', 'EXP'], ['Loss on Disposal', 'EXP']
  ];
  function sub(names) { return ALL.filter(function (a) { return names.indexOf(a[0]) >= 0; }).map(function (a) { return { n: a[0], t: a[1] }; }); }
  function shuffle(R, arr) { var o = arr.slice(); for (var i = o.length - 1; i > 0; i--) { var j = R.ri(0, i), t = o[i]; o[i] = o[j]; o[j] = t; } return o; }
  return { sub: sub, shuffle: shuffle, ALL: ALL };
})();
