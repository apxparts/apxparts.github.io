/* APX Parts: app.js. No build step, no backend. Load after data.js:
   <script src="data.js" defer></script>
   <script src="app.js" defer></script>

   data.js SCHEMA: one object per product in window.APX_PRODUCTS.

   window.APX_PRODUCTS = [
     // ===== EXAMPLE ROW: REPLACE. Rows with example:true are never shown. =====
     {
       example: true,               // delete this line in your real rows
       id: "p01",                   // unique, used in product.html?id=. Not a part number
       name: { ar: "اسم القطعة", en: "Part name" },
       category: "cooling",         // a key from CATEGORIES below
       fits: [                      // brand: range-rover | land-rover | jaguar
         { brand: "range-rover", en: "Range Rover L405", ar: "رينج روفر L405" }
       ],
       years: null,                 // or [2022, 2024], only if you know it
       note: { ar: "", en: "" },    // e.g. engine; leave "" if unknown
       images: ["REPLACE.jpg"],     // real photos; a row with no photo is hidden
       ph: ["REPLACE"],             // hashed part numbers, search only, never displayed
       featured: false              // true = may appear on the homepage
     }
   ];

   HTML hooks
   Product list:  <ul id="products" class="products" data-brand="" data-featured data-limit="6" data-heading="h3">
   Filters:       <form id="filters"> with name="q|brand|model|year|category"
   Also:          #count, #empty, #load-error, #product-detail, #not-found, #vin-form, #form-status
   Translation:   data-lang="ar|en" spans; data-ar / data-en on <option>;
                  data-ar-placeholder, data-ar-label (and en); data-title-ar, data-desc-ar on <body>
   WhatsApp:      <a data-wa data-wa-ar="..." data-wa-en="...">
*/

