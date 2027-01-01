/* Shared chart of accounts and helpers for the Chapter 10 homework pages. */
window.C10 = (function () {
  var ALL = [
    ['Cash', 'A'],
    ['Dividends Payable', 'L'],
    ['Common Stock', 'CS'], ['Additional Paid-in Capital', 'CS'], ['Retained Earnings', 'RE'],
    ['Treasury Stock', 'DIV'], ['Dividends', 'DIV'], ['Stock Dividends', 'DIV']
  ];
  function sub(names) { return ALL.filter(function (a) { return names.indexOf(a[0]) >= 0; }).map(function (a) { return { n: a[0], t: a[1] }; }); }
  function shuffle(R, arr) { var o = arr.slice(); for (var i = o.length - 1; i > 0; i--) { var j = R.ri(0, i), t = o[i]; o[i] = o[j]; o[j] = t; } return o; }
  return { sub: sub, shuffle: shuffle, ALL: ALL };
})();
