(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* mobile menu */
  var menuBtn = $('#menuBtn'), links = $('#links');
  function closeMenu() { links.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); }
  menuBtn.addEventListener('click', function () {
    var open = links.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  $$('a', links).forEach(function (a) { a.addEventListener('click', closeMenu); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });

  /* active section highlight */
  var navLinks = $$('a', links);
  var sections = navLinks.map(function (a) { return $(a.getAttribute('href')); }).filter(Boolean);
  function spy() {
    var y = window.scrollY + 140, cur = sections[0];
    sections.forEach(function (s) { if (s.offsetTop <= y) cur = s; });
    if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 4) cur = sections[sections.length - 1];
    navLinks.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + cur.id); });
  }

  /* back to top */
  var topBtn = $('#topBtn');
  function onScroll() { spy(); topBtn.classList.toggle('show', window.scrollY > 700); }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', spy);
  onScroll();
  function toTop(e) { if (e) e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  topBtn.addEventListener('click', toTop);
  $('#toTopLink').addEventListener('click', toTop);

  /* certificate viewer */
  var lb = $('#lb'), lbImg = $('#lbImg'), lbTitle = $('#lbTitle'), lbCap = $('#lbCap');
  var items = [], idx = 0;
  function show() {
    var it = items[idx];
    lbImg.src = it.src; lbImg.alt = it.cap;
    lbCap.textContent = it.cap + (items.length > 1 ? '  ·  ' + (idx + 1) + ' of ' + items.length : '');
    $('#lbPrev').hidden = $('#lbNext').hidden = items.length < 2;
  }
  function step(d) { idx = (idx + d + items.length) % items.length; show(); }
  $$('.cert-img').forEach(function (b) {
    b.addEventListener('click', function () {
      items = b.getAttribute('data-images').split(';').map(function (p) { var a = p.split('|'); return { src: a[0], cap: a[1] || '' }; });
      idx = 0; lbTitle.textContent = b.getAttribute('data-title'); show();
      if (typeof lb.showModal === 'function') lb.showModal(); else lb.setAttribute('open', '');
    });
  });
  $('#lbClose').addEventListener('click', function () { lb.close(); });
  $('#lbPrev').addEventListener('click', function () { step(-1); });
  $('#lbNext').addEventListener('click', function () { step(1); });
  lb.addEventListener('click', function (e) { if (e.target === lb || e.target.classList.contains('lb-in') || e.target.classList.contains('lb-stage')) lb.close(); });
  document.addEventListener('keydown', function (e) {
    if (!lb.open) return;
    if (e.key === 'ArrowLeft' && items.length > 1) step(-1);
    if (e.key === 'ArrowRight' && items.length > 1) step(1);
  });

  /* copy buttons */
  function fallbackCopy(text) {
    var t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0';
    document.body.appendChild(t); t.select(); var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(t); return ok;
  }
  $$('.copy').forEach(function (b) {
    b.addEventListener('click', function () {
      var text = b.getAttribute('data-copy'), label = b.textContent;
      function done(ok) { b.textContent = ok ? 'Copied' : 'Select and copy'; setTimeout(function () { b.textContent = label; }, 1800); }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallbackCopy(text)); });
      } else done(fallbackCopy(text));
    });
  });

  /* contact form: opens the visitor's email app. No message is sent by the site itself. */
  var form = $('#contactForm'), status = $('#formStatus');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = $('#cName').value.trim(), email = $('#cEmail').value.trim(), msg = $('#cMsg').value.trim();
    if (!name || !/^\S+@\S+\.\S+$/.test(email) || !msg) {
      status.textContent = 'Please enter your name, a valid email address and a message.';
      return;
    }
    var subject = 'Portfolio enquiry from ' + name;
    var body = msg + '\n\n' + name + '\n' + email;
    status.textContent = 'Your email app should open with the message ready. If nothing opens, copy the address above and send it from your own email.';
    window.location.href = 'mailto:953624244058@ritrjpm.ac.in?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  });
})();