(function () {
  "use strict";

  var PHONE = "201070606022";
  var BRANDS = {
    "range-rover": ["رينج روفر", "Range Rover"], "land-rover": ["لاند روفر", "Land Rover"],
    "jaguar": ["جاكوار", "Jaguar"], "mercedes-benz": ["مرسيدس بنز", "Mercedes-Benz"],
    "porsche": ["بورشه", "Porsche"], "bentley": ["بنتلي", "Bentley"],
    "rolls-royce": ["رولز رويس", "Rolls-Royce"], "ferrari": ["فيراري", "Ferrari"],
    "lamborghini": ["لامبورجيني", "Lamborghini"], "maserati": ["مازيراتي", "Maserati"],
    "aston-martin": ["أستون مارتن", "Aston Martin"], "mclaren": ["ماكلارين", "McLaren"],
    "cadillac": ["كاديلاك", "Cadillac"]
  };
  var STOCKED = ["range-rover", "land-rover", "jaguar"];
  var CATEGORIES = {
    engine: ["المحرك والتايمنج", "Engine and timing"], cooling: ["التبريد", "Cooling"],
    fuel: ["الوقود", "Fuel system"], belts: ["السيور والشدادات", "Belts and tensioners"],
    suspension: ["العفشة والتعليق", "Suspension"], brakes: ["الفرامل", "Brakes"],
    body: ["الأبواب والهيكل", "Doors and body"]
  };

  var root = document.documentElement;
  var renderers = [];
  var lang = "ar";

  root.classList.add("js");

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function t(ar, en) { return lang === "ar" ? ar : en; }
  function pair(p) { return p ? t(p[0], p[1]) : ""; }
  function loc(o) { return o ? (o[lang] || "") : ""; }

  function wa(text) { return "https://wa.me/" + PHONE + (text ? "?text=" + encodeURIComponent(text) : ""); }

  function el(tag, attrs) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { node.setAttribute(k, attrs[k]); });
    Array.prototype.slice.call(arguments, 2).forEach(function (child) {
      if (child) node.append(child);
    });
    return node;
  }

  var hasData = Array.isArray(window.APX_PRODUCTS);
  var products = (hasData ? window.APX_PRODUCTS : []).filter(function (p) {
    return p && !p.example && p.id && p.name && p.images && p.images.length;
  }).map(function (p) {
    p.fits = p.fits || [];
    return p;
  });

  /* ---------- Search ---------- */
  function digits(s) {
    return String(s || "").replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); });
  }
  function normalize(s) {
    return String(s || "").toLowerCase()
      .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
      .replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي")
      .replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); })
      .replace(/طرمب/g, "طلمب")
      .trim();
  }
  function compact(s) { return normalize(s).replace(/[^a-z0-9]/g, ""); }
  // Part numbers are stored only as hashes so the file never reveals them.
  // Use pn-hash.py to hash a new number before adding it to data.js.
  function pnHash(s) {
    var a = 0x811c9dc5, b = 0x1000193;
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      a = Math.imul(a ^ c, 0x01000193) >>> 0;
      b = Math.imul(b ^ (c + 7), 0x85ebca6b) >>> 0;
    }
    function hx(n) { var t = n.toString(16); while (t.length < 8) t = "0" + t; return t; }
    return hx(a) + hx(b);
  }

  function matchesQuery(p, query) {
    var q = normalize(query);
    if (!q) return true;

    var code = compact(q);
    if (code.length >= 5) {
      var h = pnHash(code);
      if ((p.ph || []).some(function (n) { return n === h; })) return true;
    }
    var words = [p.name.ar, p.name.en, p.note && p.note.ar, p.note && p.note.en];
    words = words.concat(CATEGORIES[p.category] || []);
    p.fits.forEach(function (f) { words = words.concat(f.ar, f.en, BRANDS[f.brand] || []); });
    if (p.years) for (var y = p.years[0]; y <= p.years[1]; y++) words.push(y);
    var hay = normalize(words.join(" "));
    return q.split(/\s+/).every(function (w) { return hay.indexOf(w) > -1; });
  }

  function matches(p, f) {
    var fits = p.fits.some(function (x) {
      return (!f.brand || x.brand === f.brand) && (!f.model || x.en === f.model);
    });
    if ((f.brand || f.model) && !fits) return false;
    if (f.category && p.category !== f.category) return false;
    // A part with no recorded years stays visible: fitment is confirmed by VIN.
    if (f.year && p.years && (+f.year < p.years[0] || +f.year > p.years[1])) return false;
    return matchesQuery(p, f.q);
  }

  /* ---------- Product cards ---------- */
  function fitList(p) {
    var ul = el("ul");
    p.fits.forEach(function (f) { ul.append(el("li", {}, el("bdi", {}, loc(f)))); });
    return ul;
  }
  function orderText(p) {
    var models = p.fits.map(loc).join(t("، ", ", "));
    return t("أريد السعر والتوافر: ", "Please send price and availability: ") +
      loc(p.name) + (models ? " - " + models : "") + "\n" +
      new URL("product.html?id=" + encodeURIComponent(p.id), location.href).href + "\n" + t("رقم الشاسيه: ", "VIN: ");
  }

  function orderButton(p) {
    return el("a", { "class": "btn btn-red", href: wa(orderText(p)), target: "_blank", rel: "noopener" },
      t("اسأل عن السعر والتوافر", "Ask price and availability"));
  }
  function isPlaceholder(src) { return /img-placeholder/.test(src || ""); }
  function photoNote() {
    return el("span", { "class": "ph-note" },
      el("span", { "data-lang": "ar" }, "صورة القطعة غير متاحة حاليًا"),
      el("span", { "data-lang": "en" }, "Product image unavailable"));
  }
  function card(p, heading) {
    var url = "product.html?id=" + encodeURIComponent(p.id);
    var img = el("img", { src: p.images[0], alt: loc(p.name), loading: "lazy", decoding: "async", width: "600", height: "600" });
    var media = el("a", { "class": "card-img", href: url, tabindex: "-1", "aria-hidden": "true" }, img);
    if (isPlaceholder(p.images[0])) media.append(photoNote());
    var li = el("li", { "class": "card" },
      media,
      el("div", { "class": "card-body" },
        el(heading, {}, el("a", { href: url }, loc(p.name))),
        loc(p.note) ? el("p", {}, loc(p.note)) : null,
        fitList(p),
        el("div", { "class": "card-actions" },
          el("a", { "class": "btn", href: url }, t("التفاصيل", "Details")),
          orderButton(p))));
    img.addEventListener("error", function () { // keep the part listed
      img.style.visibility = "hidden";
      if (!media.querySelector(".ph-note")) media.append(photoNote());
    });
    return li;
  }

  /* ---------- Catalog, brand pages, featured ---------- */
  function initList() {
    var list = $("#products");
    if (!list) return;
    var form = $("#filters");
    var params = new URLSearchParams(location.search);
    var f = { q: "", brand: "", model: "", year: "", category: "" };
    if (form) ["brand", "model", "year", "category"].forEach(function (k) { f[k] = params.get(k) || (k === "category" ? params.get("cat") : "") || ""; });

    function fill(name, items) {
      var select = form.elements[name];
      if (!select) return;

      select.replaceChildren(el("option", { value: "" }, t("الكل", "All")));
      items.forEach(function (i) { select.append(el("option", { value: i[0] }, i[1])); });
      select.value = f[name];
      if (select.value !== f[name]) f[name] = "";
    }
    function options() {
      if (!form) return;
      var models = {};
      products.forEach(function (p) {
        p.fits.forEach(function (x) { if (!f.brand || x.brand === f.brand) models[x.en] = loc(x); });
      });
      var years = [];
      for (var y = new Date().getFullYear() + 1; y >= 2005; y--) years.push([String(y), String(y)]);
      fill("brand", STOCKED.map(function (k) { return [k, pair(BRANDS[k])]; }));
      fill("model", Object.keys(models).sort().map(function (k) { return [k, models[k]]; }));
      fill("year", years);
      fill("category", Object.keys(CATEGORIES).map(function (k) { return [k, pair(CATEGORIES[k])]; }));
    }
    function render() {
      var fixed = list.dataset.brand;
      var active = Object.assign({}, f, fixed ? { brand: fixed } : {});
      var found = products.filter(function (p) {
        return (!list.hasAttribute("data-featured") || p.featured) && matches(p, active);
      });
      if (list.dataset.limit) found = found.slice(0, +list.dataset.limit);
      list.replaceChildren.apply(list, found.map(function (p) { return card(p, list.dataset.heading || "h3"); }));
      if ($("#count")) $("#count").textContent = t("عدد القطع: ", "Parts shown: ") + found.length;
      if ($("#empty")) $("#empty").hidden = !hasData || found.length > 0;
      if ($("#load-error")) $("#load-error").hidden = hasData;
    }

    if (form) {

      var update = function (e) {
        if (!e.target.name) return;
        f[e.target.name] = e.target.value;
        if (e.target.name === "brand") { f.model = ""; options(); }
        // The search text is deliberately kept out of the URL (it may be a part number).
        var url = new URL(location.href);
        ["brand", "model", "year", "category"].forEach(function (k) {
          if (f[k]) url.searchParams.set(k, f[k]); else url.searchParams.delete(k);
        });
        history.replaceState(null, "", url);
        render();
      };
      form.addEventListener("input", update);
      form.addEventListener("change", update);
      form.addEventListener("submit", function (e) { e.preventDefault(); });
      form.addEventListener("reset", function () {
        setTimeout(function () {
          Object.keys(f).forEach(function (k) { f[k] = ""; });
          history.replaceState(null, "", location.pathname);
          options();
          render();
        });
      });
    }
    renderers.push(function () { options(); render(); });
  }

  /* ---------- Product detail ---------- */
  /* ---------- Per-product head tags (title, canonical, og) ---------- */
  function upsertMeta(attr, key, content) {
    var n = document.head.querySelector('meta[' + attr + '="' + key + '"]');
    if (!n) { n = document.createElement("meta"); n.setAttribute(attr, key); document.head.appendChild(n); }
    n.setAttribute("content", content);
  }
  function setProductMeta(p) {
    var url = "https://apxparts.github.io" + location.pathname + "?id=" + encodeURIComponent(p.id);
    var title = loc(p.name) + " | APX Parts";
    var desc = loc(p.name) + (p.fits.length ? " - " + p.fits.map(loc).join(t("، ", ", ")) : "");
    document.title = title;
    var c = document.head.querySelector('link[rel="canonical"]');
    if (!c) { c = document.createElement("link"); c.setAttribute("rel", "canonical"); document.head.appendChild(c); }
    c.setAttribute("href", url);
    upsertMeta("name", "description", desc);
    upsertMeta("property", "og:title", title);
    upsertMeta("property", "og:description", desc);
    upsertMeta("property", "og:url", url);
    upsertMeta("property", "og:type", "product");
    upsertMeta("property", "og:image", new URL(p.images[0], location.href).href);
  }

  /* ---------- Related parts on the product page ---------- */
  function renderRelated(p) {
    var box = $("#more"), list = $("#related");
    if (!box || !list) return;
    var rel = products.filter(function (x) { return x.id !== p.id && x.category === p.category; }).slice(0, 4);
    list.replaceChildren.apply(list, rel.map(function (x) { return card(x, "h3"); }));
    var link = $("#more-link");
    if (link) link.href = "catalog.html?category=" + encodeURIComponent(p.category);
    box.hidden = rel.length === 0;
  }

  function initDetail() {
    var box = $("#product-detail");
    if (!box) return;
    var id = new URLSearchParams(location.search).get("id");

    var p = products.find(function (x) { return x.id === id; });
    renderers.push(function () {
      var more = $("#more"); if (more) more.hidden = true;
      if ($("#load-error")) $("#load-error").hidden = hasData;
      if ($("#not-found")) $("#not-found").hidden = !hasData || !!p;
      box.hidden = !p;
      if (!p) return;
      var main = el("img", { "class": "gallery-main", src: p.images[0], alt: loc(p.name), width: "600", height: "600" });
      var note = photoNote();
      note.hidden = !isPlaceholder(p.images[0]);
      var frame = el("div", { "class": "gallery-frame" }, main, note);
      var thumbs = el("div", { "class": "thumbs" });
      p.images.forEach(function (src, i) {
        var thumb = el("img", { src: src, alt: "" });
        var b = el("button", { type: "button", "aria-pressed": String(i === 0),
          "aria-label": t("صورة ", "Photo ") + (i + 1) }, thumb);
        b.addEventListener("click", function () {
          main.src = src;
          note.hidden = !isPlaceholder(src);
          $$("button", thumbs).forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
        });
        thumb.addEventListener("error", function () { b.remove(); });
        thumbs.append(b);
      });
      box.replaceChildren(
        el("div", {}, frame, p.images.length > 1 ? thumbs : null),
        el("div", {},
          el("h1", {}, loc(p.name)),
          loc(p.note) ? el("p", {}, loc(p.note)) : null,
          el("h2", {}, t("الموديلات", "Models")), fitList(p),
          el("p", { "class": "notice" }, t("يجب تأكيد التوافق برقم الشاسيه قبل الطلب.", "Fitment must be confirmed with your VIN before ordering.")),
          el("div", { "class": "actions" }, orderButton(p),
            el("a", { "class": "btn", href: "inquiry.html?part=" + encodeURIComponent(p.id) }, t("استفسار برقم الشاسيه", "VIN inquiry"))),
          el("ol", { "class": "steps" },
            el("li", {}, t("ابعت رقم الشاسيه على واتساب", "Send your VIN on WhatsApp")),
            el("li", {}, t("نأكد التوافق والتوافر معك", "We confirm fitment and availability")),
            el("li", {}, t("نجهز القطعة للاستلام أو الشحن", "We prepare the part for pickup or delivery")))));
      setProductMeta(p);
      renderRelated(p);
    });

  }

  /* ---------- VIN inquiry form (opens WhatsApp; nothing is stored or sent by the site) ---------- */
  function initForm() {
    var form = $("#vin-form");
    if (!form) return;
    var fields = form.elements;
    var params = new URLSearchParams(location.search);
    var part = products.find(function (p) { return p.id === params.get("part"); });
    var autoPart = "";
    var brand = params.get("brand") || (part && part.fits[0] && part.fits[0].brand) || "";

    renderers.push(function () {
      var select = fields.brand;
      if (select) {
        var current = select.value || brand;
        select.replaceChildren(el("option", { value: "" }, t("اختر الماركة", "Choose a brand")));
        Object.keys(BRANDS).forEach(function (k) { select.append(el("option", { value: k }, pair(BRANDS[k]))); });
        select.value = BRANDS[current] ? current : "";
      }
      if (part && fields.part && fields.part.value === autoPart) {
        autoPart = fields.part.value = loc(part.name);
      }
      $$(".error", form).forEach(function (n) { n.remove(); });
      $$("[aria-invalid]", form).forEach(function (n) { n.removeAttribute("aria-invalid"); n.removeAttribute("aria-describedby"); });
      if ($("#form-status")) $("#form-status").replaceChildren();
    });

    function fail(input, message) {
      var id = "err-" + input.name;
      input.setAttribute("aria-invalid", "true");
      input.setAttribute("aria-describedby", id);

      input.parentNode.append(el("p", { "class": "error", id: id }, message));
    }

    form.setAttribute("novalidate", "");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      renderers.forEach(function (r) { if (r.clearsForm) r(); });
      $$(".error", form).forEach(function (n) { n.remove(); });
      $$("[aria-invalid]", form).forEach(function (n) { n.removeAttribute("aria-invalid"); n.removeAttribute("aria-describedby"); });

      $$("input, select, textarea", form).forEach(function (input) {
        if (input.required && !input.value.trim()) fail(input, t("هذا الحقل مطلوب.", "This field is required."));
      });
      var vin = fields.vin ? digits(fields.vin.value).replace(/\s/g, "").toUpperCase() : "";
      if (vin && !/^[A-HJ-NPR-Z0-9]{17}$/.test(vin) && !fields.vin.hasAttribute("aria-invalid")) {
        fail(fields.vin, t("رقم الشاسيه ١٧ حرفًا ورقمًا، بدون I أو O أو Q.", "A VIN is 17 letters and numbers, without I, O or Q."));
      }
      var bad = $("[aria-invalid]", form);
      if (bad) { bad.focus(); return; }

      var lines = [t("استفسار عن قطعة غيار", "Spare part inquiry")];
      [["name", "الاسم", "Name"], ["phone", "الموبايل", "Phone"], ["brand", "الماركة", "Brand"],
       ["model", "الموديل", "Model"], ["year", "السنة", "Year"], ["vin", "رقم الشاسيه", "VIN"],
       ["part", "القطعة", "Part"], ["message", "ملاحظات", "Notes"]].forEach(function (row) {
        var input = fields[row[0]];
        if (!input) return;
        var value = row[0] === "vin" ? vin : row[0] === "brand" ? pair(BRANDS[input.value]) : input.value.trim();
        if (value) lines.push(t(row[1], row[2]) + ": " + value);
      });
      var url = wa(lines.join("\n"));
      window.open(url, "_blank", "noopener");
      var status = $("#form-status");

      if (status) status.replaceChildren(el("p", { "class": "success" },
        t("رسالتك جاهزة. اضغط إرسال داخل واتساب. لو لم يفتح: ", "Your message is ready. Press send in WhatsApp. If it did not open: "),
        el("a", { href: url, target: "_blank", rel: "noopener" }, t("افتح واتساب", "open WhatsApp"))));
    });
  }

  /* ---------- Language, direction, menu ---------- */
  function setLang(next) {
    lang = next === "en" ? "en" : "ar";
    root.lang = lang;
    root.dir = lang === "ar" ? "rtl" : "ltr";
    try { localStorage.setItem("apx-lang", lang); } catch (e) { /* storage unavailable */ }

    $$("option[data-ar]").forEach(function (n) { n.textContent = n.getAttribute("data-" + lang); });
    $$("[data-ar-placeholder]").forEach(function (n) { n.placeholder = n.getAttribute("data-" + lang + "-placeholder"); });
    $$("[data-ar-label]").forEach(function (n) { n.setAttribute("aria-label", n.getAttribute("data-" + lang + "-label")); });
    $$("[data-wa]").forEach(function (n) { n.href = wa(n.getAttribute("data-wa-" + lang)); });
    $$("[data-set-lang]").forEach(function (n) {
      n.textContent = t("English", "العربية");
      n.lang = t("en", "ar");
    });
    var title = document.body.getAttribute("data-title-" + lang);
    var desc = document.body.getAttribute("data-desc-" + lang);
    var meta = $('meta[name="description"]');
    if (title) document.title = title;
    if (desc && meta) meta.content = desc;
    renderers.forEach(function (r) { r(); });
  }

  function initMenu() {
    var button = $(".menu-btn");
    var nav = $(".nav");

    if (!button || !nav) return;
    function toggle(open) {
      nav.classList.toggle("open", open);
      button.setAttribute("aria-expanded", String(open));
    }
    button.addEventListener("click", function () { toggle(!nav.classList.contains("open")); });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) toggle(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("open")) { toggle(false); button.focus(); }
    });
  }

  /* ---------- Homepage: brand tiles with live counts and model links ---------- */
  function initVehicles() {
    var box = $("#vehicle-buttons");
    if (!box) return;
    renderers.push(function () {
      box.replaceChildren.apply(box, STOCKED.map(function (b) {
        var n = 0;
        products.forEach(function (p) {
          var hit = p.fits.some(function (f) { return f.brand === b; });
          if (hit) n++;
        });
        return el("a", { "class": "vehicle", href: "catalog.html?brand=" + encodeURIComponent(b) },
          el("span", {}, pair(BRANDS[b])),
          el("small", {}, n ? t(n + " قطعة", n + (n === 1 ? " part" : " parts")) : t("بالاستفسار", "By inquiry")));
      }));
      var list = $("#model-links");
      if (!list) return;
      var seen = {}, links = [];
      products.forEach(function (p) {
        p.fits.forEach(function (f) {
          var key = f.brand + "|" + f.en;
          if (seen[key]) return;
          seen[key] = 1;
          links.push(el("li", {}, el("a", { href: "catalog.html?brand=" + encodeURIComponent(f.brand) + "&model=" + encodeURIComponent(f.en) }, loc(f))));
        });
      });
      list.replaceChildren.apply(list, links);
    });
  }

  /* ---------- Homepage: hero VIN form and ask-for-a-part form ---------- */
  function vinValid(v) { return /^[A-HJ-NPR-Z0-9]{17}$/.test(v); }
  function initHomeForms() {
    var hero = $("#hero-vin");
    if (hero) {
      var input = $("#hero-vin-input"), err = $("#hero-vin-error");
      hero.addEventListener("submit", function (e) {
        e.preventDefault();
        var v = (input.value || "").replace(/\s/g, "").toUpperCase();
        var ok = vinValid(v);
        if (err) err.hidden = ok;
        input.setAttribute("aria-invalid", ok ? "false" : "true");
        if (!ok) { input.focus(); return; }
        window.open(wa([t("استفسار برقم الشاسيه", "VIN inquiry"), t("رقم الشاسيه: ", "VIN: ") + v].join("\n")), "_blank", "noopener");
      });
    }
    var ask = $("#ask-form");
    if (ask) {
      ask.addEventListener("submit", function (e) {
        e.preventDefault();
        var f = ask.elements;
        var part = (f.part.value || "").trim();
        if (!part) { f.part.setAttribute("aria-invalid", "true"); f.part.focus(); return; }
        f.part.removeAttribute("aria-invalid");
        var vin = digits(f.vin.value).replace(/\s/g, "").toUpperCase();
        var lines = [t("استفسار عن قطعة غيار", "Spare part inquiry"), t("القطعة: ", "Part: ") + part];
        if (f.model.value.trim()) lines.push(t("الموديل: ", "Model: ") + f.model.value.trim());
        if (f.year.value.trim()) lines.push(t("السنة: ", "Year: ") + digits(f.year.value).trim());
        if (vin) lines.push(t("رقم الشاسيه: ", "VIN: ") + vin);
        var url = wa(lines.join("\n"));
        window.open(url, "_blank", "noopener");
        var status = ask.querySelector(".ask-status");
        if (!status) {
          status = el("p", { "class": "success ask-status", role: "status" });
          ask.append(status);
        }
        status.replaceChildren(
          t("رسالتك جاهزة. اضغط إرسال داخل واتساب. لو لم يفتح: ", "Your message is ready. Press send in WhatsApp. If it did not open: "),
          el("a", { href: url, target: "_blank", rel: "noopener" }, t("افتح واتساب", "open WhatsApp")));
      });
    }
  }

  /* ---------- Catalog: apply buttons, ?cat= alias, old #pN anchors ---------- */
  function initCatalogExtras() {
    var form = $("#filters");
    if (!form) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var url = new URL(location.href);
      $$("input[name], select[name]", form).forEach(function (i) {
        if (i.value) url.searchParams.set(i.name, i.value); else url.searchParams.delete(i.name);
      });
      history.replaceState(null, "", url);
      var list = $("#products");
      if (list) list.scrollIntoView({ block: "start", behavior: "smooth" });
    });
    var show = $("#show-parts");
    if (show) show.addEventListener("click", function () {
      var list = $("#products");
      if (list) list.scrollIntoView({ block: "start", behavior: "smooth" });
    });
  }
  function legacyProductLinks() {
    var qs = new URLSearchParams(location.search);
    if (qs.get("id") || !/product\.html$/.test(location.pathname)) return;
    var n = qs.get("p") || "";
    if (!/^[0-9]{1,2}$/.test(n)) return;
    location.replace("product.html?id=p" + (n.length < 2 ? "0" + n : n));
  }
  function catalogAliases() {
    var hash = location.hash || "";
    var m = hash.match(/^#p(\d{1,2})$/);
    if (m) {
      var id = "p" + (m[1].length < 2 ? "0" + m[1] : m[1]);
      location.replace("product.html?id=" + id);
    }
  }


  /* ---------- Phones: Call button beside the WhatsApp bar ---------- */
  function initCallBar() {
    var float = $(".wa-float");
    if (!float) return;
    float.before(el("a", { "class": "btn call-float", href: "tel:+" + PHONE },
      el("span", { "data-lang": "ar" }, "اتصل"), el("span", { "data-lang": "en" }, "Call")));
  }

  initCallBar();
  legacyProductLinks();
  catalogAliases();
  initMenu();
  initList();
  initDetail();
  initForm();
  initVehicles();
  initHomeForms();
  initCatalogExtras();

  var requested = new URLSearchParams(location.search).get("lang");
  var saved = null;
  try { saved = localStorage.getItem("apx-lang"); } catch (e) { /* storage unavailable */ }
  setLang(requested || saved || "ar");

  $$("[data-set-lang]").forEach(function (button) {
    button.addEventListener("click", function () {
      setLang(lang === "ar" ? "en" : "ar");
      var url = new URL(location.href);
      if (url.searchParams.has("lang")) {
        url.searchParams.set("lang", lang);
        history.replaceState(null, "", url);
      }
    });
  });

})();

