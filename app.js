// app.js
(function () {
  'use strict';

  var d = document, h = d.documentElement;
  var WA = 'https://wa.me/201070606022';
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var categories = {
    engine: ['الموتور', 'Engine'],
    fuel: ['دورة الوقود', 'Fuel system'],
    suspension: ['العفشة والمساعدين', 'Suspension'],
    cooling: ['دورة التبريد', 'Cooling'],
    body: ['الأبواب والكوالين', 'Body and locks'],
    brakes: ['الفرامل', 'Brakes']
  };
  var arabicTitle = d.title;
  var partName = null;
  var refreshCatalog = null;
  var closeSheet = null;

  /* ---------- helpers ---------- */
  function id(x) { return d.getElementById(x); }
  function all(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
  function on(el, type, fn) { if (el) el.addEventListener(type, fn); }
  function isEn() { return h.lang === 'en'; }
  function t(ar, en) { return isEn() ? en : ar; }
  function waLink(lines) { return WA + '?text=' + encodeURIComponent(lines.join('\n')); }
  function openWhatsApp(lines) {
    var url = waLink(lines), win = window.open(url, '_blank');
    if (win) win.opener = null; else location.href = url;
  }
  function lockScroll(lock) { h.style.overflow = lock ? 'hidden' : ''; }
  function westernDigits(s) {
    return s.replace(/[٠-٩]/g, function (c) { return c.charCodeAt(0) - 1632; });
  }

  /* ---------- language ---------- */
  function translate() {
    all('[data-en]').forEach(function (el) {
      if (el.dataset.ar === undefined) el.dataset.ar = el.textContent;
      el.textContent = isEn() ? el.dataset.en : el.dataset.ar;
    });
    all('[data-ph-en]').forEach(function (el) {
      if (el.dataset.phAr === undefined) el.dataset.phAr = el.placeholder;
      el.placeholder = isEn() ? el.dataset.phEn : el.dataset.phAr;
    });
  }

  function setTitle() {
    if (partName) d.title = partName.textContent + ' | APX Parts';
    else if (!isEn()) d.title = arabicTitle;
    else if (id('filters')) d.title = 'APX Parts | Parts catalog';
    else if (id('product')) d.title = 'APX Parts | Part details';
    else d.title = 'APX Parts | Range Rover, Land Rover & Jaguar parts';
  }

  function prepareAsks() {
    all('.ask').forEach(function (ask) {
      var box = ask.closest('.card, .product-info');
      if (!box) return;
      var name = box.querySelector('.n, .card-name a');
      var english = box.querySelector('.card-en');
      var engine = box.querySelector('.card-engine');
      var pn = box.querySelector('.card-pn');
      var number = pn ? pn.dataset.partNumber : '';
      var fits = all('.card-fits li', box).map(function (li) { return li.textContent; });
      if (!name) return;
      var line = t('أريد السعر والتوافر: ', 'Price and availability, please: ') + name.textContent;
      if (!isEn() && english) line += ' (' + english.textContent + ')';
      if (engine) line += ' ' + engine.textContent;
      line += ' - ' + fits.join(t('، ', ', '));
      if (number) line += ' - ' + t('رقم القطعة ', 'Part no. ') + number;
      ask.href = waLink([line, t('رقم الشاسيه: ', 'VIN: ')]);
    });
  }

  function setLanguage(lang, save) {
    h.lang = lang;
    h.dir = lang === 'en' ? 'ltr' : 'rtl';
    translate();
    var button = id('lang');
    if (button) button.textContent = lang === 'en' ? 'العربية' : 'English';
    setTitle();
    prepareAsks();
    if (refreshCatalog) refreshCatalog();
    if (save) {
      try { localStorage.setItem('apx-lang', lang); } catch (e) {}
    }
  }

  /* ---------- menu and navigation ---------- */
  var toggle = d.querySelector('.nav-toggle'), nav = id('nav');

  function menuIsOpen() { return !!nav && nav.classList.contains('is-open'); }
  function setMenu(open) {
    if (!toggle || !nav) return;
    if (open && closeSheet) closeSheet();
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
    lockScroll(open);
  }
  on(toggle, 'click', function () { setMenu(!menuIsOpen()); });
  on(nav, 'click', function (e) { if (e.target.closest('a')) setMenu(false); });
  window.matchMedia('(min-width: 960px)').addEventListener('change', function (e) {
    if (e.matches && menuIsOpen()) setMenu(false);
  });

  function markNav() {
    var page = location.pathname.split('/').pop() || 'index.html';
    if (page === 'product.html') page = 'catalog.html';
    all('#nav a:not(.btn)').forEach(function (a) {
      var parts = a.getAttribute('href').split('#');
      var samePage = (parts[0] || page) === page;
      var current = samePage && (parts[1] ? location.hash === '#' + parts[1] : true);
      if (current) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  }
  window.addEventListener('hashchange', markNav);

  /* ---------- cards, photos, thumbnails ---------- */
  function linkCard(card, number) {
    var url = 'product.html?p=' + number;
    var photo = card.querySelector('a.card-photo');
    var name = card.querySelector('span.n');
    if (photo) photo.href = url;
    if (name) {
      var link = d.createElement('a');
      link.className = 'n';
      link.href = url;
      link.textContent = name.textContent;
      link.setAttribute('data-en', name.getAttribute('data-en'));
      name.replaceWith(link);
    }
  }

  function showPartNumbers() {
    all('.card-pn[data-part-number]').forEach(function (el) {
      var number = el.dataset.partNumber;
      if (!number || el.querySelector('bdi')) return;
      var label = d.createElement('span'), value = d.createElement('bdi');
      label.textContent = 'رقم القطعة';
      label.setAttribute('data-en', 'Part no.');
      value.dir = 'ltr';
      value.textContent = number;
      el.textContent = '';
      el.append(label, ' ', value);
      el.hidden = false;
    });
  }

  on(d, 'click', function (e) {
    var thumb = e.target.closest('.thumb');
    if (!thumb) return;
    e.preventDefault();
    var box = thumb.closest('.card, .gallery');
    var main = box && box.querySelector('.card-photo img, .gallery-main img');
    if (!main) return;
    var thumbImage = thumb.querySelector('img');
    main.parentNode.classList.remove('is-broken');
    main.src = thumb.getAttribute('href') || thumbImage.getAttribute('src');
    all('.thumb', box).forEach(function (x) { x.removeAttribute('aria-current'); });
    thumb.setAttribute('aria-current', 'true');
  });

  function isMainPhoto(img) {
    return img.tagName === 'IMG' && !!img.closest('.card-photo, .gallery-main, .hero-media');
  }
  d.addEventListener('error', function (e) {
    if (isMainPhoto(e.target)) e.target.parentNode.classList.add('is-broken');
  }, true);
  d.addEventListener('load', function (e) {
    if (isMainPhoto(e.target)) e.target.parentNode.classList.remove('is-broken');
  }, true);

  /* ---------- homepage: vehicle selector and forms ---------- */
  function initVehicles() {
    var buttons = all('.vehicle[data-brand]');
    if (!buttons.length) return;
    function choose(brand) {
      buttons.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.brand === brand)); });
      all('[data-models]').forEach(function (m) { m.hidden = m.dataset.models !== brand; });
    }
    buttons.forEach(function (b) { on(b, 'click', function () { choose(b.dataset.brand); }); });
    choose(buttons[0].dataset.brand);
  }

  function cleanVin(value) {
    return westernDigits(value).replace(/[\s-]/g, '').toUpperCase();
  }
  function validVin(value) { return /^[A-Z0-9]{17}$/.test(value); }
  function setError(input, message, show) {
    input.setAttribute('aria-invalid', String(show));
    if (message) message.hidden = !show;
  }

  function initVinForm() {
    var form = id('vin-form'), input = id('vin'), error = id('vin-error');
    if (!form || !input) return;
    on(input, 'input', function () { setError(input, error, false); });
    on(form, 'submit', function (e) {
      e.preventDefault();
      var vin = cleanVin(input.value), ok = validVin(vin);
      setError(input, error, !ok);
      if (!ok) { input.focus(); return; }
      openWhatsApp([
        t('السلام عليكم، أريد قطعة غيار.', 'Hello, I need a spare part.'),
        t('رقم الشاسيه: ', 'VIN: ') + vin,
        t('القطعة المطلوبة: ', 'Part needed: ')
      ]);
    });
  }

  function initInquiryForm() {
    var form = id('ask-form');
    if (!form) return;
    var f = form.elements;
    if (!f.part || !f.vin) return;
    var partError = f.part.parentNode.querySelector('.error');
    var vinError = d.createElement('span');
    vinError.className = 'error';
    vinError.setAttribute('role', 'alert');
    vinError.setAttribute('data-en', 'The VIN must be 17 letters and numbers.');
    vinError.textContent = 'رقم الشاسيه 17 حرفًا ورقمًا.';
    vinError.hidden = true;
    f.vin.parentNode.appendChild(vinError);

    on(f.part, 'input', function () { setError(f.part, partError, false); });
    on(f.vin, 'input', function () { setError(f.vin, vinError, false); });
    on(form, 'submit', function (e) {
      e.preventDefault();
      var part = f.part.value.trim(), vin = cleanVin(f.vin.value);
      var partOk = part !== '', vinOk = vin === '' || validVin(vin);
      setError(f.part, partError, !partOk);
      setError(f.vin, vinError, !vinOk);
      if (!partOk) { f.part.focus(); return; }
      if (!vinOk) { f.vin.focus(); return; }
      openWhatsApp([
        t('القطعة المطلوبة: ', 'Part needed: ') + part,
        t('موديل السيارة: ', 'Car model: ') + (f.model ? f.model.value.trim() : ''),
        t('السنة: ', 'Year: ') + (f.year ? f.year.value.trim() : ''),
        t('رقم الشاسيه: ', 'VIN: ') + vin
      ]);
    });
  }

  function initBooking() {
    var book = id('book');
    on(book, 'click', function () {
      book.href = waLink([
        t('السلام عليكم، أريد حجز صيانة أمام المنزل.', 'Hello, I would like to book home maintenance.'),
        t('موديل السيارة: ', 'Car model: '),
        t('السنة: ', 'Year: '),
        t('رقم الشاسيه: ', 'VIN: '),
        t('الموقع: ', 'Location: '),
        t('الموعد المفضل: ', 'Preferred time: ')
      ]);
    });
  }

  /* ---------- catalog ---------- */
  function normalise(s) {
    return westernDigits(s).toLowerCase()
      .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ة/g, 'ه')
      .replace(/ى/g, 'ي')
      .replace(/ؤ/g, 'و')
      .replace(/ئ/g, 'ي')
      .replace(/\s+/g, ' ')
      .trim();
  }
  function has(el, key, value) {
    return (' ' + el.getAttribute('data-' + key) + ' ').indexOf(' ' + value + ' ') > -1;
  }

  function initCatalog() {
    var form = id('filters'), main = id('parts'), related = id('related');
    if (!form || !main || !related) return;
    var search = id('q'), opener = id('filter-open'), backdrop = id('backdrop');
    var cards = all('.card', main);

    cards.forEach(function (card) {
      var name = card.querySelector('.n'), english = card.querySelector('.card-en');
      var pn = card.querySelector('.card-pn');

      card.searchText = normalise([
        name ? name.textContent : '',
        english ? english.textContent : '',
        pn ? pn.dataset.partNumber : ''
      ].join(' '));
      linkCard(card, card.id.slice(1));
    });

    function value(name) { return form.elements[name] ? form.elements[name].value : ''; }
    function choose(name, v) {
      all('input[name="' + name + '"]', form).forEach(function (i) {
        if (i.value === v) i.checked = true;
      });
    }
    function brandOf(model) {
      var input = all('input[name="model"]', form).filter(function (i) { return i.value === model; })[0];
      return (input && input.parentNode.dataset.b) || '';
    }
    function query() { return search ? search.value.trim() : ''; }

    function apply() {
      var brand = value('brand'), model = value('model'), cat = value('cat');
      var q = normalise(query()), shown = 0, extra = 0;

      all('[data-b]', form).forEach(function (o) { o.hidden = brand !== '' && o.dataset.b !== brand; });

      cards.forEach(function (card) {
        var base = (!brand || has(card, 'brand', brand)) &&
          (!cat || card.dataset.cat === cat) &&
          (!q || card.searchText.indexOf(q) > -1);
        var exact = base && (!model || has(card, 'model', model));
        var near = base && !exact &&
          (model === 'sport-l494' || model === 'sport-l320') &&
          has(card, 'model', 'sport') && !card.hasAttribute('data-dated');
        card.hidden = !(exact || near);
        (near ? related : main).appendChild(card);
        if (exact) shown++;
        if (near) extra++;
      });

      var count = id('count'), wrap = id('related-wrap'), empty = id('empty'), emptyAsk = id('empty-ask');
      if (count) count.textContent = shown + extra;
      if (wrap) wrap.hidden = !extra;
      if (empty) empty.hidden = shown + extra > 0;
      if (emptyAsk) {
        var chosen = model && form.querySelector('input[name="model"]:checked');
        emptyAsk.href = waLink([
          t('أبحث عن قطعة: ', 'I am looking for: ') + query(),
          t('الموديل: ', 'Model: ') + (chosen ? chosen.nextElementSibling.textContent : ''),
          t('رقم الشاسيه: ', 'VIN: ')
        ]);
      }

      var params = new URLSearchParams();
      if (brand) params.set('brand', brand);
      if (model) params.set('model', model);
      if (cat) params.set('cat', cat);
      if (query()) params.set('q', query());
      var text = params.toString();
      try {
        history.replaceState(null, '', location.pathname + (text ? '?' + text : '') + location.hash);
      } catch (e) {}
    }

    function sheetIsOpen() { return form.classList.contains('is-open'); }
    function setSheet(open) {
      if (open) setMenu(false);
      form.classList.toggle('is-open', open);
      if (backdrop) backdrop.hidden = !open;
      if (opener) opener.setAttribute('aria-expanded', String(open));
      lockScroll(open);
      if (open) {
        form.setAttribute('role', 'dialog');
        form.setAttribute('aria-modal', 'true');
        form.tabIndex = -1;
        setTimeout(function () { form.focus(); }, 50);
      } else {
        form.removeAttribute('role');
        form.removeAttribute('aria-modal');
        form.removeAttribute('tabindex');
      }
    }
    closeSheet = function () {
      if (!sheetIsOpen()) return false;
      setSheet(false);
      if (opener) opener.focus();
      return true;
    };

    on(opener, 'click', function () { setSheet(true); });
    on(id('filter-apply'), 'click', closeSheet);
    on(backdrop, 'click', closeSheet);
    on(d, 'focusin', function (e) {
      if (sheetIsOpen() && !form.contains(e.target)) form.focus();
    });
    window.matchMedia('(min-width: 720px)').addEventListener('change', function (e) {
      if (e.matches && sheetIsOpen()) setSheet(false);
    });

    on(form, 'change', function (e) {
      if (e.target.name === 'brand') choose('model', '');
      if (e.target.name === 'model' && e.target.value) choose('brand', brandOf(e.target.value));
      apply();
    });
    on(form, 'submit', function (e) { e.preventDefault(); });
    on(form, 'reset', function () {
      if (search) search.value = '';
      setTimeout(apply, 0);
    });
    on(search, 'input', apply);
    on(search, 'keydown', function (e) { if (e.key === 'Enter') search.blur(); });

    var params = new URLSearchParams(location.search);
    choose('brand', params.get('brand') || '');
    choose('model', params.get('model') || '');
    choose('cat', params.get('cat') || '');
    if (value('model')) choose('brand', brandOf(value('model')));
    if (search) search.value = params.get('q') || '';

    refreshCatalog = apply;
    apply();

    var target = /^#p\d+$/.test(location.hash) && id(location.hash.slice(1));
    if (target) target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
  }

  /* ---------- product page ---------- */
  function initProduct() {
    var product = id('product');
    if (!product) return;

    function requested() {
      var q = new URLSearchParams(location.search).get('p');
      var m = /^p?(\d+)$/.exec(q !== null ? q : location.hash.slice(1));
      return m ? 'p' + m[1] : null;
    }
    function show(name) {
      var loading = id('loading'), el = id(name);
      if (loading) loading.hidden = true;
      if (el) el.hidden = false;
    }
    function missing() {
      var robots = d.createElement('meta');
      robots.name = 'robots';
      robots.content = 'noindex';
      d.head.appendChild(robots);
      show('missing');
    }
    function copy(el) { return d.importNode(el, true); }

    function gallery(card, label) {
      var main = id('main-img'), strip = id('thumbs');
      var sources = all('.thumb', card).map(function (a) { return a.getAttribute('href'); });
      var first = card.querySelector('.card-photo img');
      if (!sources.length && first) sources = [first.getAttribute('src')];
      if (!main || !sources.length) return;
      main.alt = label;
      main.src = sources[0];
      if (!strip) return;
      strip.hidden = sources.length < 2;
      if (strip.hidden) return;
      sources.forEach(function (src, i) {
        var a = d.createElement('a'), img = d.createElement('img');
        a.className = 'thumb';
        a.href = src;
        a.setAttribute('aria-label', 'صورة ' + (i + 1));
        if (!i) a.setAttribute('aria-current', 'true');
        img.src = src;
        img.alt = '';
        a.appendChild(img);
        strip.appendChild(a);
      });
    }

    function sameCategory(cards, current) {
      var list = id('related'), section = id('more');
      if (!list || !section) return;
      cards.forEach(function (source) {
        if (source === current || source.dataset.cat !== current.dataset.cat) return;
        var card = copy(source), number = source.id.slice(1);
        card.removeAttribute('id');
        var thumbs = card.querySelector('.card-thumbs');
        if (thumbs) thumbs.remove();
        var img = card.querySelector('.card-photo img');
        if (img) img.loading = 'lazy';
        linkCard(card, number);
        list.appendChild(card);
      });
      section.hidden = !list.children.length;
    }

    function render(doc, key) {
      var cards = Array.prototype.slice.call(doc.querySelectorAll('li.card'));
      var card = cards.filter(function (c) { return c.id === key; })[0];
      var info = id('info'), name = id('name'), english = id('name-en');
      if (!card || !info || !name || !english) { missing(); return; }

      var heading0 = name.closest('h1');
      if (heading0) { while (heading0.nextSibling) { heading0.nextSibling.remove(); } }
      var strip0 = id('thumbs');
      if (strip0) { strip0.innerHTML = ''; }

      var source = card.querySelector('.n');
      name.textContent = source.textContent;
      name.setAttribute('data-en', source.getAttribute('data-en'));
      english.textContent = card.querySelector('.card-en').textContent;
      partName = name;

      ['.card-engine', '.card-pn'].forEach(function (s) {
        var el = card.querySelector(s);
        if (el) info.appendChild(copy(el));
      });
      var heading = d.createElement('h2');
      heading.textContent = 'الموديلات المسجلة';
      heading.setAttribute('data-en', 'Listed for');
      info.appendChild(heading);
      ['.card-fits', '.card-vin', '.ask'].forEach(function (s) {
        var el = card.querySelector(s);
        if (el) info.appendChild(copy(el));
      });
      var ask = info.querySelector('.ask');
      if (ask) ask.className = 'btn btn--red btn--block ask';

      var category = categories[card.dataset.cat];
      var crumb = id('crumb-cat'), more = id('more-link');
      if (category) {
        var url = 'catalog.html?cat=' + card.dataset.cat;
        if (more) more.href = url;
        if (crumb) {
          crumb.href = url;
          crumb.textContent = category[0];
          crumb.setAttribute('data-en', category[1]);
          delete crumb.dataset.ar;
        }
      }

      var canonical = d.createElement('link');
      canonical.rel = 'canonical';
      canonical.href = 'https://apxparts.github.io/product.html?p=' + key.slice(1);
      d.head.appendChild(canonical);

      gallery(card, source.textContent + ' ' + english.textContent);
      sameCategory(cards, card);
      show('product');
      setLanguage(h.lang, false);
    }

    window.addEventListener('hashchange', function () { if (requested()) location.reload(); });

    var key = requested();
    if (!key) { missing(); return; }
    fetch('catalog.html')
      .then(function (r) {
        if (!r.ok) throw new Error(r.status);
        return r.text();
      })
      .then(function (html) { render(new DOMParser().parseFromString(html, 'text/html'), key); })
      .catch(function () { show('failed'); });
  }

  /* ---------- start ---------- */
  on(d, 'keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (closeSheet && closeSheet()) return;
    if (menuIsOpen()) { setMenu(false); toggle.focus(); }
  });
  on(id('lang'), 'click', function () { setLanguage(isEn() ? 'ar' : 'en', true); });

  all('a[href^="catalog.html#p"]').forEach(function (a) {
    var m = /#p(\d+)$/.exec(a.getAttribute('href'));
    if (m) a.href = 'product.html?p=' + m[1];
  });
  showPartNumbers();
  initVehicles();
  initVinForm();
  initInquiryForm();
  initBooking();
  initCatalog();
  initProduct();
  markNav();

  var stored = null;
  try { stored = localStorage.getItem('apx-lang'); } catch (e) {}
  setLanguage(stored === 'en' ? 'en' : 'ar', false);

  all('img').forEach(function (img) {
    if (isMainPhoto(img) && img.getAttribute('src') && img.loading !== 'lazy' &&
        img.complete && !img.naturalWidth) {
      img.parentNode.classList.add('is-broken');
    }
  });
})();
