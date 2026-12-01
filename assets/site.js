/* Alex Peña portfolio: header state, work filters and image viewer. No dependencies. */
(function () {
  'use strict';
  var d = document, root = d.documentElement;

  /* header border once the page scrolls */
  var header = d.querySelector('.site-header');
  if (header) {
    var onScroll = function () { header.classList.toggle('scrolled', window.scrollY > 8); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* work filters (home page) */
  var chips = [].slice.call(d.querySelectorAll('.chip'));
  var cards = [].slice.call(d.querySelectorAll('.card'));
  var status = d.getElementById('filter-status');
  function applyFilter(f, updateUrl) {
    var shown = 0;
    cards.forEach(function (c) {
      var show = f === 'all' || (' ' + c.getAttribute('data-cats') + ' ').indexOf(' ' + f + ' ') > -1;
      c.hidden = !show;
      if (show) shown++;
    });
    chips.forEach(function (ch) { ch.setAttribute('aria-pressed', String(ch.getAttribute('data-filter') === f)); });
    if (status) status.textContent = shown + (shown === 1 ? ' project' : ' projects') + ' shown';
    if (updateUrl && window.history && history.replaceState) {
      history.replaceState(null, '', f === 'all' ? location.pathname + location.search + '#work' : '#' + f);
    }
  }
  if (chips.length) {
    chips.forEach(function (ch) {
      ch.addEventListener('click', function () { applyFilter(ch.getAttribute('data-filter'), true); });
    });
    var initial = location.hash.slice(1);
    if (initial && d.querySelector('.chip[data-filter="' + initial + '"]')) {
      applyFilter(initial, false);
      var work = d.getElementById('work');
      if (work) work.scrollIntoView();
    }
  }

  /* image viewer (project pages) */
  var links = [].slice.call(d.querySelectorAll('a.zoom'));
  if (!links.length || typeof HTMLDialogElement !== 'function') return;
  var icon = function (p) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; };
  var dlg = d.createElement('dialog');
  dlg.className = 'lightbox';
  dlg.setAttribute('aria-label', 'Image viewer');
  dlg.innerHTML =
    '<div class="lb-scroll"><figure class="lb-fig"><img alt=""><figcaption></figcaption></figure></div>' +
    '<button class="lb-btn lb-close" type="button" aria-label="Close">' + icon('<path d="M6 6l12 12M18 6L6 18"/>') + '</button>' +
    '<div class="lb-bar">' +
    '<button class="lb-btn lb-prev" type="button" aria-label="Previous image">' + icon('<path d="M15 5l-7 7 7 7"/>') + '</button>' +
    '<span class="lb-count" aria-live="polite"></span>' +
    '<button class="lb-btn lb-next" type="button" aria-label="Next image">' + icon('<path d="M9 5l7 7-7 7"/>') + '</button>' +
    '</div>';
  d.body.appendChild(dlg);
  var img = dlg.querySelector('img'), cap = dlg.querySelector('figcaption'), count = dlg.querySelector('.lb-count'),
      scroller = dlg.querySelector('.lb-scroll'), index = 0;
  if (links.length < 2) {
    dlg.querySelector('.lb-prev').hidden = true;
    dlg.querySelector('.lb-next').hidden = true;
    count.hidden = true;
  }
  function show(k) {
    index = (k + links.length) % links.length;
    var a = links[index], thumb = a.querySelector('img');
    var w = +a.getAttribute('data-w'), h = +a.getAttribute('data-h');
    dlg.classList.toggle('lb-tall', h > w * 1.25);
    img.removeAttribute('src');
    img.width = w; img.height = h;
    img.style.setProperty('--nat-w', w + 'px');
    img.alt = thumb ? thumb.alt : '';
    img.src = a.getAttribute('href');
    cap.textContent = a.getAttribute('data-caption') || '';
    count.textContent = (index + 1) + ' / ' + links.length;
    scroller.scrollTop = 0;
  }
  links.forEach(function (a, k) {
    a.addEventListener('click', function (e) {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      show(k);
      root.classList.add('lb-open');
      dlg.showModal();
    });
  });
  dlg.addEventListener('close', function () { root.classList.remove('lb-open'); });
  dlg.querySelector('.lb-close').addEventListener('click', function () { dlg.close(); });
  dlg.querySelector('.lb-prev').addEventListener('click', function () { show(index - 1); });
  dlg.querySelector('.lb-next').addEventListener('click', function () { show(index + 1); });
  dlg.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(index - 1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); show(index + 1); }
  });
  scroller.addEventListener('click', function (e) { if (e.target === scroller) dlg.close(); });
})();
