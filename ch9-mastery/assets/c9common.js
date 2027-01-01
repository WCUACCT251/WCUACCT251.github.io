/* Shared chart of accounts and helpers for the Chapter 9 homework pages. */
window.C9 = (function () {
  var ALL = [
    ['Cash', 'A'], ['Lease Asset', 'A'],
    ['Interest Payable', 'L'], ['Notes Payable', 'L'], ['Long-Term Notes Payable', 'L'], ['Lease Payable', 'L'], ['Bonds Payable', 'L'], ['Discount on Bonds Payable', 'L'], ['Premium on Bonds Payable', 'L'],
    ['Common Stock', 'CS'],
    ['Interest Expense', 'EXP']
  ];
  function sub(names) { return ALL.filter(function (a) { return names.indexOf(a[0]) >= 0; }).map(function (a) { return { n: a[0], t: a[1] }; }); }
  function shuffle(R, arr) { var o = arr.slice(); for (var i = o.length - 1; i > 0; i--) { var j = R.ri(0, i), t = o[i]; o[i] = o[j]; o[j] = t; } return o; }
  return { sub: sub, shuffle: shuffle, ALL: ALL };
})();