/* ---------- Brand logos (Simple Icons). Card keeps its name if a logo fails to load. ---------- */
(function () {
  "use strict";
  var CDN = "https://cdn.jsdelivr.net/npm/simple-icons@v9/icons/";
  // To use your own licensed file instead: "jaguar": "logos/jaguar.svg"
  var LOGOS = {
    "jaguar": CDN + "jaguar.svg",
    "land-rover": CDN + "landrover.svg",
    "mercedes-benz": CDN + "mercedes.svg"
  };
  ["porsche", "bentley", "rolls-royce", "ferrari", "lamborghini", "maserati", "aston-martin", "mclaren", "cadillac"]
    .forEach(function (k) { LOGOS[k] = CDN + k.replace("-", "") + ".svg"; });

  function add(name, key) {
    if (!LOGOS[key]) return;
    var img = document.createElement("img");
    img.className = "brand-logo";
    img.alt = ""; // the brand name is written beside it
    img.width = img.height = 48;
    img.decoding = "async";
    img.addEventListener("error", function () { img.remove(); });
    img.src = LOGOS[key];
    name.before(img);
  }
  document.querySelectorAll("a.brand").forEach(function (a) {
    var key = (a.getAttribute("href") || "").match(/brand-([a-z-]+)\.html/);
    var name = a.querySelector(".wordmark");
    if (key && name) add(name, key[1]);
  });
  var title = document.querySelector(".brand-title .wordmark");
  var page = location.pathname.match(/brand-([a-z-]+)\.html/);
  if (title && page) add(title, page[1]);
})();
