(function () {
  var root = document.documentElement;
  var bnTitle = root.getAttribute('data-title-bn');
  var enTitle = root.getAttribute('data-title-en');

  function paint() {
    var lang = root.getAttribute('data-lang') || 'bn';
    root.lang = lang;
    if (lang === 'bn' && bnTitle) document.title = bnTitle;
    if (lang === 'en' && enTitle) document.title = enTitle;
    var buttons = document.querySelectorAll('.lang button');
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].setAttribute('aria-pressed', String(buttons[i].getAttribute('data-set') === lang));
    }
  }

  function setLang(lang) {
    root.setAttribute('data-lang', lang);
    try { localStorage.setItem('lang', lang); } catch (e) {}
    paint();
  }

  var want = null;
  var m = /[?&]lang=(bn|en)\b/.exec(location.search);
  if (m) want = m[1];
  if (!want) { try { want = localStorage.getItem('lang'); } catch (e) {} }
  if (want === 'en' || want === 'bn') root.setAttribute('data-lang', want);

  var buttons = document.querySelectorAll('.lang button');
  for (var i = 0; i < buttons.length; i++) {
    buttons[i].addEventListener('click', function () { setLang(this.getAttribute('data-set')); });
  }
  paint();
})();
