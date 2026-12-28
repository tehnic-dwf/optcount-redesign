/* Home page demo: a drawn visitor uses the banner, and people can use it themselves. Nothing is stored or sent. */
(function () {
  var demo = document.querySelector('[data-demo]');
  if (!demo) return;
  function $(selector) { return demo.querySelector(selector); }
  function act(name) { return $('[data-act="' + name + '"]'); }
  var shop = $('.shop'), banner = $('.consent'), cats = $('.consent-cats'), text = $('.consent p');
  var cursor = $('.demo-cursor'), toggle = $('.demo-play'), record = $('.record'), status = $('.demo-status');
  var statistics = $('[data-cat="statistics"]'), ads = $('[data-cat="ads"]');
  var day = $('.record-date time'), hour = $('.record-time');
  var example = { day: day.textContent, iso: day.dateTime, hour: hour.textContent };
  var ro = document.documentElement.lang === 'ro';

  function customize(open) {
    cats.hidden = !open; text.hidden = open;
    act('customize').hidden = open; act('save').hidden = !open;
  }
  function showBanner(open) {
    banner.hidden = !open; act('reopen').hidden = open;
    if (open) customize(false);
  }
  function pill(name, yes) {
    var node = $('[data-out="' + name + '"]');
    node.className = 'pill ' + (yes ? 'pill-yes' : 'pill-no');
    node.textContent = demo.getAttribute(yes ? 'data-yes' : 'data-no');
  }
  function choose(stats, adverts, byHand) {
    statistics.checked = stats; ads.checked = adverts;
    pill('statistics', stats); pill('ads', adverts);
    var now = new Date();
    day.textContent = byHand ? now.toLocaleDateString(ro ? 'ro-RO' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : example.day;
    day.dateTime = byHand ? now.toISOString() : example.iso;
    hour.textContent = byHand ? ('0' + now.getHours()).slice(-2) + ':' + ('0' + now.getMinutes()).slice(-2) + ' · shop.example' : example.hour;
    record.classList.remove('flash'); void record.offsetWidth; record.classList.add('flash');
    showBanner(false);
  }
  function run(name, byHand) {
    if (name === 'customize') customize(true);
    if (name === 'reopen') showBanner(true);
    if (name === 'reject') choose(false, false, byHand);
    if (name === 'accept') choose(true, true, byHand);
    if (name === 'save') choose(statistics.checked, ads.checked, byHand);
  }

  /* A person uses the banner. */
  shop.addEventListener('click', function (event) {
    var button = event.target.closest('[data-act]');
    if (!button) return;
    var name = button.getAttribute('data-act');
    stop();
    run(name, true);
    status.textContent = '';
    if (name === 'customize') statistics.focus();
    else if (name === 'reopen') act('reject').focus();
    else {
      act('reopen').focus({ preventScroll: true });
      status.textContent = demo.getAttribute('data-saved') + ' ' + record.querySelector('dl').innerText.replace(/\s+/g, ' ');
    }
  });
  /* The position switch shows the banner again, in its new place. */
  var places = demo.querySelectorAll('[data-place]');
  function place(name) {
    shop.setAttribute('data-at', name);
    places.forEach(function (button) { button.setAttribute('aria-pressed', button.getAttribute('data-place') === name); });
  }
  places.forEach(function (button) {
    button.addEventListener('click', function () { stop(); place(button.getAttribute('data-place')); showBanner(true); });
  });
  place(window.matchMedia('(max-width: 767px)').matches ? 'bottom' : 'right');
  shop.addEventListener('pointerdown', stop);
  shop.addEventListener('focusin', stop);

  /* The drawn visitor: chooses statistics only, then changes to reject, then to accept. */
  var story = [
    ['start', 1400], ['customize', 1500], ['tick', 1300], ['save', 3400],
    ['reopen', 1500], ['reject', 3400], ['reopen', 1500], ['accept', 3400]
  ];
  var playing = false, at = 0, timer = 0, visible = false, over = false;

  function wait(time, next) { clearTimeout(timer); timer = setTimeout(next, time); }
  function label() { toggle.hidden = false; toggle.textContent = demo.getAttribute(playing ? 'data-pause' : 'data-play'); }
  function point(node) {
    var a = node.getBoundingClientRect(), b = shop.getBoundingClientRect();
    cursor.style.transform = 'translate(' + (a.left - b.left + a.width / 2) + 'px,' + (a.top - b.top + a.height / 2) + 'px)';
    cursor.classList.add('on');
  }
  function step() {
    if (!playing) return;
    if (!visible || over || document.hidden) return wait(400, step);
    var name = story[at][0], pause = story[at][1];
    at = (at + 1) % story.length;
    if (name === 'start') {
      statistics.checked = ads.checked = false;
      showBanner(true);
      return wait(pause, step);
    }
    point(name === 'tick' ? statistics : act(name));
    wait(850, function () {
      cursor.classList.add('down');
      wait(160, function () {
        cursor.classList.remove('down');
        if (name === 'tick') statistics.checked = true; else run(name, false);
        wait(pause, step);
      });
    });
  }
  function play() { playing = true; at = 0; label(); wait(600, step); }
  function stop() { if (!playing) return; playing = false; clearTimeout(timer); cursor.classList.remove('on', 'down'); label(); }

  toggle.addEventListener('click', function () { if (playing) stop(); else play(); });
  shop.addEventListener('pointerenter', function (event) { over = event.pointerType === 'mouse'; });
  shop.addEventListener('pointerleave', function () { over = false; });
  new IntersectionObserver(function (entries) { visible = entries[0].isIntersecting; }, { threshold: 0.4 }).observe(shop);
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) label(); else play();
})();
