/* VÉLORK Coffee — site mantığı: ürünler, sipariş listesi (WhatsApp), kahve asistanı, demleme rehberi, formlar */
(function () {
  'use strict';
  var C = window.VELORK_CONFIG || {};
  var CATS = window.VELORK_CATEGORIES;
  var WA = C.whatsapp || '905458830657';

  var state = { products: [], settings: {}, filter: 'all', opts: {}, cart: [], quizEquip: '' };

  // ---------- yardımcılar ----------
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function safeImg(u) {
    u = String(u || '').trim();
    if (!u) return '';
    if (/^(https:\/\/|http:\/\/localhost[:\/])/i.test(u)) return u;
    if (/^\/?img\//.test(u)) return u.charAt(0) === '/' ? u : '/' + u;
    return '';
  }
  function money(n) { return Number(n).toLocaleString('tr-TR') + ' TL'; }
  function icons() { if (window.lucide) window.lucide.createIcons(); }
  function catLabel(k) { var c = CATS.filter(function (x) { return x.key === k; })[0]; return c ? c.label : k; }
  function showPrices() { return state.settings.showPrices === true; }
  function waLink(msg) { return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg); }
  function openWA(msg) { window.open(waLink(msg), '_blank', 'noopener,noreferrer'); }

  var toastTimer;
  function toast(msg) {
    var box = $('toast-container');
    box.innerHTML = '<div class="toast-enter bg-forest text-cream px-5 py-3 rounded-full shadow-2xl border border-gold/40 flex items-center gap-2.5 text-xs sm:text-sm font-medium"><span class="w-2 h-2 rounded-full bg-gold"></span><span>' + esc(msg) + '</span></div>';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { box.innerHTML = ''; }, 2800);
  }

  // ---------- filtreler ----------
  var GROUPS = { kahve: ['espresso', 'filtre', 'turk', 'set'], sicak: ['cikolata', 'salep'], bitki: ['bitki'] };
  function matches(p, f) {
    if (f === 'all') return true;
    if (GROUPS[f]) return GROUPS[f].indexOf(p.category) > -1;
    return p.category === f;
  }
  function renderFilters() {
    var present = {};
    state.products.forEach(function (p) { present[p.category] = true; });
    var items = [{ key: 'all', label: 'Tümü (' + state.products.length + ')' }];
    CATS.forEach(function (c) { if (present[c.key]) items.push({ key: c.key, label: c.label }); });
    $('category-filters').innerHTML = items.map(function (it) {
      var on = state.filter === it.key;
      return '<button type="button" data-filter="' + it.key + '" aria-pressed="' + on + '" class="filter-btn px-5 py-2 rounded-full text-xs font-semibold tracking-wide border transition ' +
        (on ? 'bg-forest text-cream border-forest' : 'bg-cream text-forest border-forest/15 hover:border-forest') + '">' + esc(it.label) + '</button>';
    }).join('');
  }
  function setFilter(f) { state.filter = f; renderFilters(); renderProducts(); }

  // ---------- ürün kartları ----------
  function optsFor(p) {
    if (!state.opts[p.id]) state.opts[p.id] = { w: 0, g: 0 };
    var o = state.opts[p.id];
    if (o.w >= p.weights.length) o.w = 0;
    if (o.g >= p.grinds.length) o.g = 0;
    return o;
  }
  function priceHtml(w) {
    if (showPrices() && w && w.price != null) return '<span class="font-serif text-2xl font-bold text-forest">' + money(w.price) + '</span>';
    return '<span class="text-xs font-semibold text-gold-dark leading-tight inline-block max-w-[7rem]">Fiyat için WhatsApp’tan yazın</span>';
  }
  function artHtml(p) {
    var src = safeImg(p.image);
    if (src) {
      return '<img src="' + esc(src) + '" alt="' + esc(p.name) + '" loading="lazy" decoding="async" width="900" height="720" class="w-full h-full object-cover transition duration-700 group-hover:scale-105" style="object-position:' + esc(/^[\d.%\s]+$/.test(p.imagePos || '') ? p.imagePos : '50% 50%') + '">';
    }
    return '<div class="w-full h-full bg-gradient-to-br from-forest to-forest-dark flex flex-col items-center justify-center text-cream relative">' +
      '<div class="absolute inset-0 opacity-15" style="background-image:radial-gradient(#C5A059 1px,transparent 1px);background-size:16px 16px"></div>' +
      '<span class="velork-logo-text text-3xl font-bold tracking-[0.16em] relative">VÉLORK</span>' +
      '<span class="text-[10px] tracking-[0.42em] text-gold-light uppercase mt-1 relative">' + esc(catLabel(p.category)) + '</span></div>';
  }
  function renderProducts() {
    var grid = $('products-grid');
    var list = state.products.filter(function (p) { return matches(p, state.filter); });
    if (!list.length) {
      grid.innerHTML = '<p class="col-span-full text-center text-sm text-espresso/70 py-10">Bu kategoride şu an ürün yok. Ürün sormak için <a class="underline" href="https://wa.me/' + WA + '" target="_blank" rel="noopener noreferrer">WhatsApp’tan yazın</a>.</p>';
      return;
    }
    grid.innerHTML = list.map(function (p) {
      var o = optsFor(p);
      var w = p.weights[o.w];
      var dots = '';
      if (p.roastLevel > 0) {
        for (var i = 0; i < 5; i++) dots += '<span class="w-2 h-2 rounded-full ' + (i < p.roastLevel ? 'bg-espresso' : 'bg-espresso/20') + '"></span>';
      }
      var wBtns = p.weights.map(function (x, i) {
        return '<button type="button" data-opt="w" data-pid="' + esc(p.id) + '" data-i="' + i + '" aria-pressed="' + (o.w === i) + '" class="option-pill ' + (o.w === i ? 'active' : '') + ' px-3.5 py-2 rounded-xl border border-forest/20 text-xs font-semibold transition hover:border-forest">' + esc(x.label) + '</button>';
      }).join('');
      var gBtns = p.grinds.map(function (x, i) {
        return '<button type="button" data-opt="g" data-pid="' + esc(p.id) + '" data-i="' + i + '" aria-pressed="' + (o.g === i) + '" class="option-pill ' + (o.g === i ? 'active' : '') + ' px-3 py-1.5 rounded-xl border border-forest/20 text-xs font-medium transition hover:border-forest">' + esc(x) + '</button>';
      }).join('');
      var action = p.inStock
        ? '<button type="button" data-add="' + esc(p.id) + '" class="w-full py-3.5 px-6 rounded-xl bg-forest text-cream hover:bg-forest-light active:scale-[0.99] transition font-semibold text-sm flex items-center justify-center gap-2 shadow-sm"><i data-lucide="shopping-bag" class="w-4 h-4 text-gold-light"></i><span>Listeye Ekle' + (showPrices() && w && w.price != null ? ' — ' + money(w.price) : '') + '</span></button>'
        : '<a href="' + waLink('Merhaba, ' + p.name + ' ürününün stok durumunu öğrenmek istiyorum.') + '" target="_blank" rel="noopener noreferrer" class="w-full py-3.5 px-6 rounded-xl bg-cream-dark text-forest font-semibold text-sm flex items-center justify-center gap-2">Şu an stokta yok — WhatsApp’tan sorun</a>';
      return '<article class="group bg-cream rounded-3xl border border-forest/10 overflow-hidden shadow-card hover:shadow-luxury transition-all duration-300 flex flex-col">' +
        '<div class="relative aspect-[5/4] overflow-hidden bg-forest">' + artHtml(p) +
        (p.series ? '<span class="absolute top-4 left-4 px-3 py-1 rounded-full bg-forest/90 text-gold-light text-[11px] font-semibold tracking-wider uppercase">' + esc(p.series) + '</span>' : '') +
        '</div>' +
        '<div class="p-6 sm:p-7 flex-1 flex flex-col justify-between gap-6">' +
        '<div>' +
        '<div class="flex items-start justify-between gap-4"><div>' +
        '<h3 class="font-serif text-2xl font-bold text-forest leading-snug">' + esc(p.name) + '</h3>' +
        (p.subtitle ? '<p class="text-xs font-medium text-gold-dark uppercase tracking-wider mt-0.5">' + esc(p.subtitle) + '</p>' : '') +
        '</div>' + (showPrices() ? '<div class="text-right shrink-0">' + priceHtml(w) + '</div>' : '') + '</div>' +
        (p.description ? '<p class="text-sm text-espresso/80 mt-3 leading-relaxed">' + esc(p.description) + '</p>' : '') +
        ((p.notes.length || dots) ? '<div class="mt-4 pt-4 border-t border-forest/10 flex flex-wrap items-center justify-between gap-3">' +
          '<div class="flex flex-wrap gap-1.5">' + p.notes.map(function (n) { return '<span class="px-2.5 py-1 rounded-lg bg-cream-light border border-forest/10 text-[11px] font-medium text-forest">' + esc(n) + '</span>'; }).join('') + '</div>' +
          (dots ? '<div class="flex items-center gap-2 text-[11px] text-espresso/75"><span>' + esc(p.roastLabel) + '</span><div class="flex gap-1">' + dots + '</div></div>' : '') +
          '</div>' : '') +
        '</div>' +
        '<div class="space-y-4">' +
        '<div><span class="block text-[11px] font-bold uppercase tracking-wider text-espresso/70 mb-2">Gramaj</span><div class="flex flex-wrap gap-2">' + wBtns + '</div></div>' +
        (p.grinds.length ? '<div><span class="block text-[11px] font-bold uppercase tracking-wider text-espresso/70 mb-2">Öğütme tercihi</span><div class="flex flex-wrap gap-2">' + gBtns + '</div></div>' : '') +
        (showPrices() ? '' : '<p class="text-xs font-semibold text-gold-dark flex items-center gap-1.5"><i data-lucide="message-circle" class="w-3.5 h-3.5"></i>Fiyat için WhatsApp\u2019tan yazın</p>') +
        action + '</div></div></article>';
    }).join('');
    icons();
  }

  // ---------- sipariş listesi ----------
  function loadCart() { try { state.cart = JSON.parse(localStorage.getItem('velork_cart_v2') || '[]'); } catch (e) { state.cart = []; } if (!Array.isArray(state.cart)) state.cart = []; }
  function saveCart() { try { localStorage.setItem('velork_cart_v2', JSON.stringify(state.cart)); } catch (e) {} }
  function findProduct(id) { return state.products.filter(function (p) { return p.id === id; })[0]; }
  function priceOf(item) {
    var p = findProduct(item.pid);
    if (!p) return null;
    var w = p.weights.filter(function (x) { return x.label === item.weight; })[0];
    return w && w.price != null ? Number(w.price) : null;
  }
  function addToCart(pid, wi, gi) {
    var p = findProduct(pid);
    if (!p || !p.inStock) return;
    var o = optsFor(p);
    var w = p.weights[wi != null ? wi : o.w];
    if (!w) return;
    var grind = p.grinds.length ? p.grinds[gi != null ? gi : o.g] : '';
    var key = [p.id, w.label, grind].join('|');
    var ex = state.cart.filter(function (i) { return i.key === key; })[0];
    if (ex) ex.qty += 1; else state.cart.push({ key: key, pid: p.id, name: p.name, weight: w.label, grind: grind, qty: 1 });
    saveCart(); renderCart(); toast('“' + p.name + '” listeye eklendi.');
  }
  function renderCart() {
    var total = state.cart.reduce(function (s, i) { return s + i.qty; }, 0);
    $('cart-badge').textContent = total;
    var box = $('cart-items-container'), foot = $('cart-footer');
    var sp = showPrices();
    var shipBar = $('shipping-bar');

    if (!state.cart.length) {
      foot.classList.add('hidden'); shipBar.classList.add('hidden');
      box.innerHTML = '<div class="h-full flex flex-col items-center justify-center text-center py-12 px-4"><div class="w-16 h-16 rounded-full bg-forest/5 text-forest/40 flex items-center justify-center mb-4"><i data-lucide="coffee" class="w-8 h-8"></i></div>' +
        '<h3 class="font-serif text-xl font-bold text-forest">Listeniz boş</h3><p class="text-xs text-espresso/70 mt-1.5 max-w-xs leading-relaxed">Beğendiğiniz ürünleri listeye ekleyin, tek mesajla WhatsApp’ta bize gönderin.</p>' +
        '<button type="button" data-close-cart class="mt-6 px-6 py-2.5 rounded-full bg-forest text-cream text-xs font-semibold">Ürünlere göz at</button></div>';
      icons(); return;
    }
    foot.classList.remove('hidden');
    var subtotal = 0, missing = false;
    box.innerHTML = state.cart.map(function (i) {
      var pr = priceOf(i);
      if (pr == null) missing = true; else subtotal += pr * i.qty;
      return '<div class="bg-white p-4 rounded-2xl border border-forest/10 flex items-start justify-between gap-3"><div class="space-y-1 min-w-0">' +
        '<h4 class="font-serif text-base font-bold text-forest leading-tight">' + esc(i.name) + '</h4>' +
        '<div class="flex flex-wrap gap-1.5 text-[11px] text-espresso/75"><span class="px-2 py-0.5 rounded bg-cream font-medium">' + esc(i.weight) + '</span>' + (i.grind ? '<span class="px-2 py-0.5 rounded bg-cream">' + esc(i.grind) + '</span>' : '') + '</div>' +
        (sp ? '<p class="text-sm font-bold text-forest pt-1">' + (pr != null ? money(pr * i.qty) : 'Fiyat sorunuz') + '</p>' : '') + '</div>' +
        '<div class="flex flex-col items-end gap-3 shrink-0"><button type="button" data-cart-del="' + esc(i.key) + '" aria-label="Listeden çıkar" class="text-espresso/40 hover:text-iznik-red transition"><i data-lucide="trash-2" class="w-4 h-4"></i></button>' +
        '<div class="inline-flex items-center border border-forest/20 rounded-lg overflow-hidden bg-cream-light"><button type="button" data-cart-qty="-1" data-key="' + esc(i.key) + '" aria-label="Azalt" class="px-2.5 py-1 text-xs font-bold text-forest hover:bg-forest hover:text-cream transition">−</button><span class="px-2.5 py-1 text-xs font-bold text-forest">' + i.qty + '</span><button type="button" data-cart-qty="1" data-key="' + esc(i.key) + '" aria-label="Artır" class="px-2.5 py-1 text-xs font-bold text-forest hover:bg-forest hover:text-cream transition">+</button></div></div></div>';
    }).join('');

    $('price-summary').classList.toggle('hidden', !sp);
    $('no-price-note').classList.toggle('hidden', sp);
    shipBar.classList.toggle('hidden', !sp);
    if (sp) {
      var thr = Number(state.settings.freeShippingThreshold) || 0, fee = Number(state.settings.shippingFee) || 0;
      var ship = thr && subtotal >= thr ? 0 : fee;
      $('cart-subtotal').textContent = money(subtotal);
      $('cart-shipping').textContent = ship === 0 ? 'Ücretsiz' : money(ship);
      $('cart-total').textContent = money(subtotal + ship);
      $('price-note').textContent = missing ? 'Fiyatı belirtilmeyen ürünler toplama dahil değildir; fiyatı WhatsApp’ta teyit edilir.' : 'Nihai tutar ve kargo WhatsApp’ta teyit edilir.';
      if (thr) {
        var pct = Math.min(100, Math.round(subtotal / thr * 100));
        $('shipping-progress-bar').style.width = pct + '%';
        $('shipping-percent').textContent = '%' + pct;
        $('shipping-status-text').textContent = subtotal >= thr ? 'Ücretsiz kargo kazandınız.' : 'Ücretsiz kargo için ' + money(thr - subtotal) + ' daha ekleyin';
      } else { shipBar.classList.add('hidden'); }
    }
    icons();
  }
  function changeQty(key, d) {
    var i = state.cart.findIndex(function (x) { return x.key === key; });
    if (i < 0) return;
    state.cart[i].qty += d;
    if (state.cart[i].qty <= 0) state.cart.splice(i, 1);
    saveCart(); renderCart();
  }
  function checkout() {
    if (!state.cart.length) return;
    var name = $('customer-name').value.trim(), addr = $('customer-address').value.trim();
    var sp = showPrices(), subtotal = 0, missing = false;
    var m = 'Merhaba VÉLORK Coffee, web siteniz üzerinden sipariş vermek istiyorum:\n\n';
    state.cart.forEach(function (i, n) {
      var pr = priceOf(i);
      m += (n + 1) + '. ' + i.name + '\n   Gramaj: ' + i.weight + '\n' + (i.grind ? '   Öğütme: ' + i.grind + '\n' : '') + '   Adet: ' + i.qty;
      if (sp && pr != null) { m += ' x ' + money(pr) + ' = ' + money(pr * i.qty); subtotal += pr * i.qty; } else if (sp) { missing = true; }
      m += '\n\n';
    });
    if (sp && subtotal) m += 'Ara toplam: ' + money(subtotal) + (missing ? ' (fiyatı belirtilmeyenler hariç)' : '') + '\n\n';
    else m += 'Fiyat ve stok bilgisini rica ederim.\n\n';
    if (name || addr) { m += 'Teslimat bilgileri:\n'; if (name) m += '• Ad Soyad: ' + name + '\n'; if (addr) m += '• Adres: ' + addr + '\n'; }
    else m += 'Teslimat bilgilerimi buradan paylaşacağım.';
    openWA(m);
  }
  var lastFocus;
  function openCart() {
    var ov = $('cart-overlay'), dr = $('cart-drawer');
    lastFocus = document.activeElement;
    ov.classList.remove('hidden'); dr.classList.remove('invisible'); dr.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(function () { ov.classList.remove('opacity-0'); dr.classList.remove('translate-x-full'); });
    document.body.style.overflow = 'hidden';
    $('close-cart-btn').focus();
  }
  function closeCart() {
    var ov = $('cart-overlay'), dr = $('cart-drawer');
    ov.classList.add('opacity-0'); dr.classList.add('translate-x-full'); dr.setAttribute('aria-hidden', 'true');
    setTimeout(function () { ov.classList.add('hidden'); dr.classList.add('invisible'); }, 300);
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  // ---------- kahve asistanı ----------
  var REASONS = {
    espresso: 'Bitter çikolata ve fındık notaları, yoğun kremasıyla espresso ve moka pot için ideal.',
    filtre: 'Karamel ve kırmızı meyve notalarının dengeli asiditeyle buluştuğu, gün boyu keyifli bir filtre kahve.',
    turk: 'Bol köpüklü, kadifemsi gövdeli ve kakao-kakule esintili geleneksel keyif arayanlar için.',
    set: 'Farklı demleme yöntemlerini bir arada denemek isteyenler için üç kahve tek pakette.'
  };
  function quizFinish(taste) {
    var cat;
    if (state.quizEquip === 'all') cat = 'set';
    else if (state.quizEquip === 'turk' || taste === 'traditional') cat = 'turk';
    else if (state.quizEquip === 'filtre' || taste === 'balanced') cat = 'filtre';
    else cat = 'espresso';
    var p = state.products.filter(function (x) { return x.category === cat && x.inStock; })[0];
    var note = '';
    if (!p && cat === 'set') { cat = 'espresso'; p = state.products.filter(function (x) { return x.category === 'espresso' && x.inStock; })[0]; note = ' Hepsini denemek için ürünleri tek tek listenize ekleyebilirsiniz.'; }
    $('quiz-step-2').classList.add('hidden');
    var r = $('quiz-result'); r.classList.remove('hidden');
    if (!p) { r.innerHTML = '<p class="text-cream/85 text-sm">Şu an bu seçime uygun bir ürün yok. <a class="underline text-gold-light" href="https://wa.me/' + WA + '" target="_blank" rel="noopener noreferrer">WhatsApp’tan sorabilirsiniz</a>. <button type="button" data-quiz-reset class="underline ml-2">Yeniden başla</button></p>'; return; }
    r.innerHTML = '<div class="text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-6"><div class="space-y-3">' +
      '<span class="inline-block px-3 py-1 rounded-full bg-gold text-forest-dark text-xs font-bold uppercase tracking-wider">Sizin için seçilen</span>' +
      '<h3 class="font-serif text-2xl sm:text-3xl font-bold text-white">' + esc(p.name) + '</h3>' +
      '<p class="text-sm text-cream/85 leading-relaxed max-w-xl">' + esc(REASONS[cat] || p.description) + esc(note) + '</p>' +
      '<div class="flex flex-wrap justify-center sm:justify-start gap-2 pt-1">' + p.notes.map(function (n) { return '<span class="px-3 py-1 rounded-full bg-white/10 text-gold-light text-xs">' + esc(n) + '</span>'; }).join('') + '</div></div>' +
      '<div class="shrink-0 flex flex-col gap-2.5 w-full sm:w-auto"><button type="button" data-quiz-add="' + esc(p.id) + '" class="px-6 py-3.5 rounded-xl bg-gold text-forest-dark font-bold text-sm hover:bg-gold-light transition flex items-center justify-center gap-2"><i data-lucide="shopping-bag" class="w-4 h-4"></i><span>Listeye ekle</span></button>' +
      '<button type="button" data-quiz-reset class="text-xs text-cream/70 hover:text-white underline py-1">Testi yeniden çöz</button></div></div>';
    icons();
  }
  function quizReset() {
    $('quiz-step-2').classList.add('hidden'); $('quiz-result').classList.add('hidden'); $('quiz-step-1').classList.remove('hidden');
  }

  // ---------- demleme rehberi ----------
  var BREW = {
    espresso: { title: 'Espresso & Moka Pot', subtitle: 'Yoğun krema ve dengeli bir fincan için genel öneriler',
      metrics: [['scale', 'Kahve / çıktı', '18 g kahve → 36 ml'], ['thermometer', 'Su sıcaklığı', '92–94 °C'], ['timer', 'Akış süresi', '27–30 saniye']],
      steps: ['Portafiltrenizi önceden ısıtın ve kuru olduğundan emin olun.', '18 g kahveyi portafiltreye eşit dağıtın ve düz bir açıyla tamp yapın.', 'Akış başladığında ilk damlaların 6–8. saniyede kremayla gelmesini gözleyin.', 'Moka pot kullanıyorsanız alt hazneye sıcak su koyun, kısık ateşte taşmadan ocaktan alın.'] },
    filtre: { title: 'Filtre Kahve (V60 & Makine)', subtitle: 'Aromaları berrak şekilde ortaya çıkarmak için',
      metrics: [['scale', 'Kahve / su', '15 g / 250 ml (1:16)'], ['thermometer', 'Su sıcaklığı', '91–93 °C'], ['timer', 'Süre', '2 dk 30 sn']],
      steps: ['Kağıt filtreyi sıcak suyla ıslatın; hem kağıt tadı gider hem ekipman ısınır.', 'Orta öğütülmüş kahvenin üzerine 45 ml su dökün, 30 saniye bekleyin (blooming).', 'Kalan suyu merkezden dışa dairesel hareketlerle iki aşamada ekleyin.', 'Makinede her fincan (180 ml) için yaklaşık 11 g (1 dolu yemek kaşığı) kullanın.'] },
    turk: { title: 'Geleneksel Türk Kahvesi', subtitle: 'Bol köpüklü, kadifemsi bir fincan ritüeli',
      metrics: [['scale', 'Kahve / su', '1 fincan su / 2 çay kaşığı'], ['thermometer', 'Su', 'Soğuk içme suyu'], ['timer', 'Pişirme', 'Kısık ateşte ~2 dk']],
      steps: ['Cezveye her fincan için bir fincan soğuk su ve 2 tepeleme çay kaşığı kahve ekleyin.', 'Ocağa koymadan önce kahve ve suyu (şeker istenirse) iyice karıştırın.', 'Kısık ateşte karıştırmadan yavaşça kabarmasını bekleyin.', 'Köpüğü fincanlara paylaştırın, kalan kahveyi bir kez daha ısıtıp fincanın kenarından yavaşça dökün.'] }
  };
  function brewTab(k) {
    document.querySelectorAll('.brew-tab-btn').forEach(function (b) {
      var on = b.dataset.brew === k;
      b.setAttribute('aria-selected', on);
      b.classList.toggle('bg-forest', on); b.classList.toggle('text-cream', on);
      b.classList.toggle('bg-cream', !on); b.classList.toggle('text-forest', !on);
      b.classList.toggle('border', !on); b.classList.toggle('border-forest/15', !on);
    });
    var d = BREW[k];
    $('brew-tab-content').innerHTML = '<div class="space-y-8"><div class="border-b border-forest/10 pb-5"><h3 class="font-serif text-2xl sm:text-3xl font-bold text-forest">' + d.title + '</h3><p class="text-sm text-espresso/75 mt-1">' + d.subtitle + '</p></div>' +
      '<div class="grid grid-cols-1 sm:grid-cols-3 gap-4">' + d.metrics.map(function (m) {
        return '<div class="bg-cream-light p-4 rounded-2xl border border-forest/10 flex items-center gap-3.5"><div class="w-10 h-10 rounded-xl bg-forest text-gold-light flex items-center justify-center shrink-0"><i data-lucide="' + m[0] + '" class="w-5 h-5"></i></div><div><p class="text-[11px] text-espresso/60 font-semibold">' + m[1] + '</p><p class="text-sm font-bold text-forest mt-0.5">' + m[2] + '</p></div></div>';
      }).join('') + '</div><div class="space-y-3"><h4 class="text-xs font-bold text-gold-dark">Adım adım</h4><ol class="space-y-3">' + d.steps.map(function (s, i) {
        return '<li class="flex items-start gap-3 text-sm text-espresso/85 leading-relaxed"><span class="w-6 h-6 rounded-full bg-forest text-cream text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">' + (i + 1) + '</span><span>' + s + '</span></li>';
      }).join('') + '</ol></div></div>';
    icons();
  }

  // ---------- formlar ----------
  function b2b(e) {
    e.preventDefault();
    var err = $('b2b-error');
    var name = $('b2b-name').value.trim(), company = $('b2b-company').value.trim(), phone = $('b2b-phone').value.trim();
    err.classList.add('hidden');
    if (!name || !company || !phone) { err.textContent = 'Lütfen ad soyad, işletme adı ve telefon alanlarını doldurun.'; err.classList.remove('hidden'); return; }
    if (phone.replace(/\D/g, '').length < 10) { err.textContent = 'Telefon numarası eksik görünüyor.'; err.classList.remove('hidden'); return; }
    if (!$('b2b-kvkk').checked) { err.textContent = 'Devam etmek için Aydınlatma Metni’ni okuduğunuzu onaylayın.'; err.classList.remove('hidden'); return; }
    var notes = $('b2b-notes').value.trim();
    var m = 'Merhaba VÉLORK Coffee, işletmemiz için toptan fiyat teklifi almak istiyoruz:\n\n• Yetkili: ' + name + '\n• İşletme: ' + company + '\n• Telefon: ' + phone + '\n• Tahmini tüketim: ' + $('b2b-volume').value + (notes ? '\n• Not: ' + notes : '');
    openWA(m);
  }
  function newsletter(e) {
    e.preventDefault();
    var msg = $('newsletter-msg'), em = $('newsletter-email').value.trim();
    function say(t, ok) { msg.textContent = t; msg.className = 'text-[11px] ' + (ok ? 'text-gold-light' : 'text-red-300'); }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) return say('Geçerli bir e-posta adresi girin.', false);
    if (!$('newsletter-consent').checked) return say('Abone olmak için onay kutusunu işaretleyin.', false);
    window.VelorkStore.subscribe(em).then(function () {
      say('Teşekkürler, kaydınız alındı.', true); $('newsletter-email').value = ''; $('newsletter-consent').checked = false;
    }).catch(function (x) {
      say(/409/.test(x.message) ? 'Bu adres zaten kayıtlı.' : 'Kayıt şu an yapılamadı, lütfen sonra tekrar deneyin.', /409/.test(x.message));
    });
  }

  // ---------- olaylar ----------
  function goFilter(f) {
    setFilter(f);
    var el = $('koleksiyon'); if (el) el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('button, a'); if (!t) return;
    if (t.dataset.goFilter) { e.preventDefault(); goFilter(t.dataset.goFilter); $('mobile-menu').classList.add('hidden'); $('mobile-menu-btn').setAttribute('aria-expanded', 'false'); return; }
    if (t.classList.contains('mobile-nav-link')) { $('mobile-menu').classList.add('hidden'); $('mobile-menu-btn').setAttribute('aria-expanded', 'false'); return; }
    if (t.dataset.filter) return setFilter(t.dataset.filter);
    if (t.dataset.opt) { var o = optsFor(findProduct(t.dataset.pid)); o[t.dataset.opt] = +t.dataset.i; return renderProducts(); }
    if (t.dataset.add) return addToCart(t.dataset.add);
    if (t.dataset.quizAdd) { addToCart(t.dataset.quizAdd, 0, 0); return openCart(); }
    if (t.dataset.cartDel) { state.cart = state.cart.filter(function (i) { return i.key !== t.dataset.cartDel; }); saveCart(); return renderCart(); }
    if (t.dataset.cartQty) return changeQty(t.dataset.key, +t.dataset.cartQty);
    if (t.hasAttribute('data-close-cart')) return closeCart();
    if (t.dataset.quizEquip) { state.quizEquip = t.dataset.quizEquip; $('quiz-step-1').classList.add('hidden'); $('quiz-step-2').classList.remove('hidden'); return; }
    if (t.dataset.quizTaste) return quizFinish(t.dataset.quizTaste);
    if (t.hasAttribute('data-quiz-reset')) return quizReset();
    if (t.dataset.brew) return brewTab(t.dataset.brew);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !$('cart-drawer').classList.contains('invisible')) closeCart();
  });

  function init() {
    loadCart();
    $('open-cart-btn').addEventListener('click', openCart);
    $('close-cart-btn').addEventListener('click', closeCart);
    $('cart-overlay').addEventListener('click', closeCart);
    $('checkout-btn').addEventListener('click', checkout);
    $('b2b-form').addEventListener('submit', b2b);
    $('newsletter-form').addEventListener('submit', newsletter);
    $('mobile-menu-btn').addEventListener('click', function () {
      var m = $('mobile-menu'); m.classList.toggle('hidden');
      this.setAttribute('aria-expanded', String(!m.classList.contains('hidden')));
    });
    if (window.VelorkStore.hasBackend) $('newsletter-block').classList.remove('hidden');
    else $('footer-grid').classList.add('lg:grid-cols-12');
    brewTab('espresso');
    renderCart();
    icons();

    window.VelorkStore.load().then(function (d) {
      state.products = d.products.filter(function (p) { return p.active !== false; });
      state.settings = d.settings || {};
      if (state.settings.announcement) $('announcement-text').textContent = state.settings.announcement;
      renderFilters(); renderProducts(); renderCart();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
