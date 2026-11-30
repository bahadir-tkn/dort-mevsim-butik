/* Dört Mevsim Butik — askılık davranışları
   1. "Sor" düğmeleri: Instagram mesajı (WhatsApp numarası gelince tek satırla WhatsApp'a geçer)
   2. Askılık: dikey kaydırma -> yatay ilerleme (yatay tekerlek, dokunmatik kaydırma, klavye odağı, #bağlantılar)
   3. Askıların sallanması (kaydırma hızına bağlı, 1 saniyeden kısa sürede durulan yay)
   4. Büyük görsel penceresi (varsa gönderinin 2. karesi)
   5. Dört mevsim: parçalar mevsimine göre dört bölgede asılı (kış, ilkbahar, yaz, sonbahar).
      Giriş bugünün mevsiminin havasıyla açılır; kaydırdıkça duvar ve hava bölgeden bölgeye geçer. */
(function () {
  "use strict";
  var doc = document, root = doc.documentElement, win = window;
  var reduce = win.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- 1. Sor düğmeleri ---------- */
  // İşletmenin WhatsApp numarası doğrulanınca buraya yazın (ör. "905xxxxxxxxx").
  // Boşken düğmeler Instagram mesajını açar ve hazır mesajı panoya kopyalar.
  var WHATSAPP = "";
  var IG_DM = "https://ig.me/m/dortmevsimbutik16";
  var pageUrl = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : "";

  var toast = doc.querySelector(".toast"), toastT;
  function say(text) {
    if (!toast) return;
    toast.textContent = text; toast.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(function () { toast.hidden = true; }, 4200);
  }
  function askText(a) {
    var m = a.getAttribute("data-msg") || "Merhaba, web sitenizden ulaşıyorum.";
    var fig = a.closest(".hang"), id = fig ? fig.id : a.getAttribute("data-id");
    if (id && pageUrl) m += " " + pageUrl + "#" + id;
    return m;
  }
  // Panoya kopyalama: önce Clipboard API, izin verilmezse eski yöntem (gizli metin alanı).
  function copyLegacy(text) {
    var ta = doc.createElement("textarea"), host = doc.querySelector("dialog[open]") || doc.body, ok = false;
    ta.value = text; ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;font-size:16px";
    host.appendChild(ta); ta.select(); ta.setSelectionRange(0, text.length);
    try { ok = doc.execCommand("copy"); } catch (e) { ok = false; }
    host.removeChild(ta);
    return ok;
  }
  function copyText(text) {
    return new Promise(function (res, rej) {
      function fallback() { if (copyLegacy(text)) res(); else rej(); }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(res, fallback);
      else fallback();
    });
  }
  function wireAsk(a) {
    if (WHATSAPP) a.href = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(askText(a));
  }
  doc.querySelectorAll("a[data-ask]").forEach(wireAsk);
  doc.addEventListener("click", function (e) {
    var a = e.target.closest("a[data-ask]");
    if (!a || WHATSAPP) return;
    copyText(askText(a)).then(function () {
      say("Mesajınız kopyalandı. Instagram’da sohbete yapıştırıp gönderin.");
    }, function () { say("Instagram’da ürün numarasını yazmanız yeterli."); });
  });

  var year = doc.querySelector("[data-year]");
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- 5a. Mevsimler ---------- */
  var ORDER = ["kis", "ilkbahar", "yaz", "sonbahar"];
  var LOWER = { kis: "kış", ilkbahar: "ilkbahar", yaz: "yaz", sonbahar: "sonbahar" };
  var NAME = { kis: "Kış", ilkbahar: "İlkbahar", yaz: "Yaz", sonbahar: "Sonbahar" };
  function istanbulMonth() {
    try { return +new Intl.DateTimeFormat("en-US", { timeZone: "Europe/Istanbul", month: "numeric" }).format(new Date()); }
    catch (e) { return new Date().getMonth() + 1; }
  }
  var mo = istanbulMonth();
  var nowKey = ORDER[mo === 12 || mo <= 2 ? 0 : mo <= 5 ? 1 : mo <= 8 ? 2 : 3];
  var icons = {};
  doc.querySelectorAll(".seasons li[data-season]").forEach(function (li) {
    icons[li.getAttribute("data-season")] = li.querySelector("svg").outerHTML;
    li.classList.toggle("is-now", li.getAttribute("data-season") === nowKey);
  });
  var slotKey = ORDER;
  var boards = [].slice.call(doc.querySelectorAll(".season"));
  var fms = [].slice.call(doc.querySelectorAll(".fm"));
  var nowEl = doc.querySelector("[data-now]");
  if (nowEl) {
    nowEl.innerHTML = "Bugün <b>" + LOWER[nowKey] + "</b>. <a class=\"ulink\" href=\"#" + nowKey + "\">" + NAME[nowKey] + " parçalarına git</a>";
    nowEl.hidden = false;
  }
  var seas = {}, bds = {};
  doc.querySelectorAll(".sea").forEach(function (el) { seas[el.getAttribute("data-season")] = { el: el, w: -1 }; });
  doc.querySelectorAll(".bd").forEach(function (el) { bds[el.getAttribute("data-season")] = { el: el, w: -1 }; });
  var brandS = doc.querySelector(".brand-s");
  var boardX = [0, 0, 0, 0], curSeason = -1, skyOff = null;

  /* ---------- 2. Askılık ---------- */
  var rail = doc.querySelector(".rail");
  var stage = doc.querySelector(".stage");
  var track = doc.querySelector(".track");
  var hangs = [].slice.call(doc.querySelectorAll(".hang"));
  var curEl = doc.querySelector("[data-cur]");
  var fill = doc.querySelector(".floor-fill");
  var top = doc.getElementById("ust");
  var visit = doc.getElementById("ziyaret");

  // Sayfa, pencere yerine <main> içinde kayar: telefonda adres çubuğu gizlenip açılmaz,
  // böylece tam ekran askılık aşağı yukarı zıplamaz.
  var sc = doc.getElementById("sayfa");
  function Y() { return sc.scrollTop; }
  function offTop(el) { return el.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop; }
  var maxX = 0, railTop = 0, railLen = 0, x = 0, lastX = 0, vh = 0, vw = 0, visitTop = Infinity, topH = 64, curNo = "";
  // Destekleyen tarayıcılarda (Chrome, Edge, Android) askı, kaydırmaya bağlı CSS animasyonuyla
  // doğrudan ekran kartında kayar; ana iş parçacığı meşgulken bile takılmaz.
  var scrollTL = !!(win.CSS && CSS.supports && CSS.supports("animation-timeline: view()"));
  if (scrollTL) root.classList.add("scroll-tl");

  // Tüm ölçümler burada, bir kez yapılır; kaydırma sırasında sayfa düzeni hiç okunmaz.
  function measure() {
    vw = win.innerWidth;
    vh = stage.offsetHeight;
    maxX = Math.max(0, track.scrollWidth - vw);
    track.style.setProperty("--max-x", maxX + "px");
    rail.style.height = (vh + maxX) + "px";
    railTop = offTop(rail);
    railLen = maxX;
    hangs.forEach(function (h) { h._cx = h.offsetLeft + h.offsetWidth / 2; h._w = h.offsetWidth; });
    swings.forEach(function (sw) { sw.cx = sw.host.offsetLeft + sw.host.offsetWidth / 2; sw.w = sw.host.offsetWidth + 200; });
    if (visit) visitTop = offTop(visit);
    boards.forEach(function (b, i) { boardX[i] = b.offsetLeft + b.offsetWidth / 2; });
    fms.forEach(function (f, i) {
      var p = maxX ? Math.min(1, Math.max(0, (boardX[i] - vw * 0.5) / maxX)) : i / 3;
      f.style.left = (p * 100).toFixed(2) + "%";
    });
    topH = top.offsetHeight;
    render();
  }

  function progress() {
    if (!railLen) return 0;
    return Math.min(1, Math.max(0, (Y() - railTop) / railLen));
  }

  function render() {
    var p = progress();
    x = p * maxX;
    if (!scrollTL) {
      track.style.transform = "translate3d(" + (-x).toFixed(1) + "px,0,0)";
      if (fill) fill.style.transform = "scaleX(" + p.toFixed(4) + ")";
    }
    // Ekranın ortasına en yakın parça
    var mid = x + vw * 0.5, best = 0, bd = Infinity;
    for (var i = 0; i < hangs.length; i++) {
      var d = Math.abs(hangs[i]._cx - mid);
      if (d < bd) { bd = d; best = i; }
    }
    var no = hangs[best].getAttribute("data-no");
    if (curEl && no !== curNo) { curNo = no; curEl.textContent = no; }
    // Koyu mağaza bölümüne gelince üst şerit açık yazıya döner
    top.classList.toggle("on-dark", Y() + topH > visitTop);
    seasonsAt(mid);
  }

  // Görünen mevsim: tabela ekranın sağından girip ortaya gelene dek bir öncekiyle karışır
  // Görünen mevsim. f = -1 giriş (bugünün mevsimi), 0..3 bölgeler. Tabela ekranın sağından
  // girip ortaya gelene dek önceki havayla karışır.
  function seasonsAt(c) {
    var f = -1;
    for (var i = 0; i < 4; i++) f += Math.min(1, Math.max(0, (c - (boardX[i] - vw * 0.6)) / (vw * 0.6)));
    var dom = Math.max(-1, Math.min(3, Math.round(f)));
    var wt = { kis: 0, ilkbahar: 0, yaz: 0, sonbahar: 0 };
    wt[nowKey] += Math.max(0, 1 - Math.abs(f + 1));
    for (var k = 0; k < 4; k++) wt[ORDER[k]] += Math.max(0, 1 - Math.abs(f - k));
    ORDER.forEach(function (key) {
      var w = Math.min(1, Math.round(wt[key] * 100) / 100);
      var s = seas[key], b = bds[key];
      if (s && s.w !== w) { s.w = w; s.el.style.opacity = w; s.el.classList.toggle("on", w > 0); }
      if (b && b.w !== w) { b.w = w; b.el.style.opacity = w; }
    });
    var domKey = dom < 0 ? nowKey : ORDER[dom];
    if (dom !== curSeason) {
      curSeason = dom;
      fms.forEach(function (fm, i) { fm.classList.toggle("is-on", i === dom); });
      if (brandS) { brandS.innerHTML = icons[domKey] || ""; brandS.setAttribute("data-season", domKey); }
    }
    // Mağaza bölümü ekranı kaplayınca ya da büyük görsel açıkken hava durur
    var off = Y() > railTop + railLen + vh * 0.7 || !!(lb && lb.open);
    if (off !== skyOff) { skyOff = off; stage.classList.toggle("sky-off", off); }
  }

  function railScrollTo(px, smooth) {
    var y = railTop + Math.min(maxX, Math.max(0, px));
    sc.scrollTo({ top: y, behavior: smooth && !reduce.matches ? "smooth" : "instant" });
  }
  function centerOn(el, smooth) {
    var left = 0, n = el;
    while (n && n !== track) { left += n.offsetLeft; n = n.offsetParent; }
    railScrollTo(left + el.offsetWidth / 2 - win.innerWidth / 2, smooth);
  }

  // Yatay tekerlek / dokunmatik yüzey: yatay hareketi askıda ilerlemeye çevir
  function pinned() {
    var y = Y();
    return y >= railTop - 2 && y <= railTop + railLen + 2;
  }
  stage.addEventListener("wheel", function (e) {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && pinned()) {
      e.preventDefault();
      sc.scrollBy({ top: e.deltaX, behavior: "instant" });
    }
  }, { passive: false });

  // Dokunmatik: yatay parmak hareketi de askıyı kaydırır (ataletli)
  var tStart = null, axis = null, tLast = 0, tY0 = 0, vel = 0, tTime = 0, glide = 0;
  stage.addEventListener("touchstart", function (e) {
    if (e.touches.length !== 1) return;
    cancelAnimationFrame(glide);
    var t = e.touches[0];
    tStart = { x: t.clientX, y: t.clientY }; axis = null; tLast = t.clientX; tY0 = Y(); vel = 0; tTime = performance.now();
  }, { passive: true });
  stage.addEventListener("touchmove", function (e) {
    if (!tStart) return;
    var t = e.touches[0], dx = t.clientX - tStart.x, dy = t.clientY - tStart.y;
    if (!axis && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
    if (axis === "x") {
      e.preventDefault();
      var now = performance.now(), step = t.clientX - tLast;
      vel = 0.8 * (step / Math.max(1, now - tTime)) + 0.2 * vel;
      tLast = t.clientX; tTime = now;
      sc.scrollTo({ top: tY0 - dx * 1.15, behavior: "instant" });
    }
  }, { passive: false });
  stage.addEventListener("touchend", function () {
    if (axis === "x" && !reduce.matches && Math.abs(vel) > 0.1) {
      var v = -vel * 16 * 1.15;
      (function step() {
        v *= 0.95;
        sc.scrollBy({ top: v, behavior: "instant" });
        if (Math.abs(v) > 0.5) glide = requestAnimationFrame(step);
      })();
    }
    tStart = null; axis = null;
  });

  // Klavye: odak askıdaki bir öğeye gelince onu ekrana getir; sol/sağ oklar askıda gezdirir
  track.addEventListener("focusin", function (e) {
    var el = e.target.closest(".hang, .panel");
    if (el) centerOn(el, false);
    stage.scrollLeft = 0;
  });
  doc.addEventListener("keydown", function (e) {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    if (lb && lb.open) return;
    if ((e.key === "ArrowRight" || e.key === "ArrowLeft") && pinned()) {
      e.preventDefault();
      sc.scrollBy({ top: (e.key === "ArrowRight" ? 1 : -1) * win.innerWidth * 0.6, behavior: reduce.matches ? "auto" : "smooth" });
    }
  });

  // Fotoğraf bağlantıları (#cicekli-elbise gibi) askıdaki yerine götürür
  function goHash(smooth) {
    var id = decodeURIComponent(location.hash.slice(1));
    if (!id) return false;
    var el = doc.getElementById(id);
    if (el && track.contains(el)) { centerOn(el, smooth); return true; }
    return false;
  }
  doc.addEventListener("click", function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute("href").slice(1), el = id && doc.getElementById(id);
    if (el && track.contains(el)) { e.preventDefault(); history.pushState(null, "", "#" + id); centerOn(el, true); }
  });

  /* ---------- 3. Sallanma ---------- */
  var swings = hangs.map(function (h, i) {
    return {
      host: h, el: h.querySelector(".swing"), tag: h.querySelector(".tagw"),
      a: 0, v: 0, t: 0, tv: 0, la: 0, lt: 0,
      k: 0.045 + (i % 3) * 0.006,      // yay sertliği: askılar biraz farklı salınsın
      c: 0.26                           // güçlü sönüm: 1 saniyeden kısa sürede durulur
    };
  });
  var sign = doc.querySelector(".sign"), label = doc.querySelector(".label");
  [sign, label].concat([].slice.call(doc.querySelectorAll(".board"))).forEach(function (el, i) {
    if (el) swings.push({ host: el.closest(".panel"), el: el, tag: null, a: 0, v: 0, t: 0, tv: 0, la: 0, lt: 0, k: 0.04 + i * 0.01, c: 0.2, heavy: true });
  });

  var running = false, idle = 0;
  function setRot(el, deg) { el.style.transform = deg ? "rotate(" + deg.toFixed(2) + "deg)" : ""; }
  function physics() {
    var dx = x - lastX; lastX = x;
    // Çok büyük sıçramalar (bağlantıyla atlama) sallamasın; yalnızca gerçek kaydırma hızı etki etsin
    var force = Math.abs(dx) > 160 ? 0 : Math.max(-30, Math.min(30, dx));
    var energy = Math.abs(force);
    for (var i = 0; i < swings.length; i++) {
      var s = swings[i];
      s.v += -s.k * s.a - s.c * s.v + force * (s.heavy ? 0.004 : 0.012);
      s.a += s.v;
      if (s.a > 5) { s.a = 5; s.v = 0; } else if (s.a < -5) { s.a = -5; s.v = 0; }
      if (s.tag) {
        // etiket askıya göre biraz daha serbest, ama o da çabuk durulur
        s.tv += -0.06 * s.t - 0.26 * s.tv + force * 0.014 - s.v * 0.3;
        s.t += s.tv;
        if (s.t > 10) { s.t = 10; s.tv = 0; } else if (s.t < -10) { s.t = -10; s.tv = 0; }
        energy += Math.abs(s.tv) + Math.abs(s.t) * 0.05;
      }
      energy += Math.abs(s.v) + Math.abs(s.a) * 0.05;
      // Yalnızca ekranda görünenleri çiz
      var on = s.cx === undefined || Math.abs(s.cx - x - vw / 2) < vw / 2 + s.w;
      var a = on ? s.a : 0, t = on ? s.t : 0;
      if (Math.abs(a - s.la) > 0.01) { s.la = a; setRot(s.el, Math.abs(a) < 0.01 ? 0 : a); }
      if (s.tag && Math.abs(t - s.lt) > 0.02) { s.lt = t; setRot(s.tag, Math.abs(t) < 0.02 ? 0 : t); }
    }
    idle = energy < 0.05 ? idle + 1 : 0;
    if (idle > 4) {
      running = false;
      swings.forEach(function (s) { s.a = s.v = s.t = s.tv = s.la = s.lt = 0; setRot(s.el, 0); if (s.tag) setRot(s.tag, 0); });
      return;
    }
    requestAnimationFrame(physics);
  }
  function kick() {
    if (reduce.matches || running) return;
    running = true; idle = 0; lastX = x;
    requestAnimationFrame(physics);
  }

  var ticking = false;
  // Sabit üst şeridin üzerindeki tekerlek hareketi de sayfayı kaydırsın
  top.addEventListener("wheel", function (e) { e.preventDefault(); sc.scrollBy({ top: e.deltaY || e.deltaX, behavior: "instant" }); }, { passive: false });
  sc.focus({ preventScroll: true });   // klavyeyle (boşluk, Page Down) kaydırma hemen çalışsın
  sc.addEventListener("scroll", function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; render(); kick(); });
  }, { passive: true });

  // Telefonda adres çubuğu açılıp kapanınca yalnızca yükseklik değişir; o zaman yeniden ölçme
  // (yoksa askılığın boyu değişir ve sayfa zıplar). Genişlik değişirse ölç.
  var rt;
  win.addEventListener("resize", function () {
    if (win.innerWidth === vw && "ontouchstart" in win) return;
    clearTimeout(rt); rt = setTimeout(measure, 120);
  });
  win.addEventListener("load", function () { measure(); if (location.hash) goHash(false); });
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(measure);
  measure();

  // Açılış anı: askılar yeni asılmış gibi bir kez salınır
  if (!reduce.matches) {
    swings.forEach(function (s, i) {
      s.a = (i % 2 ? -1 : 1) * (s.heavy ? 0.8 : 2.4 + (i % 3) * 0.4);
      if (s.tag) s.t = (i % 2 ? 1 : -1) * 5;
    });
    kick();
  }
  if (location.hash) setTimeout(function () { goHash(false); }, 60);
  win.addEventListener("hashchange", function () { goHash(true); });

  /* ---------- 4. Büyük görsel ---------- */
  var lb = doc.getElementById("lb");
  if (!lb || typeof lb.showModal !== "function") return;
  var lbImg = lb.querySelector(".lb-img"), lbNo = lb.querySelector(".lb-no"), lbD = lb.querySelector(".lb-d"),
      lbAsk = lb.querySelector(".lb-ask"), lbCopy = lb.querySelector(".lb-copy"), lbCopyT = lb.querySelector(".lb-copy-t"),
      lbMsg = lb.querySelector(".lb-msg"), copyT, lbPost = lb.querySelector(".lb-post"), lbCount = lb.querySelector(".lb-count"),
      dots = lb.querySelector(".lb-dots"), dotBtns = [].slice.call(lb.querySelectorAll("[data-slide]")),
      cur = 0, slide = 0, opener = null;
  var items = hangs.map(function (h) {
    var img = h.querySelector("img"), ask = h.querySelector(".tag-ask");
    var srcs = [h.getAttribute("data-big")];
    if (h.getAttribute("data-second")) srcs.push(h.getAttribute("data-second"));
    return {
      id: h.id, no: h.getAttribute("data-no"), alt: img.alt, srcs: srcs,
      post: "https://www.instagram.com/p/" + h.getAttribute("data-post") + "/",
      msg: ask.getAttribute("data-msg"), href: ask.href
    };
  });
  function showSlide(k) {
    var it = items[cur];
    slide = Math.max(0, Math.min(it.srcs.length - 1, k));
    // Yeni fotoğraf yüklenene kadar eskisi görünmesin
    var src = it.srcs[slide];
    if (lbImg.getAttribute("src") !== src) {
      lbImg.classList.add("is-loading");
      lbImg.src = src;
      if (lbImg.complete && lbImg.naturalWidth) lbImg.classList.remove("is-loading");
    }
    lbImg.alt = it.alt + (it.srcs.length > 1 ? " (" + (slide + 1) + ". kare)" : "");
    dotBtns.forEach(function (b, i) { b.setAttribute("aria-current", i === slide ? "true" : "false"); });
  }
  function show(i) {
    cur = (i + items.length) % items.length;
    var it = items[cur];
    dots.hidden = it.srcs.length < 2;
    showSlide(0);
    lbNo.textContent = it.no; lbD.textContent = it.alt;
    lbAsk.setAttribute("data-msg", it.msg); lbAsk.setAttribute("data-id", it.id); lbAsk.href = it.href;
    lbMsg.hidden = true; clearTimeout(copyT); lbCopyT.textContent = "Mesajı kopyala";
    lbPost.href = it.post;
    lbCount.textContent = it.no + " / " + items.length;
    lb.setAttribute("aria-label", "Fotoğraf " + it.no + ": " + it.alt);
    // komşu görseli önceden yükle
    new Image().src = items[(cur + 1) % items.length].srcs[0];
    if (it.srcs[1]) new Image().src = it.srcs[1];
  }
  doc.querySelectorAll("[data-open]").forEach(function (b) {
    b.addEventListener("click", function () {
      opener = b; show(+b.getAttribute("data-open"));
      lb.showModal(); sc.style.overflow = "hidden"; render();
    });
  });
  // Tek satış kanalı Instagram DM: mesajı (ürün numarası + bağlantı) elle de kopyalanabilsin.
  if (WHATSAPP) lbCopy.hidden = true;
  lbCopy.addEventListener("click", function () {
    var text = askText(lbAsk);
    clearTimeout(copyT);
    copyText(text).then(function () {
      lbMsg.hidden = true;
      lbCopyT.textContent = "Kopyalandı. Instagram’da yapıştırın";
      copyT = setTimeout(function () { lbCopyT.textContent = "Mesajı kopyala"; }, 3500);
    }, function () {
      // Kopyalama tamamen engellendiyse metni gösterip seçili bırak: basılı tutup kopyalanabilir.
      lbMsg.textContent = text; lbMsg.hidden = false;
      var r = doc.createRange(), sel = win.getSelection();
      r.selectNodeContents(lbMsg); sel.removeAllRanges(); sel.addRange(r);
      lbCopyT.textContent = "Seçili metni kopyalayın";
    });
  });
  function imgReady() { lbImg.classList.remove("is-loading"); }
  lbImg.addEventListener("load", imgReady);
  lbImg.addEventListener("error", imgReady);
  dotBtns.forEach(function (b) { b.addEventListener("click", function () { showSlide(+b.getAttribute("data-slide")); }); });
  lb.querySelector(".lb-prev").addEventListener("click", function () { show(cur - 1); });
  lb.querySelector(".lb-next").addEventListener("click", function () { show(cur + 1); });
  lb.querySelector(".lb-close").addEventListener("click", function () { lb.close(); });
  lb.addEventListener("click", function (e) { if (e.target === lb || e.target.classList.contains("lb-fig")) lb.close(); });
  lb.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight") { e.preventDefault(); show(cur + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); show(cur - 1); }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); showSlide(slide === 0 ? 1 : 0); }
  });
  lb.addEventListener("close", function () {
    sc.style.overflow = "";
    setTimeout(render, 0);
    // Kapanınca askı, son bakılan parçaya gelsin
    var el = doc.getElementById(items[cur].id);
    if (el) centerOn(el, false);
    if (opener) {
      var b = el ? el.querySelector(".photo") : opener;
      b.focus({ preventScroll: true });
    }
  });
  var sx = null;
  lb.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", function (e) {
    if (sx === null) return;
    var dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1));
    sx = null;
  });

  /* ---------- 6. Tümünü gör (ızgara) ---------- */
  // Askıdaki parçalar mevsim mevsim tek bakışta; birine dokununca büyük görsel açılır.
  var gv = doc.getElementById("gv"), gvOpen = doc.querySelector("[data-grid-open]");
  if (gv && gvOpen && typeof gv.showModal === "function") {
    var gvBody = gv.querySelector(".gv-body"), gvBuilt = false, gvBack = null;
    // Parçalar mevsim tabelasının ardından asılı: her parçanın mevsimi, ondan önceki ilk tabeladır.
    var boardOf = function (h) {
      var el = h.previousElementSibling;
      while (el && !el.classList.contains("season")) el = el.previousElementSibling;
      return el;
    };
    var build = function () {
      boards.forEach(function (b) {
        var key = b.getAttribute("data-season"), sec = doc.createElement("section"), ul = doc.createElement("ul");
        sec.className = "gv-sec"; sec.setAttribute("data-season", key);
        sec.innerHTML = "<h3 class=\"gv-sh\">" + (icons[key] || "") + "<span>" + NAME[key] + "</span></h3>";
        ul.className = "gv-list";
        hangs.filter(function (h) { return boardOf(h) === b; }).forEach(function (h) {
          var i = hangs.indexOf(h), it = items[i], li = doc.createElement("li"), btn = doc.createElement("button");
          var pic = h.querySelector("picture").cloneNode(true), img = pic.querySelector("img");
          pic.querySelectorAll("source, img").forEach(function (el) { el.setAttribute("sizes", "(min-width: 900px) 220px, 45vw"); });
          img.removeAttribute("fetchpriority"); img.setAttribute("loading", "lazy"); img.alt = "";
          btn.type = "button"; btn.className = "gv-item"; btn.setAttribute("data-gv", i);
          btn.setAttribute("aria-label", it.no + " numaralı fotoğrafı büyüt: " + it.alt);
          btn.appendChild(pic);
          btn.insertAdjacentHTML("beforeend", "<span class=\"gv-cap\"><span class=\"gv-no\" aria-hidden=\"true\">" + it.no + "</span><span class=\"gv-d\" aria-hidden=\"true\"></span></span>");
          btn.querySelector(".gv-d").textContent = it.alt;
          li.appendChild(btn); ul.appendChild(li);
        });
        sec.appendChild(ul); gvBody.appendChild(sec);
      });
      gvBuilt = true;
    };
    gvOpen.hidden = false;
    gvOpen.addEventListener("click", function () {
      if (!gvBuilt) build();
      gvBack = gvOpen;
      gv.showModal(); sc.style.overflow = "hidden";
    });
    gv.querySelector(".gv-close").addEventListener("click", function () { gv.close(); });
    gv.addEventListener("click", function (e) {
      if (e.target === gv) { gv.close(); return; }
      var b = e.target.closest("[data-gv]");
      if (!b) return;
      var i = +b.getAttribute("data-gv");
      gvBack = null; gv.close();
      opener = hangs[i].querySelector(".photo"); show(i);
      lb.showModal(); sc.style.overflow = "hidden"; render();
    });
    gv.addEventListener("close", function () {
      if (!lb.open) sc.style.overflow = "";
      if (gvBack) gvBack.focus({ preventScroll: true });
    });
  }
})();
