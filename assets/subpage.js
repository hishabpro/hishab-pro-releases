(function () {
  var root = document.documentElement;
  var bnTitle = root.getAttribute('data-title-bn');
  var enTitle = root.getAttribute('data-title-en');
  var isEnPath = /^\/en(\/|$)/.test(location.pathname);

  function peerUrl(lang) {
    var path = location.pathname;
    if (lang === 'en') {
      return (isEnPath ? path : '/en' + (path.startsWith('/') ? path : '/' + path)) + location.hash;
    }
    var bnPath = isEnPath ? path.replace(/^\/en(?=\/|$)/, '') || '/' : path;
    return bnPath + location.hash;
  }

  function paint() {
    var lang = root.getAttribute('data-lang') || (isEnPath ? 'en' : 'bn');
    root.lang = lang;
    if (lang === 'bn' && bnTitle) document.title = bnTitle;
    if (lang === 'en' && enTitle) document.title = enTitle;
    var buttons = document.querySelectorAll('.lang button');
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].setAttribute('aria-pressed', String(buttons[i].getAttribute('data-set') === lang));
    }
  }

  function setLang(lang) {
    try { localStorage.setItem('lang', lang); } catch (e) {}
    if ((lang === 'en' && !isEnPath) || (lang === 'bn' && isEnPath)) {
      location.href = peerUrl(lang);
      return;
    }
    root.setAttribute('data-lang', lang);
    paint();
  }

  if (isEnPath) {
    root.setAttribute('data-lang', 'en');
  } else {
    var m = /[?&]lang=(bn|en)\b/.exec(location.search);
    if (m && m[1] === 'en') {
      root.setAttribute('data-lang', 'en');
    }
  }

  var buttons = document.querySelectorAll('.lang button');
  for (var i = 0; i < buttons.length; i++) {
    buttons[i].addEventListener('click', function () { setLang(this.getAttribute('data-set')); });
  }
  paint();
})();
