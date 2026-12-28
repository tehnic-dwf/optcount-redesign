(function () {
  var stops = [10000, 20000, 30000, 40000, 50000, 60000, 70000, 80000, 90000, 100000, 120000, 200000, 300000, 400000, 500000, 600000, 700000, 800000, 1000000];
  var slider = document.getElementById('visitors');
  if (!slider) return;
  var romanian = document.documentElement.lang === 'ro';
  function money(value) { return romanian ? value + ' €' : '€' + value; }
  function plan(name) { return romanian ? (name === 'Free' ? 'pe lună, cu planul gratuit' : 'pe lună, cu planul ' + name) : 'a month, on ' + name; }
  function put(id, text) { document.getElementById(id).textContent = text; }
  function extra(visitors, included) { return 4 * Math.max(0, Math.ceil((visitors - included) / 100000)); }
  function self(visitors) {
    if (visitors <= 10000) return [0, 'Free'];
    if (visitors <= 1000000) return [9 + extra(visitors, 100000), 'Starter'];
    return [29 + extra(visitors, 300000), 'Pro'];
  }
  function show() {
    var visitors = stops[slider.value], now = self(visitors), twice = self(visitors * 2);
    var count = visitors.toLocaleString(romanian ? 'ro-RO' : 'en-US');
    put('slide-count', count);
    put('self-price', money(now[0]));
    put('self-plan', plan(now[1]));
    put('done-price', money(25 + extra(visitors, 100000)));
    put('double-price', money(twice[0]) + ' ' + plan(twice[1]));
    slider.setAttribute('aria-valuetext', count + (romanian ? ' de vizitatori pe lună' : ' visitors a month'));
    slider.style.setProperty('--at', slider.value / slider.max * 100 + '%');
  }
  slider.addEventListener('input', show);
  show();
})();
